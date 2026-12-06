/**
 * LOS 12 INDICADORES — «El agua en cifras» (/datos).
 *
 * Fuente de la tabla: auditoria-web-datos.md (26-nov-2026), a su vez alimentada
 * por la Parte XV de la hoja de ruta. Cada cifra viaja con su etiqueta
 * ciudadana, su fuente con fecha de corte y su estado. Regla de la Parte XV:
 * cifra sin fuente ni fecha no se publica; la cifra «por verificar» se publica
 * con su estado declarado.
 *
 * Nada de esto se edita a mano en los componentes: se edita aquí.
 *
 * Además de la tabla, aquí viven las cifras del encabezado, la escala del
 * salto, las dos miradas (IGAC y POT), la concentración y la participación.
 * Lo que se puede SUMAR se suma (área titulada, área de las dos solicitudes
 * de oro, cuántas solicitudes caen sobre protección): no se fija a mano.
 */
import { concessions, titulosVigentes } from './mapa-data'
import { CRUCES } from './cruces-data'

export type EstadoIndicador = 'verificado' | 'en verificación' | 'derivado'

export type Indicador = {
  /** Etiqueta ciudadana del indicador. */
  indicador: string
  /** La cifra, tal como se muestra (texto: «48 %», «12 de 19»). */
  cifra: string
  /** De dónde sale y con qué corte. */
  fuente: string
  estado: EstadoIndicador
}

export const INDICADORES: Indicador[] = [
  {
    indicador: 'Usuarios del acueducto urbano',
    cifra: '≈90.086',
    fuente: 'AAPSA, 2019',
    estado: 'verificado',
  },
  {
    indicador: 'Agua tratada que nace en cuencas con minería',
    cifra: '≈90 %',
    fuente: 'AAPSA — planta El Tablazo',
    estado: 'verificado',
  },
  {
    indicador: 'Hectáreas mineras solicitadas',
    cifra: '14.451',
    fuente: 'ANM, corte 9-nov-2026',
    estado: 'verificado',
  },
  {
    indicador: 'Traslape máximo de un expediente con protección hídrica',
    cifra: '53 %',
    fuente: 'Acta 001/2025 (LBJ-11441)',
    estado: 'verificado',
  },
  {
    indicador: 'Viviendas rurales servidas por acueductos comunitarios',
    cifra: '7.053 en 12 acueductos',
    fuente: 'SIASAR, información suministrada por Corpocauca',
    estado: 'en verificación',
  },
  {
    indicador: 'Área solicitada sobre vocación de protección (IGAC)',
    cifra: '48 % — 6.883 ha',
    fuente: 'Cruce veeduría: ANM × IGAC 2009',
    estado: 'derivado',
  },
  {
    indicador: 'Solicitudes con la mitad o más de su área sobre protección del POT',
    cifra: '11 de 17',
    fuente: 'Cruce veeduría: ANM × POT (Acuerdo 006/2002)',
    estado: 'derivado',
  },
  {
    indicador: 'Vocación minera en el Cauca',
    cifra: '0 hectáreas',
    fuente: 'IGAC, Zonificación 2009',
    estado: 'verificado',
  },
  {
    indicador: 'Títulos con licencia ambiental',
    cifra: '12 de 19 — 7 no aparecen en el listado',
    fuente: 'Corpocauca, SGA-20150-2026',
    estado: 'verificado',
  },
  {
    indicador: 'Reserva Forestal Central dentro de Popayán',
    cifra: '≈2.219 ha',
    fuente: 'Res. 1922/2013 (medición de la veeduría)',
    estado: 'verificado',
  },
  {
    indicador: 'Zona de Reserva Campesina que toca el municipio',
    cifra: '818 ha en 6 veredas',
    fuente: 'Acuerdo ANT 519/2025',
    estado: 'verificado',
  },
  {
    indicador: 'Comentarios ciudadanos al proceso de la ANM',
    cifra: '444 (7–14 de sep-2026)',
    fuente: 'Respuesta ANM a derecho de petición',
    estado: 'verificado',
  },
]

/** El estado, dicho en corto para el badge de cada fila. */
export const TEXTO_DE_ESTADO: Record<EstadoIndicador, string> = {
  verificado: 'Verificado',
  'en verificación': 'En verificación',
  derivado: 'Cruce verificable',
}

/** Área de los 19 títulos vigentes: la suma de la tabla del catastro (lib/mapa-data.ts). */
export const AREA_TITULADA_HA = Math.round(titulosVigentes.reduce((suma, t) => suma + t.hectareas, 0))
/** Área de las 17 solicitudes (control de cruce_pot.py: 14.450–14.451 ha). */
export const AREA_SOLICITADA_HA = 14451

/** ─── El encabezado: cuatro cifras que dicen de qué se trata ─── */
export type CifraHero = {
  valor: number
  prefijo?: string
  sufijo?: string
  etiqueta: string
  fuente: string
  corte: string
  estado: EstadoIndicador
}

