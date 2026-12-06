/**
 * Zonificación de Tierras del Cauca (IGAC, 2009) — vocación oficial del suelo.
 * Carga diferida: el GeoJSON (2,7 MB) solo se descarga al activar la capa.
 *
 * Las familias y sus colores son las del registro único de capas (lib/capas.ts).
 */

import { CAPA_DE, CAPA_DE_FAMILIA, type IdCapa } from './capas'
import { FAMILIAS_VOCACION, type FamiliaVocacion } from './sobre-que-esta'

export type FamiliaZonificacion = {
  id: string
  titulo: string
  descripcion: string
  /** Tono pleno; el relleno claro y el borde oscuro están en la capa del registro. */
  color: string
  clases: string[]
  familia: FamiliaVocacion
  capa: IdCapa
}

const DESCRIPCION: Record<FamiliaVocacion, string> = {
  agua: 'Páramos, subpáramos y humedales',
  proteccion: 'Bosques, parques y áreas protegidas',
  recuperacion: 'Suelos degradados que el IGAC recomienda recuperar',
  colectivos: 'Resguardos indígenas',
  agropecuaria: 'Cultivos, ganadería y sistemas agroforestales',
}

/** Las MISMAS 5 familias ciudadanas de /vocacion y de las fichas (antes aquí
 *  eran 4: la recuperación iba con la protección y llevaba otro color). Los
 *  colores salen del registro único de capas: una vocación, un color en toda
 *  la web. */
const CLASES: Record<FamiliaVocacion, string[]> = {
  agua: ['CRH'],
  proteccion: ['FPR', 'FPP', 'PNN'],
  recuperacion: ['CRE'],
  colectivos: ['RI'],
  agropecuaria: ['SPA', 'ASP', 'AGS', 'CTI', 'CTS', 'CPS', 'PEX'],
}

export const FAMILIAS: FamiliaZonificacion[] = (['agua', 'proteccion', 'recuperacion', 'colectivos', 'agropecuaria'] as const).map(
  (familia) => ({
    id: familia,
    titulo: FAMILIAS_VOCACION[familia].nombre,
    descripcion: DESCRIPCION[familia],
    color: CAPA_DE[CAPA_DE_FAMILIA[familia]].color,
    clases: CLASES[familia],
    familia,
    capa: CAPA_DE_FAMILIA[familia],
  }),
)

export function familiaPorClase(clase: string): FamiliaZonificacion {
  return FAMILIAS.find((f) => f.clases.includes(clase)) ?? FAMILIAS[4]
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
    const resp = await fetch('/data/zonificacion.geojson?v=3')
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
    const resp = await fetch('/data/zonificacion-popayan.geojson?v=2')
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
    'Estudio de vocación a escala departamental. No sustituye el Plan de Ordenamiento Territorial (POT): la exclusión minera la determinan el POT y la ley, no la zonificación.',
}
