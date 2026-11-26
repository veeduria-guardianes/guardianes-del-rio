/**
 * CUENCA, SUBCUENCA Y VEREDA DE CADA EXPEDIENTE — dónde está cada polígono en
 * la organización oficial y de hecho del territorio:
 *
 *  · Cuenca: río Cauca — zona hidrográfica Cauca, área Magdalena–Cauca (IDEAM).
 *  · Subzona hidrográfica OFICIAL (IDEAM, Zonificación Hidrográfica 1:100.000).
 *  · Cuenca del tributario a la que drena el polígono (delimitación de la
 *    veeduría desde un modelo de elevación) o «directo al Cauca».
 *  · Veredas oficiales del municipio.
 *
 * Igual que lib/sobre-que-esta, los números NO se calculan en el navegador: los
 * produce documentos-proyecto/herramientas/territorio_fichas.py (sobre la
 * salida de subcuencas_dem.py) y los deja en territorio-fichas.json.
 *
 * Además trae lo que respondió Corpocauca (comunicación SGA-20150-2026) sobre
 * el instrumento ambiental y la vereda de los títulos mineros vigentes.
 */
import datos from './territorio-fichas.json'

/** [lon, lat] dentro de la parte del polígono que toca la capa: ahí va el rótulo. */
export type Ancla = [number, number]

export type SubzonaHidrografica = { id: number; nombre: string; zona: string; area: string; ha: number; pct: number; ancla: Ancla }

export type CuencaTributario = {
  id: string
  nombre: string | null
  ha: number
  pct: number
  nivel: 'cauca' | 'rio' | 'quebrada' | 'menor' | null
  area_km2: number
  /** La cuenca sigue más allá de la zona trabajada: su área está subestimada. */
  truncada: boolean
  tipo: 'rio' | 'quebrada' | 'sin-nombre'
  ancla: Ancla
}

export type VeredaOficial = { id: string; nombre: string; ha: number; pct: number; ancla: Ancla }

export type TerritorioExpediente = {
  ha: number
  subzonas: SubzonaHidrografica[]
  cuencas: CuencaTributario[]
  veredas: VeredaOficial[]
  /** Parte del polígono que cae directo al río Cauca por laderas y quebradas cortas. */
  directo_cauca: { ha: number; pct: number }
}

export type TituloVigente = {
  codigo: string
  /** Corpocauca no lo incluye entre los proyectos mineros con instrumento ambiental. */
  sin_registro_crc?: boolean
  instrumento?: string
  resolucion?: string
  fecha?: string
  proyecto?: string
  ubicacion?: string
  veredas_crc?: string[]
  veredas_mapa?: string[]
  subzonas?: { id: number; nombre: string; ha: number; pct: number }[]
  cuencas?: { id: string; nombre: string | null; ha: number; pct: number }[]
}

type DocumentoTerritorio = {
  calculado: string
  expedientes: Record<string, TerritorioExpediente>
  titulos: TituloVigente[]
  crc: { radicado: string; fecha: string }
}

const fuente = datos as unknown as DocumentoTerritorio

export const TERRITORIO: Record<string, TerritorioExpediente> = fuente.expedientes
export const TITULOS_VIGENTES_AMBIENTAL: TituloVigente[] = fuente.titulos
export const CRC_RESPUESTA = fuente.crc
export const TERRITORIO_CALCULADO = fuente.calculado

export function territorioDe(id: string): TerritorioExpediente | null {
  return TERRITORIO[id.toLowerCase()] ?? null
}

export function tituloAmbiental(codigo: string): TituloVigente | undefined {
  return TITULOS_VIGENTES_AMBIENTAL.find((t) => t.codigo === codigo)
}

/** Títulos de la lista del catastro que Corpocauca no menciona. */
export const TITULOS_SIN_REGISTRO_CRC: string[] = TITULOS_VIGENTES_AMBIENTAL.filter((t) => t.sin_registro_crc).map((t) => t.codigo)

/** Fecha «YYYY-MM-DD» → «20 de octubre de 2026». */
export function fechaLarga(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
}
