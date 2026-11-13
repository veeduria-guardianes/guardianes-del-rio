/**
 * Zonificación de Tierras del Cauca (IGAC, 2009) — vocación oficial del suelo.
 * Carga diferida: el GeoJSON (2,7 MB) solo se descarga al activar la capa.
 */

export type FamiliaZonificacion = {
  id: string
  titulo: string
  descripcion: string
  color: string
  fillOpacity: number
  clases: string[]
}

/** 4 familias ciudadanas que agrupan las 13 clases del IGAC. */
export const FAMILIAS: FamiliaZonificacion[] = [
  {
    id: 'agua',
    titulo: 'Agua y ecosistemas',
    descripcion: 'Páramos, subpáramos y humedales',
    color: '#366f77',
    fillOpacity: 0.45,
    clases: ['CRH'],
  },
  {
    id: 'proteccion',
    titulo: 'Protección',
    descripcion: 'Bosques, parques y áreas en recuperación',
    color: '#225130',
    fillOpacity: 0.35,
    clases: ['FPR', 'FPP', 'PNN', 'CRE'],
  },
  {
    id: 'colectivos',
    titulo: 'Territorios colectivos',
    descripcion: 'Resguardos indígenas',
    color: '#df5e1d',
    fillOpacity: 0.25,
    clases: ['RI'],
  },
  {
    id: 'agropecuaria',
    titulo: 'Agropecuaria',
    descripcion: 'Cultivos, ganadería y sistemas agroforestales',
    color: '#9dc044',
    fillOpacity: 0.25,
    clases: ['SPA', 'ASP', 'AGS', 'CTI', 'CTS', 'CPS', 'PEX'],
  },
]

export function familiaPorClase(clase: string): FamiliaZonificacion {
  return FAMILIAS.find((f) => f.clases.includes(clase)) ?? FAMILIAS[3]
}

export type ZonificacionFeature = {
  properties: {
    clase: string
    uso_princi: string
    voc_de_uso: number
    pendiente: string
    relieve: string
    caracteris: string
    recomendac: string
    area_ha: number
    color: string
  }
  /** MultiPolygon: cada clase aparece en varios parches del departamento.
   *  Recuperado nov-2026: latitudes ×180 + jerarquía de anillos reconstruida. */
  geometry: { type: 'MultiPolygon'; coordinates: number[][][][] }
}

export type ZonificacionGeoJSON = {
  type: 'FeatureCollection'
  features: ZonificacionFeature[]
}

let cache: ZonificacionGeoJSON | null = null

/** Carga la zonificación (2,7 MB) solo cuando se pide — nunca en el bundle. */
export async function cargarZonificacion(): Promise<ZonificacionGeoJSON | null> {
  if (cache) return cache
  try {
    const resp = await fetch('/data/zonificacion.geojson?v=2')
    if (!resp.ok) return null
    cache = (await resp.json()) as ZonificacionGeoJSON
    return cache
  } catch {
    return null
  }
}

let cachePopayan: ZonificacionGeoJSON | null = null

/** Recorte municipal (54 KB): carga SIEMPRE con el mapa para que la
 *  vocación del suelo se vea sin activar nada. La capa completa del
 *  departamento (2,7 MB) sigue siendo diferida tras el toggle. */
export async function cargarZonificacionPopayan(): Promise<ZonificacionGeoJSON | null> {
  if (cachePopayan) return cachePopayan
  try {
    const resp = await fetch('/data/zonificacion-popayan.geojson?v=1')
    if (!resp.ok) return null
    cachePopayan = (await resp.json()) as ZonificacionGeoJSON
    return cachePopayan
  } catch {
    return null
  }
}

export function aLeafletZonificacion(ring: number[][]): [number, number][] {
  return ring.map(([lon, lat]) => [lat, lon] as [number, number])
}

/**
 * Simplifica un anillo para renderizado fluido en móvil (máx ~200 vértices).
 * El GeoJSON original se conserva en disco intacto.
 */
export function simplificarAnillo(ring: number[][], max: number = 200): number[][] {
  if (ring.length <= max) return ring
  const paso = Math.ceil(ring.length / max)
  const r = ring.filter((_, i) => i % paso === 0)
  if (r[r.length - 1] !== ring[ring.length - 1]) r.push(ring[ring.length - 1])
  return r
}

/** Dato verificado para /evidencia y /datos. */
export const DATO_ZONIFICACION = {
  pctProteccion: 61,
  haProteccion: 1_846_507,
  haTotal: 3_038_877,
  haMinera: 0,
  fuente: 'IGAC, Zonificación de Tierras del Cauca, 2009',
  descargo:
    'Estudio de vocación a escala departamental. No sustituye el POT: la exclusión minera la determinan el POT y la ley, no la zonificación.',
}
