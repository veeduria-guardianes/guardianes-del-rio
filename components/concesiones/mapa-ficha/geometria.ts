/**
 * GEOMETRÍA SENCILLA DEL MAPA DE FICHA — para decidir dónde puede ir cada
 * rótulo y cómo encuadrar cada capa, sin calcular nada en el servidor.
 *
 * Lo que aquí se decide es solo de pantalla (sitios de rótulo y encuadres):
 * las cifras de cada ficha salen del cálculo de la veeduría, nunca de aquí.
 */
import { aLL } from '@/components/mapa/mapa-base'

export type Punto = [number, number] // [lat, lng], como los usa Leaflet
export type Anillos = Punto[][]
/** Rectángulo en píxeles del mapa. */
export type CajaPx = { x0: number; y0: number; x1: number; y1: number }
/** Rectángulo en grados. */
export type CajaGeo = { s: number; w: number; n: number; e: number }
/** Un elemento de una capa GeoJSON. */
export type CapaGeo = { properties: Record<string, unknown>; geometry: { type: string; coordinates: unknown } }

const GRADO = 111320 // metros de un grado de latitud

/** Todos los anillos de un polígono o multipolígono, en formato Leaflet. */
export function anillosDe(geometry: CapaGeo['geometry']): Anillos {
  const poligonos =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][])
  return poligonos.flatMap((p) => p.map((anillo) => aLL(anillo)))
}

type AnilloConCaja = { anillo: Punto[]; s: number; w: number; n: number; e: number }

/** Caja de un anillo: sirve para no recorrerlo cuando el punto está lejos. */
function conCaja(anillos: Anillos): AnilloConCaja[] {
  return anillos.map((anillo) => {
    let s = Infinity
    let w = Infinity
    let n = -Infinity
    let e = -Infinity
    for (const [lat, lng] of anillo) {
      if (lat < s) s = lat
      if (lat > n) n = lat
      if (lng < w) w = lng
      if (lng > e) e = lng
    }
    return { anillo, s, w, n, e }
  })
}

/** Caja (en grados) de unos anillos. */
export function cajaDe(anillos: Anillos): CajaGeo | null {
  const cajas = conCaja(anillos)
  if (cajas.length === 0) return null
  return {
    s: Math.min(...cajas.map((a) => a.s)),
    w: Math.min(...cajas.map((a) => a.w)),
    n: Math.max(...cajas.map((a) => a.n)),
    e: Math.max(...cajas.map((a) => a.e)),
  }
}

/** ¿El punto cae dentro de la figura que forman estos anillos (contorno y huecos)? */
export function dentroDe(lat: number, lng: number, anillos: Anillos): boolean {
  return dentroDeCajas(lat, lng, conCaja(anillos))
}

function dentroDeCajas(lat: number, lng: number, cajas: AnilloConCaja[]): boolean {
  let cruces = 0
  for (const { anillo, s, w, n, e } of cajas) {
    if (lat <= s || lat > n || lng <= w || lng > e) continue
    for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
      const [latI, lngI] = anillo[i]
      const [latJ, lngJ] = anillo[j]
      // el rayo horizontal que sale del punto corta el lado i–j
      if (latI > lat !== latJ > lat && lng < ((lngJ - lngI) * (lat - latI)) / (latJ - latI) + lngI) cruces++
    }
  }
  return cruces % 2 === 1
}

/** Puntos en malla regular dentro de una caja (en grados). */
function malla(s: number, w: number, n: number, e: number, paso: number): Punto[] {
  const out: Punto[] = []
  for (let lat = s; lat <= n; lat += paso) for (let lng = w; lng <= e; lng += paso) out.push([lat, lng])
  return out
}

/** Puntos dentro de una figura, del más apartado de sus bordes al más cercano:
 *  ahí puede ir su rótulo. */
export function puntosDentro(anillos: Anillos, divisiones = 8): Punto[] {
  const cajas = conCaja(anillos)
  if (cajas.length === 0) return []
  const dentroDeAqui = (lat: number, lng: number) => dentroDeCajas(lat, lng, cajas)
  const s = Math.min(...cajas.map((a) => a.s))
  const w = Math.min(...cajas.map((a) => a.w))
  const n = Math.max(...cajas.map((a) => a.n))
  const e = Math.max(...cajas.map((a) => a.e))
  const dentro: { p: Punto; holgura: number }[] = []
  for (let i = 1; i < divisiones; i++) {
    for (let j = 1; j < divisiones; j++) {
      const lat = s + ((n - s) * i) / divisiones
      const lng = w + ((e - w) * j) / divisiones
      if (dentroDeAqui(lat, lng)) {
        dentro.push({
          p: [lat, lng],
          holgura: 2 - Math.abs((2 * i) / divisiones - 1) - Math.abs((2 * j) / divisiones - 1),
        })
      }
    }
  }
  return dentro.sort((a, b) => b.holgura - a.holgura).map((d) => d.p)
}

