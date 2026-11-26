'use client'

/**
 * RÓTULOS DEL MAPA DE FICHA — dónde puede ir cada etiqueta para que ninguna
 * tape el polígono ni a otra.
 *
 *  · El rótulo del polígono (su bandera y su código) va siempre encima de su
 *    borde superior.
 *  · Los de cuenca, subzona y vereda van sobre su área, FUERA del polígono.
 *  · Los de río, sobre su propio cauce; los de suelo, dentro de su trozo. Ninguno
 *    tapa el polígono mientras haya sitio; si un río o un suelo no tienen ningún
 *    sitio libre, se les permite taparlo antes que quedarse sin rótulo.
 *  · Ningún rótulo se monta sobre otro, ni sobre los controles del mapa.
 *  · Cada rótulo lleva el color de su capa (lib/capas.ts): es lo que une el
 *    mapa con la lista de capas.
 */
import { useCallback, useEffect, useState } from 'react'
import L from 'leaflet'
import { Marker, useMap, useMapEvents } from 'react-leaflet'
import {
  cajaDePx,
  choca,
  distanciaA,
  puntosDe,
  type Anillos,
  type CajaPx,
  type Punto,
} from './geometria'

/** Estilo del borde del rótulo: el mismo trazo de la línea de su capa. */
export type Borde = 'solido' | 'trazos' | 'puntos' | 'raya-punto' | 'raya-punto-punto'

const ESTILO_DE_BORDE: Record<Borde, string> = {
  solido: 'solid',
  trazos: 'dashed',
  puntos: 'dotted',
  'raya-punto': 'dashed',
  'raya-punto-punto': 'dashed',
}

export type Rotulo = {
  id: string
  texto: string
  /** Color del borde y del texto: el de la capa. */
  color: string
  borde?: Borde
  /** 'poligono' = el rótulo del expediente, pegado a su bandera. */
  tipo: 'punto' | 'rio' | 'area' | 'poligono'
  /** Sitios [lat, lng] donde puede ir, en orden de preferencia. */
  puntos?: Punto[]
  /** Ríos: sus tramos y el punto en mitad del recorrido por el polígono. */
  tramos?: Punto[][]
  ancla?: Punto
  /** Distancia deseada al polígono, en píxeles (rótulos de área). */
  distancia?: number
  /** Puede quedar sobre el polígono (ríos y suelo) SOLO si no hay ningún sitio libre. */
  sobrePoligono?: boolean
  /** Figura que rotula: solo se muestra si mide lo suficiente en pantalla. */
  figura?: Anillos
  /** El del polígono: el borde va en blanco y el fondo es el color del estado. */
  fondo?: string
  textoClaro?: boolean
}

/** Un sitio donde puede ir un rótulo y su costo (menor, mejor). */
type Sitio = { x: number; y: number; costo: number }
const mejorDe = (sitios: Sitio[]): Sitio | null => sitios.reduce<Sitio | null>((m, s) => (!m || s.costo < m.costo ? s : m), null)

/** Ancho aproximado de la píldora de un rótulo, en píxeles. */
const anchoDe = (r: Rotulo) => r.texto.length * 6.8 + 20

function etiqueta(r: Rotulo) {
  const limpio = r.texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const estilo = r.tipo === 'poligono'
    ? `border:2px solid #FFFDF8;background:${r.fondo};color:${r.textoClaro ? '#1F3A2A' : '#FFFDF8'};font-weight:700`
    : `border-color:${r.color};color:${r.color};border-style:${ESTILO_DE_BORDE[r.borde ?? 'solido']}`
  return L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<span class="capa-etiqueta" style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);pointer-events:none;cursor:default;${estilo}">${limpio}</span>`,
  })
}

/** Puntos a lo largo de un cauce (en píxeles del mapa), del más cercano al más
 *  lejano respecto del ancla: son los sitios donde puede ir su etiqueta. */
function puntosDelCauce(map: L.Map, tramos: Punto[][], ancla: L.Point): L.Point[] {
  const pts: L.Point[] = []
  for (const tramo of tramos) {
    let prev: L.Point | null = null
    for (const p of tramo) {
      const q = map.latLngToContainerPoint(p)
      if (prev) {
        const pasos = Math.max(1, Math.ceil(prev.distanceTo(q) / 24))
        for (let i = 1; i <= pasos; i++) {
          pts.push(L.point(prev.x + ((q.x - prev.x) * i) / pasos, prev.y + ((q.y - prev.y) * i) / pasos))
        }
      } else {
        pts.push(q)
      }
      prev = q
    }
  }
  return pts.sort((a, b) => a.distanceTo(ancla) - b.distanceTo(ancla)).slice(0, 80)
}

function igualQue(a: Record<string, Punto>, b: Record<string, Punto>): boolean {
  const ca = Object.keys(a)
  const cb = Object.keys(b)
  if (ca.length !== cb.length) return false
  return ca.every((k) => b[k] && Math.abs(a[k][0] - b[k][0]) < 1e-9 && Math.abs(a[k][1] - b[k][1]) < 1e-9)
}

