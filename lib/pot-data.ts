/**
 * CAPAS DEL POT DE POPAYÁN — datos para /mapa (Acuerdo 006 de 2002).
 *
 * Carga diferida: nada de esto entra al bundle ni se descarga hasta que el
 * visitante enciende la capa. Las capas las genera
 * documentos-proyecto/herramientas/cruce_pot.py a partir del SIG municipal:
 * los 1.050 polígonos de «Interés Ambiental» quedan disueltos por clase
 * (sin costuras) y sin los 211 polígonos que la capa trae sin clasificar.
 *
 * La vocación del IGAC (2009) orienta; el POT decide: es la clasificación
 * normativa del municipio.
 */

/** Categoría de la clase del POT, por lo que decide sobre el suelo. */
export type CategoriaPot = 'proteccion' | 'productivo' | 'mineros' | 'urbano' | 'otros'

export type FeaturePot = {
  properties: { clase: string; categoria: CategoriaPot; area_ha: number; fuente: string }
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: unknown }
}

export type PotGeoJSON = { name: string; features: FeaturePot[] }

export type SitioMineroPot = {
  properties: { nombre: string | null; material: string | null; fuente: string }
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: unknown }
}

export type SitiosMinerosPot = { name: string; features: SitioMineroPot[] }

let cachePot: PotGeoJSON | null = null
let cacheSitios: SitiosMinerosPot | null = null

/** El «Interés Ambiental» del POT (1,6 MB): solo al encender la capa. */
export async function cargarPot(): Promise<PotGeoJSON | null> {
  if (cachePot) return cachePot
  try {
    const resp = await fetch('/data/pot-interes-ambiental.geojson?v=1')
    if (!resp.ok) return null
    cachePot = (await resp.json()) as PotGeoJSON
    return cachePot
  } catch {
    return null
  }
}

/** Los sitios de extracción que el POT ya declara (72 KB). */
export async function cargarSitiosMinerosPot(): Promise<SitiosMinerosPot | null> {
  if (cacheSitios) return cacheSitios
  try {
    const resp = await fetch('/data/pot-extraccion-minera.geojson?v=1')
    if (!resp.ok) return null
    cacheSitios = (await resp.json()) as SitiosMinerosPot
    return cacheSitios
  } catch {
    return null
  }
}