/** Puntos de una capa de área (cuenca, subzona, vereda) que quedan FUERA del
 *  polígono: son los únicos sitios donde su rótulo no tapa al protagonista. */
export function puntosFuera(figura: CapaGeo, poligono: Anillos): Punto[] {
  const anillosCapa = conCaja(anillosDe(figura.geometry))
  const cajaP = conCaja(poligono)
  if (anillosCapa.length === 0 || cajaP.length === 0) return []
  const s = Math.min(...cajaP.map((a) => a.s))
  const w = Math.min(...cajaP.map((a) => a.w))
  const n = Math.max(...cajaP.map((a) => a.n))
  const e = Math.max(...cajaP.map((a) => a.e))
  const lado = Math.max(n - s, e - w)
  // dos mallas: una pegada al polígono (para acercarse) y otra que llega hasta
  // 5 km (para la vista con Popayán)
  const cerca = Math.max(300 / GRADO, lado)
  const lejos = Math.max(5000 / GRADO, lado * 0.6)
  const puntos = [
    ...malla(s - cerca, w - cerca, n + cerca, e + cerca, Math.max(60 / GRADO, lado / 6)),
    ...malla(s - lejos, w - lejos, n + lejos, e + lejos, Math.max(350 / GRADO, (lado / 2 + lejos) / 10)),
  ]
  return puntos.filter(([lat, lng]) => !dentroDeCajas(lat, lng, cajaP) && dentroDeCajas(lat, lng, anillosCapa))
}

/** Vértices de unos anillos que quedan a menos de cierto radio de un punto:
 *  sirve para rotular y encuadrar capas enormes (una reserva, una subzona). */
export function verticesCerca(anillos: Anillos, centro: Punto, radioMetros: number): Punto[] {
  const dLat = radioMetros / GRADO
  const dLon = radioMetros / (GRADO * Math.cos((centro[0] * Math.PI) / 180))
  const out: Punto[] = []
  for (const anillo of anillos) {
    for (const [lat, lng] of anillo) {
      if (Math.abs(lat - centro[0]) <= dLat && Math.abs(lng - centro[1]) <= dLon) out.push([lat, lng])
    }
  }
  return out
}

/** Caja (en grados) de los vértices de unos anillos cercanos a un punto; null si no hay ninguno. */
export function cajaCerca(anillos: Anillos, centro: Punto, radioMetros: number): CajaGeo | null {
  const puntos = verticesCerca(anillos, centro, radioMetros)
  if (puntos.length === 0) return null
  return cajaDe([puntos])
}

/** Todos los vértices de unos anillos, en una sola lista. */
export function puntosDe(anillos: Anillos): Punto[] {
  const out: Punto[] = []
  for (const anillo of anillos) for (const p of anillo) out.push(p)
  return out
}

/** Los anillos de varias figuras (varias veredas, varias cuencas), en una sola lista. */
export function unirAnillos(figuras: Anillos[]): Anillos {
  const out: Anillos = []
  for (const figura of figuras) for (const anillo of figura) out.push(anillo)
  return out
}

/** El vértice más al norte de unos anillos: ahí se para la bandera del expediente. */
export function puntoMasAlto(anillos: Anillos): Punto | null {
  let mejor: Punto | null = null
  for (const [lat, lng] of anillos[0] ?? []) {
    if (!mejor || lat > mejor[0]) mejor = [lat, lng]
  }
  return mejor
}

// ── en píxeles del mapa (para los rótulos) ──

export function cajaDePx(puntos: { x: number; y: number }[], margen: number): CajaPx {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const p of puntos) {
    if (p.x < x0) x0 = p.x
    if (p.y < y0) y0 = p.y
    if (p.x > x1) x1 = p.x
    if (p.y > y1) y1 = p.y
  }
  return { x0: x0 - margen, y0: y0 - margen, x1: x1 + margen, y1: y1 + margen }
}

export function choca(a: CajaPx, b: CajaPx, margen = 6): boolean {
  return a.x0 - margen < b.x1 && a.x1 + margen > b.x0 && a.y0 - margen < b.y1 && a.y1 + margen > b.y0
}

/** Distancia de un punto a una caja (0 si está dentro). */
export function distanciaA(p: { x: number; y: number }, c: CajaPx): number {
  return Math.hypot(Math.max(c.x0 - p.x, 0, p.x - c.x1), Math.max(c.y0 - p.y, 0, p.y - c.y1))
}
