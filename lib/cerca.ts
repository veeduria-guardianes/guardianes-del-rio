/**
 * MÓDULO «¿Qué tan cerca está la minería de ti?» — HITO 1
 *
 * TODO el cálculo ocurre EN EL NAVEGADOR (haversine propio, cero dependencias,
 * cero llamadas externas). La ubicación del usuario NUNCA se guarda, se
 * registra ni se envía a ningún servidor (regla de privacidad de la campaña).
 *
 * Polígonos PROVISIONALES: círculos con el área documentada de cada expediente
 * (Acta 001/2025) alrededor de la posición aproximada del mapa oficial de la
 * veeduría. Se reemplazarán por la Celda Minera de la ANM.
 */

import { SITIO_DOMINIO } from './sitio'
import { concessions, type LatLng } from '@/lib/mapa-data'

export type PuntoConocido = { nombre: string; grupo: 'Urbano' | 'Vereda / corregimiento'; center: LatLng }

/** Puntos conocidos (coordenadas referenciales ±200 m; suficientes para
 *  distancias a escala de kilómetros). Veredas: mismas del dataset oficial. */
export const PUNTOS_CONOCIDOS: PuntoConocido[] = [
  { nombre: 'Parque Caldas (centro histórico)', grupo: 'Urbano', center: [2.4415, -76.6063] },
  { nombre: 'Universidad del Cauca (sede histórica)', grupo: 'Urbano', center: [2.4438, -76.6056] },
  { nombre: 'Puente del Humilladero', grupo: 'Urbano', center: [2.4437, -76.6035] },
  { nombre: 'Terminal de Transportes', grupo: 'Urbano', center: [2.456, -76.6135] },
  { nombre: 'Aeropuerto Guillermo León Valencia', grupo: 'Urbano', center: [2.4215, -76.6105] },
  { nombre: 'La Galería (plaza de mercado)', grupo: 'Urbano', center: [2.448, -76.607] },
  { nombre: 'Santa Bárbara', grupo: 'Vereda / corregimiento', center: [2.455, -76.551] },
  { nombre: 'Las Piedras', grupo: 'Vereda / corregimiento', center: [2.442, -76.492] },
  { nombre: 'El Sendero', grupo: 'Vereda / corregimiento', center: [2.449, -76.546] },
  { nombre: 'Pisojé Alto', grupo: 'Vereda / corregimiento', center: [2.444, -76.553] },
  { nombre: 'Pisojé Bajo', grupo: 'Vereda / corregimiento', center: [2.465, -76.56] },
  { nombre: 'La Unión La Cabrera', grupo: 'Vereda / corregimiento', center: [2.458, -76.562] },
  { nombre: 'San Alfonso', grupo: 'Vereda / corregimiento', center: [2.452, -76.559] },
  { nombre: 'El Paraíso', grupo: 'Vereda / corregimiento', center: [2.447, -76.556] },
  { nombre: 'Santa Elena', grupo: 'Vereda / corregimiento', center: [2.396, -76.541] },
  { nombre: 'Quintana', grupo: 'Vereda / corregimiento', center: [2.436, -76.5] },
]

/** Distancia haversine en km (fórmula propia, sin librerías). */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b[0] - a[0])
  const dLon = rad(b[1] - a[1])
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

const RUMBOS = ['norte', 'noreste', 'oriente', 'sureste', 'sur', 'suroeste', 'occidente', 'noroeste'] as const

/** Acimut (0–360° desde el norte) y rumbo cardinal de `usuario` hacia
 *  `destino`. Base de la brújula de /cerca: «la concesión queda al
 *  oriente de ti». */
export function rumboHacia(usuario: LatLng, destino: LatLng): { azimut: number; cardinal: string } {
  const rad = (d: number) => (d * Math.PI) / 180
  const f1 = rad(usuario[0])
  const f2 = rad(destino[0])
  const dl = rad(destino[1] - usuario[1])
  const y = Math.sin(dl) * Math.cos(f2)
  const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)
  const azimut = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
  return { azimut, cardinal: RUMBOS[Math.round(azimut / 45) % 8] }
}

/** Polígono provisional: círculo con el área del expediente. */
export type PoligonoProvisional = {
  id: string
  nombre: string
  estado: string
  cuenca: string
  hectareas: number
  traslape?: number
  center: LatLng
  radioMetros: number
  poligono: LatLng[]
}