export const CIFRAS_HERO: CifraHero[] = [
  {
    valor: 90086,
    prefijo: '≈',
    etiqueta: 'usuarios del acueducto de Popayán',
    fuente: 'AAPSA',
    corte: '2019',
    estado: 'verificado',
  },
  {
    valor: AREA_SOLICITADA_HA,
    sufijo: ' hectáreas',
    etiqueta: 'mineras solicitadas en el municipio',
    fuente: 'ANM, catastro de solicitudes',
    corte: '9 de noviembre de 2026',
    estado: 'verificado',
  },
  {
    valor: 48,
    sufijo: ' %',
    etiqueta: 'del área solicitada cae sobre vocación de protección',
    fuente: 'Cruce de la veeduría: ANM × IGAC',
    corte: '26 de noviembre de 2026',
    estado: 'derivado',
  },
  {
    valor: 0,
    sufijo: ' hectáreas',
    etiqueta: 'de vocación minera en todo el Cauca',
    fuente: 'IGAC, Zonificación de Tierras',
    corte: '2009',
    estado: 'verificado',
  },
]

/** ─── La escala del salto ─── */

export const VECES_DEL_SALTO = Math.floor(AREA_SOLICITADA_HA / AREA_TITULADA_HA)

export const SALTO = {
  titulada: {
    etiqueta: 'Lo que ya existe',
    detalle: '19 títulos mineros vigentes',
    hectareas: AREA_TITULADA_HA,
    fuente: 'Acta 001/2025 (anexo de títulos)',
  },
  solicitada: {
    etiqueta: 'Lo que se pide ahora',
    detalle: '17 solicitudes en trámite o viabilizadas',
    hectareas: AREA_SOLICITADA_HA,
    fuente: 'ANM, corte 9-nov-2026',
  },
}

/** ─── Qué hay debajo: la vocación y la norma ─── */
const SOLICITUDES_CON_CRUCE = Object.keys(CRUCES).length
export const CON_MITAD_O_MAS_POT = Object.values(CRUCES).filter((c) => c.pot_pct >= 50).length

export const MIRADAS = {
  igac: {
    titulo: 'Según la vocación del suelo',
    fuente: 'IGAC, Zonificación de Tierras (2009)',
    porcentaje: 48,
    centro: '48 %',
    frase: 'del área solicitada cae sobre vocación de protección',
    papel: 'orienta',
    detalle: '6.883 de las 14.451 hectáreas.',
  },
  pot: {
    titulo: 'Según el Plan de Ordenamiento Territorial (POT)',
    fuente: 'POT de Popayán, Acuerdo 006 de 2002',
    porcentaje: Math.round((100 * CON_MITAD_O_MAS_POT) / SOLICITUDES_CON_CRUCE),
    centro: `${CON_MITAD_O_MAS_POT} de ${SOLICITUDES_CON_CRUCE}`,
    frase: 'solicitudes con la mitad o más de su área sobre protección',
    papel: 'decide',
    detalle: 'Suelo que Popayán ya clasificó como de protección.',
  },
  union: 'La vocación orienta. El POT decide. Ambas señalan el mismo conflicto.',
}

/** ─── Concentración ─── */
const HECTAREAS_ORO = Math.round(
  concessions.filter((c) => c.id === 'kjs-15061' || c.id === 'kjs-15091').reduce((suma, c) => suma + c.hectares, 0),
)

export const CONCENTRACION = [
  {
    cifra: `${HECTAREAS_ORO.toLocaleString('es-CO')} ha`,
    titulo: 'bajo UN mismo código de titular',
    texto: `Dos solicitudes de oro y platino (KJS-15061 y KJS-15091, código 42211) en la cuenca del río Palacé: el ${Math.round((100 * HECTAREAS_ORO) / AREA_SOLICITADA_HA)} % de todo el área solicitada.`,
    fuente: 'ANM, corte 9-nov-2026 · cuencas delimitadas por la veeduría',
  },
  {
    cifra: '4 expedientes',
    titulo: 'para UN mismo titular',
    texto: 'Dos títulos vigentes y dos solicitudes viabilizadas de materiales de construcción, en Santa Bárbara y Las Piedras.',
    fuente: 'Acta 001/2025 · ANM',
  },
  {
    cifra: '3 títulos',
    titulo: 'a nombre del propio municipio',
    texto: 'SK8-09161, SJ4-14401 y SIP-15281 figuran a nombre de la Alcaldía de Popayán. Su estado actual y la dependencia que los administra siguen en verificación.',
    fuente: 'Catastro de títulos del Acta 001/2025',
  },
]

/** ─── El agua ya habló: la participación ciudadana ─── */
export const PARTICIPACION = [
  {
    cifra: '18',
    unidad: 'espacios de diálogo',
    detalle: 'Ocho en veredas, siete con instituciones y tres con el acueducto.',
    cuando: 'De febrero de 2025 a septiembre de 2026',
  },
  {
    cifra: '444',
    unidad: 'comentarios ciudadanos',
    detalle: 'Recibidos en el proceso de participación minera de la ANM.',
    cuando: 'Del 7 al 14 de septiembre de 2026',
  },
  {
    cifra: '1',
    unidad: 'manifestación del Resguardo Kokonuko',
    detalle: 'La bocatoma del río Cauca queda dentro de la solicitud LDL-08441, y la tubería la atraviesa por la mitad.',
    cuando: 'Septiembre de 2026',
  },
]
export const FUENTE_PARTICIPACION =
  'ANM: Respuesta a inquietudes y Listado de inquietudes de Popayán, 18 de septiembre de 2026'