export function Etiquetas({ rotulos, anillos, ciudad }: { rotulos: Rotulo[]; anillos: Anillos; ciudad: Anillos | null }) {
  const map = useMap()
  const [posiciones, setPosiciones] = useState<Record<string, Punto>>({})

  const colocar = useCallback(() => {
    const tamaño = map.getSize()
    if (tamaño.x === 0 || tamaño.y === 0) return
    const puestas: CajaPx[] = []
    const out: Record<string, Punto> = {}

    // lo que ningún rótulo ajeno debe tapar: el polígono…
    const zona = cajaDePx(
      puntosDe(anillos).map((p) => map.latLngToContainerPoint(p)),
      10,
    )
    const centroX = (zona.x0 + zona.x1) / 2
    const anchoTotal = zona.x1 - zona.x0
    const altoTotal = zona.y1 - zona.y0
    // …y, encima de su borde superior, la bandera con el rótulo del expediente
    const bandera = rotulos.find((r) => r.tipo === 'poligono')
    const astaX = bandera?.ancla ? map.latLngToContainerPoint(bandera.ancla).x : centroX
    const medio = bandera ? Math.max(44, anchoDe(bandera) / 2 + 4) : 0
    const protegidas: CajaPx[] = [{ x0: astaX - medio, y0: zona.y0 - 78, x1: astaX + medio, y1: zona.y0 + 6 }, zona]
    const libres: CajaPx[] = [
      { x0: 0, y0: 0, x1: 56, y1: 96 }, // zoom
      { x0: tamaño.x - 72, y0: 0, x1: tamaño.x, y1: 70 }, // brújula
      { x0: tamaño.x - 200, y0: tamaño.y - 26, x1: tamaño.x, y1: tamaño.y }, // atribución del mapa base
    ]
    const casco = ciudad ? cajaDePx(puntosDe(ciudad).map((p) => map.latLngToContainerPoint(p)), 0) : null

    const cajaDel = (r: Rotulo, x: number, y: number): CajaPx => ({ x0: x - anchoDe(r) / 2, y0: y - 12, x1: x + anchoDe(r) / 2, y1: y + 12 })
    const sirve = (caja: CajaPx, sinTaparPoligono: boolean): boolean =>
      caja.x0 > 8 &&
      caja.x1 < tamaño.x - 8 &&
      caja.y0 > 6 &&
      caja.y1 < tamaño.y - 6 &&
      !libres.some((l) => choca(caja, l)) &&
      !puestas.some((l) => choca(caja, l)) &&
      !(sinTaparPoligono && protegidas.some((l) => choca(caja, l, 4)))
    const poner = (r: Rotulo, x: number, y: number) => {
      puestas.push(cajaDel(r, x, y))
      const ll = map.containerPointToLatLng(L.point(x, y))
      out[r.id] = [ll.lat, ll.lng]
    }

    // 1. el rótulo del expediente: encima de su bandera, o al lado si no cabe
    for (const r of rotulos) {
      if (r.tipo !== 'poligono' || !r.ancla) continue
      const asta = map.latLngToContainerPoint(r.ancla)
      const separacion = anchoDe(r) / 2 + 40
      const sitios: [number, number][] = [
        [asta.x, asta.y - 60],
        [asta.x, asta.y - 86],
        [asta.x + separacion, asta.y - 46],
        [asta.x - separacion, asta.y - 46],
        [asta.x + separacion, asta.y + 12],
        [asta.x - separacion, asta.y + 12],
        [centroX, zona.y1 + 24],
        [centroX, zona.y0 - 100],
      ]
      const elegido = sitios.find(([x, y]) => sirve(cajaDel(r, x, y), false))
      if (elegido) poner(r, elegido[0], elegido[1])
    }

    for (const r of rotulos) {
      if (r.tipo === 'poligono') continue

      // un trozo de suelo solo se rotula si se ve lo bastante grande
      if (r.figura) {
        const figura = cajaDePx(
          puntosDe(r.figura).map((p) => map.latLngToContainerPoint(p)),
          0,
        )
        if (figura.x1 - figura.x0 < anchoDe(r) - 4 || figura.y1 - figura.y0 < 26) continue
      }

      // el sitio preferido no tapa el polígono; el que lo tapa es el recurso final
      const sinTapar: Sitio[] = []
      const tapando: Sitio[] = []
      const considerar = (x: number, y: number, costo: number) => {
        const caja = cajaDel(r, x, y)
        if (sirve(caja, true)) sinTapar.push({ x, y, costo })
        else if (r.sobrePoligono && sirve(caja, false)) tapando.push({ x, y, costo })
      }
      if (r.tipo === 'rio') {
        if (!r.tramos || !r.ancla) continue
        const ancla = map.latLngToContainerPoint(r.ancla)
        puntosDelCauce(map, r.tramos, ancla).forEach((p, i) => {
          const d = distanciaA(p, zona)
          // prefiere el cauce POR FUERA del polígono; dentro, lo más cerca del cruce
          considerar(p.x, p.y, r.sobrePoligono ? (d > 0 ? d : 1000 + i) : i)
        })
      } else {
        if (!r.puntos) continue
        r.puntos.forEach(([lat, lng], i) => {
          const p = map.latLngToContainerPoint({ lat, lng })
          const d = distanciaA(p, zona)
          const sobreCiudad = !!casco && r.tipo === 'area' && choca({ x0: p.x, y0: p.y, x1: p.x, y1: p.y }, casco, 0)
          considerar(p.x, p.y, r.tipo === 'area' ? Math.abs(d - (r.distancia ?? 0)) + (sobreCiudad ? 400 : 0) : i)
        })
      }
      const elegido = mejorDe(sinTapar) ?? mejorDe(tapando)
      if (elegido) poner(r, elegido.x, elegido.y)
    }
    setPosiciones((prev) => (igualQue(prev, out) ? prev : out))
  }, [map, rotulos, anillos, ciudad])

  useEffect(() => {
    colocar()
  }, [colocar])
  useMapEvents({ zoomend: colocar, moveend: colocar })

  return (
    <>
      {rotulos.map((r) =>
        posiciones[r.id] ? (
          <Marker
            key={r.id}
            position={posiciones[r.id]}
            icon={etiqueta(r)}
            interactive={false}
            keyboard={false}
            zIndexOffset={880}
          />
        ) : null,
      )}
    </>
  )
}