function circulo(center: LatLng, radioMetros: number, pasos = 40): LatLng[] {
  const [lat, lon] = center
  const dLat = (radioMetros / 111320)
  const dLon = (radioMetros / (111320 * Math.cos((lat * Math.PI) / 180)))
  const pts: LatLng[] = []
  for (let i = 0; i <= pasos; i++) {
    const t = (i / pasos) * 2 * Math.PI
    pts.push([lat + dLat * Math.sin(t), lon + dLon * Math.cos(t)])
  }
  return pts
}

/** Traduce el estado del shapefile ANM al vocabulario único de estados
 *  (EstadoConcesion) para que color y etiqueta coincidan con el mapa. */
function normalizarEstado(tituloEstado: string, id: string): string {
  const registrado = concessions.find((c) => c.id === id)?.status
  if (registrado) return registrado
  const t = tituloEstado.toLowerCase()
  if (t.includes('título') || t.includes('titulo')) return 'Título vigente'
  if (t.includes('viabiliz')) return 'Viabilizada'
  if (t.includes('espera') || t.includes('radicada')) return 'En espera'
  return 'Solicitud vigente'
}

/** Dataset provisional desde las concesiones documentadas (Acta 001/2025). */
export function poligonosProvisionales(): PoligonoProvisional[] {
  return concessions.map((c) => {
    const radioMetros = Math.sqrt((c.hectares * 10000) / Math.PI)
    return {
      id: c.id,
      nombre: c.name,
      estado: c.status,
      cuenca: c.rivers[0] ?? 'Cauca',
      hectareas: c.hectares,
      traslape: c.traslapePct,
      center: c.position,
      radioMetros,
      poligono: circulo(c.position, radioMetros),
    }
  })
}

export type ResultadoCerca = PoligonoProvisional & {
  /** Distancia en km al BORDE del polígono (0 si estás dentro). */
  distanciaKm: number
  dentro: boolean
  /** Brújula: hacia qué lado del usuario queda el expediente. */
  azimut: number
  cardinal: string
  /** true si la distancia se calculó con el polígono real del shapefile ANM */
  geometriaReal: boolean
  minCarro: number
  minBus: number
}

const VEL_CARRO = 30 // km/h urbano
const VEL_BUS = 18 // km/h urbano

/** Distancia mínima desde un punto al anillo de un polígono GeoJSON (km),
 *  incluyendo prueba punto-dentro (ray casting). */
function distanciaAPoligono(
  usuario: LatLng,
  anilloGeo: number[][], // [[lon, lat], …] formato GeoJSON
): { distanciaKm: number; dentro: boolean } {
  const anillo = anilloGeo.map(([lon, lat]) => ({ x: lat, y: lon }))
  const u = { x: usuario[0], y: usuario[1] }

  // punto-en-polígono (ray casting)
  let dentro = false
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const a = anillo[i]
    const b = anillo[j]
    if (a.y > u.y !== b.y > u.y && u.x < ((b.x - a.x) * (u.y - a.y)) / (b.y - a.y) + a.y) {
      dentro = !dentro
    }
  }
  if (dentro) return { distanciaKm: 0, dentro: true }

  // distancia mínima punto-segmento (lon corregido por cos(latitud))
  const cosLat = Math.cos((u.x * Math.PI) / 180)
  let minDeg = Infinity
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const a = { x: anillo[i].x, y: anillo[i].y * cosLat }
    const b = { x: anillo[j].x, y: anillo[j].y * cosLat }
    const p = { x: u.x, y: u.y * cosLat }
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len2 = dx * dx + dy * dy
    let t = len2 === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2
    t = Math.max(0, Math.min(1, t))
    const ex = a.x + t * dx - p.x
    const ey = a.y + t * dy - p.y
    minDeg = Math.min(minDeg, Math.sqrt(ex * ex + ey * ey))
  }
  return { distanciaKm: minDeg * 111.32, dentro: false }
}

type FeatureReal = {
  properties: {
    id: string
    codigo: string
    titular: string
    titulo_estado: string
    area_ha: number
    minerales: string
    minerales_grupo: string
    fecha_radicacion: string | null
    activo: boolean
  }
  geometry: { type: 'Polygon'; coordinates: number[][][] }
}

