/**
 * Capas oficiales IGAC — carga de límite municipal de Popayán y drenajes
 * oficiales 500k (servicios ArcGIS REST de mapas.igac.gov.co).
 *
 * Archivos generados por herramientas (consultas REST + simplificación):
 *  - /data/igac/limite-popayan.geo.json  (polígono municipal, 408 vértices,
 *    atributos POT: tipo, vigencia, aprobación — Acuerdo 006 de 2002)
 *  - /data/igac/drenajes-igac.geo.json   (114 drenajes oficiales 1:500k
 *    dentro del límite municipal)
 */

export type LimiteMunicipal = {
  properties: {
    nombre: string
    codigo_dane: string
    pot_tipo: string
    pot_vigencia: string
    pot_aprobacion: string
    fuente: string
  }
  geometry: { type: 'Polygon'; coordinates: number[][][] }
}

export type DrenajeIgac = {
  geometry: { type: 'LineString'; coordinates: number[][] }
}

let cacheLimite: LimiteMunicipal | null = null
let cacheDrenajes: DrenajeIgac[] | null = null

export async function cargarLimiteMunicipal(): Promise<LimiteMunicipal | null> {
  if (cacheLimite) return cacheLimite
  try {
    const resp = await fetch('/data/igac/limite-popayan.geo.json')
    if (!resp.ok) return null
    const d = (await resp.json()) as { features: LimiteMunicipal[] }
    cacheLimite = d.features[0] ?? null
    return cacheLimite
  } catch {
    return null
  }
}

export async function cargarDrenajesIgac(): Promise<DrenajeIgac[] | null> {
  if (cacheDrenajes) return cacheDrenajes
  try {
    const resp = await fetch('/data/igac/drenajes-igac.geo.json')
    if (!resp.ok) return null
    const d = (await resp.json()) as { features: DrenajeIgac[] }
    cacheDrenajes = d.features
    return cacheDrenajes
  } catch {
    return null
  }
}

export function aLeafletIgac(coords: number[][]): [number, number][] {
  return coords.map(([lon, lat]) => [lat, lon] as [number, number])
}

export type ReservaForestal = {
  properties: {
    zona: string
    tipo_zonificacion: string
    explicacion?: string
    soporte: string
    area_ha: number
  }
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: number[][][] | number[][][][] }
}

let cacheReservas: ReservaForestal[] | null = null

export async function cargarReservasForestales(): Promise<ReservaForestal[] | null> {
  if (cacheReservas) return cacheReservas
  try {
    const resp = await fetch('/data/igac/reservas-forestales.geo.json?v=2')
    if (!resp.ok) return null
    const d = (await resp.json()) as { features: ReservaForestal[] }
    cacheReservas = d.features
    return cacheReservas
  } catch {
    return null
  }
}

export function aLeafletReservas(geom: ReservaForestal['geometry']): [number, number][][] {
  const pols = geom.type === 'Polygon' ? [geom.coordinates as number[][][]] : (geom.coordinates as number[][][][])
  return pols.map((pol) => aLeafletIgac(pol[0]))
}

export type SectorUrbano = {
  properties: {
    nombre: string
    partes: number
    area_km2: number
    fuente: string
  }
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: number[][][] | number[][][][] }
}

let cacheCasco: SectorUrbano[] | null = null

export async function cargarCascoUrbano(): Promise<SectorUrbano[] | null> {
  if (cacheCasco) return cacheCasco
  try {
    const resp = await fetch('/data/igac/casco-urbano.geo.json?v=3')
    if (!resp.ok) return null
    const d = (await resp.json()) as { features: SectorUrbano[] }
    cacheCasco = d.features
    return cacheCasco
  } catch {
    return null
  }
}

export type NivelAgua = 'cauca' | 'rio' | 'quebrada' | 'menor'

/** Un tramo de la red hídrica OSM. «nivel» = jerarquía para el grosor:
 *  cauca > río > quebrada nombrada > quebrada menor. */
export type TramoAgua = {
  properties: { nombre: string; tipo: string; nivel: NivelAgua }
  geometry: { type: 'LineString'; coordinates: number[][] }
}

let cacheRiosOsm: TramoAgua[] | null = null

export async function cargarRiosOsm(): Promise<TramoAgua[] | null> {
  if (cacheRiosOsm) return cacheRiosOsm
  try {
    const resp = await fetch('/data/osm/red-hidrica-osm.geo.json?v=1')
    if (!resp.ok) return null
    const d = (await resp.json()) as { features: TramoAgua[] }
    cacheRiosOsm = d.features
    return cacheRiosOsm
  } catch {
    return null
  }
}
