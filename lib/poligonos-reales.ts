/**
 * Carga asíncrona de los polígonos REALES de las solicitudes mineras
 * desde /public/data/concesiones-geo.json (generado desde el shapefile
 * oficial de la ANM del 9-nov-2026). Si el fetch falla, degrada con
 * gracia usando los datos estáticos de mapa-data.ts.
 */

export type PoligonoReal = {
  properties: {
    id: string
    codigo: string
    titular: string
    titulo_tipo: string
    titulo_estado: string
    modalidad: string
    clasificacion: string
    municipios: string
    departamento: string
    area_ha: number
    minerales: string
    minerales_grupo: string
    fecha_radicacion: string | null
    centroid: string
    zona: string
    activo: boolean
  }
  geometry: {
    type: 'Polygon'
    coordinates: number[][][]
  }
}

export type GeoJSONConcesiones = {
  type: 'FeatureCollection'
  features: PoligonoReal[]
}

/** Caché en memoria para no re-descargar en cada navegación. */
let cache: GeoJSONConcesiones | null = null

/** Descarga los polígonos reales (una sola vez por sesión de página). */
export async function cargarPoligonos(): Promise<GeoJSONConcesiones | null> {
  if (cache) return cache
  try {
    const resp = await fetch('/data/concesiones-geo.json?v=3')
    if (!resp.ok) return null
    cache = (await resp.json()) as GeoJSONConcesiones
    return cache
  } catch {
    return null
  }
}

/** Convierte coordenadas GeoJSON [lon, lat] a formato Leaflet [lat, lon]. */
export function aLeaflet(coords: number[][]): [number, number][] {
  return coords.map(([lon, lat]) => [lat, lon] as [number, number])
}

/** Calcula el centro de un polígono (promedio de vértices, suficiente para el pin). */
export function centroidePoligono(geometry: PoligonoReal['geometry']): [number, number] {
  const ring = geometry.coordinates[0]
  const sumLat = ring.reduce((s, [, lat]) => s + lat, 0)
  const sumLon = ring.reduce((s, [lon]) => s + lon, 0)
  return [sumLat / ring.length, sumLon / ring.length]
}

/** Encuentra el polígono de un expediente por código. */
export function buscarPoligono(
  datos: GeoJSONConcesiones | null,
  codigo: string,
): PoligonoReal | null {
  if (!datos) return null
  return datos.features.find(
    (f) => f.properties.codigo.toLowerCase() === codigo.toLowerCase(),
  ) ?? null
}