/** Ranking de cercanía de una ubicación a todos los expedientes.
 *  Con `geoReal` usa los POLÍGONOS REALES del shapefile ANM (9-nov-2026);
 *  sin él, cae a los círculos provisionales. */
export function calcularCercania(
  usuario: LatLng,
  geoReal?: { type: 'FeatureCollection'; features: FeatureReal[] } | null,
): ResultadoCerca[] {
  const provisionales = poligonosProvisionales()

  if (geoReal?.features?.length) {
    return geoReal.features
      .map((f) => {
        const id = f.properties.id
        const p = provisionales.find((x) => x.id === id)
        const cuenca = concessions.find((c) => c.id === id)?.rivers[0] ?? 'Cauca'
        const { distanciaKm, dentro } = distanciaAPoligono(usuario, f.geometry.coordinates[0])
        const center = p?.center ?? concessions.find((c) => c.id === id)?.position ?? usuario
        const { azimut, cardinal } = rumboHacia(usuario, center)
        return {
          azimut,
          cardinal,
          id,
          nombre: f.properties.codigo,
          estado: normalizarEstado(f.properties.titulo_estado, id),
          cuenca,
          hectareas: f.properties.area_ha,
          traslape: p?.traslape,
          center,
          radioMetros: 0,
          // anillo real del shapefile ANM, convertido a [lat, lon]
          poligono: f.geometry.coordinates[0].map(([lon, lat]) => [lat, lon] as [number, number]),
          distanciaKm,
          dentro,
          geometriaReal: true,
          minCarro: Math.round((distanciaKm / VEL_CARRO) * 60),
          minBus: Math.round((distanciaKm / VEL_BUS) * 60),
        }
      })
      .sort((a, b) => a.distanciaKm - b.distanciaKm)
  }

  return provisionales
    .map((p) => {
      const alCentro = haversineKm(usuario, p.center)
      const distanciaKm = Math.max(0, alCentro - p.radioMetros / 1000)
      const { azimut, cardinal } = rumboHacia(usuario, p.center)
      return {
        ...p,
        azimut,
        cardinal,
        distanciaKm,
        dentro: distanciaKm === 0,
        geometriaReal: false,
        minCarro: Math.round((distanciaKm / VEL_CARRO) * 60),
        minBus: Math.round((distanciaKm / VEL_BUS) * 60),
      }
    })
    .sort((a, b) => a.distanciaKm - b.distanciaKm)
}

export function km(v: number): string {
  return v >= 10 ? v.toFixed(0) : v.toFixed(1).replace('.', ',')
}

/** Hectáreas con un solo decimal: las áreas del catastro traen tres, y
 *  «76.418» se lee como setenta y seis mil. */
export function ha(v: number): string {
  return v.toLocaleString('es-CO', { maximumFractionDigits: 1 })
}

/** «Cuenca del río Las Piedras»: el nombre corto del cauce lleva su palabra. */
export function cuencaDel(cuenca: string): string {
  return `Cuenca del río ${cuenca}`
}

/** Texto compartible (el formato ES el mensaje). */
export function textoCompartir(r: ResultadoCerca): string {
  if (r.dentro) {
    return `¡Esta ubicación está DENTRO del área de la solicitud minera ${r.nombre} (${ha(r.hectareas)} ha, ${cuencaDel(r.cuenca).toLowerCase()})! La distancia de cada casa: 👇 ${SITIO_DOMINIO}/cerca`
  }
  return `A ${km(r.distanciaKm)} km hacia el ${r.cardinal} de esta ubicación hay una solicitud minera sobre la cuenca que abastece a Popayán. La distancia de cada casa: 👇 ${SITIO_DOMINIO}/cerca`
}

export const NOTA_METODOLOGICA =
  'Distancia en línea recta al borde del polígono oficial de cada solicitud (capa de la ANM del 9 de noviembre de 2026); si esa capa no está disponible, el cálculo usa una figura aproximada de la misma área. Tiempos estimados con velocidades urbanas promedio (carro 30 km/h, bus 18 km/h). No es la distancia real por vías.'
export const FUENTE = 'Fuente: ANM y Acta de Concertación 001 de 2025 · Mapa © OpenStreetMap'
