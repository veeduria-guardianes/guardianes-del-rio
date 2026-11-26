/**
 * ¿SOBRE QUÉ ESTÁ CADA POLÍGONO? — cruces del polígono de cada solicitud con
 * las capas del territorio: qué ríos atraviesa, sobre qué vocación de suelo
 * cae (IGAC, 2009), si toca la Reserva Forestal Central, a qué distancia queda
 * del casco urbano y cuánto de él cae dentro del límite municipal.
 *
 * Los números NO se calculan en el navegador: los produce el script
 * documentos-proyecto/herramientas/superposicion_fichas.py (shapely + pyproj,
 * coordenadas MAGNA-SIRGAS) y los deja en sobre-que-esta.json, tras pasar
 * sus controles (debe reproducir el Anexo A del guion de la audiencia).
 * Así el mapa y el texto de cada ficha dicen siempre lo mismo.
 *
 * Fuentes de cada cosa — ver FUENTES más abajo. Regla de la casa: una cifra
 * sin documento que la respalde no se publica.
 */
import datos from './sobre-que-esta.json'
import { CAPA_DE, CAPA_DE_FAMILIA } from './capas'

export type NivelCauce = 'cauca' | 'rio' | 'quebrada' | 'menor'

/** Un cauce con nombre que atraviesa el polígono. `etiqueta` = punto [lon, lat]
 *  en mitad del tramo que corre dentro del área, para rotularlo en el mapa. */
export type CursoCruzado = { nombre: string; nivel: NivelCauce; km: number; etiqueta: [number, number] }

/** Una clase de vocación del suelo presente en el polígono. */
export type ClaseVocacion = { clase: string; ha: number; pct: number }

export type ZonaReserva = { zona: string; ha: number; pct: number }

export type SuperposicionExpediente = {
  area_ha: number
  /** Cauces nombrados con ≥ 100 m dentro del polígono, del más largo al más corto. */
  cruza: CursoCruzado[]
  /** Cauces nombrados que entran entre 1 y 100 m (tocan el borde). */
  toca: string[]
  /** Posición, en la capa hídrica de OpenStreetMap, de cada cauce (con o sin
   *  nombre) que entra al polígono: son los únicos que se dibujan en su ficha. */
  tramos_dentro: number[]
  /** De esos cauces, los que no tienen nombre en OpenStreetMap. */
  cauces_sin_nombre: number
  /** Cauce nombrado más cercano por fuera del polígono. */
  mas_cercano: { nombre: string; nivel: NivelCauce; m: number } | null
  vocacion: ClaseVocacion[]
  /** Piezas ENTERAS de la capa de vocación de la zona
   *  (public/data/vocacion-zona-solicitudes.geojson) que tocan el polígono: son
   *  las únicas que pinta su ficha, sin recortarlas al polígono. */
  vocacion_partes: string[]
  /** % del polígono sobre vocación de protección o recuperación (FPR, FPP, PNN, CRE, CRH). */
  pct_proteccion: number
  ha_proteccion: number
  /** % del polígono sobre suelos que el IGAC clasificó como resguardos indígenas. */
  pct_resguardo: number
  reserva: { dentro: ZonaReserva[]; distancia_m: number }
  distancia_casco_m: number
  /** Límite municipal de Popayán (IGAC): cuánto del polígono queda dentro y a
   *  qué distancia está el borde (0 si lo cruza o lo toca). */
  limite: { dentro_pct: number; distancia_m: number }
}

type DocumentoCruces = {
  calculado: string
  metodo: { poligono: string; proyeccion: string; umbral_atraviesa_m: number; umbral_toca_m: number }
  expedientes: Record<string, SuperposicionExpediente>
}

const cruces = datos as unknown as DocumentoCruces

export const SUPERPOSICION: Record<string, SuperposicionExpediente> = cruces.expedientes

/** Fecha del cálculo y método, para la nota de transparencia de cada ficha. */
export const METODO_CRUCES = {
  calculado: cruces.calculado,
  umbralAtraviesaM: cruces.metodo.umbral_atraviesa_m,
  umbralTocaM: cruces.metodo.umbral_toca_m,
}

/** La reserva se menciona (y se dibuja) solo si su borde queda a esta distancia o menos. */
export const RESERVA_CERCANA_M = 3000

export function superposicionDe(id: string): SuperposicionExpediente | null {
  return SUPERPOSICION[id.toLowerCase()] ?? null
}

// ── vocación del suelo: clases del IGAC agrupadas en familias ciudadanas ──

export type FamiliaVocacion = 'proteccion' | 'recuperacion' | 'agua' | 'colectivos' | 'agropecuaria'

export type Familia = {
  nombre: string
  /** Tono pleno (símbolo, textos). */
  color: string
  /** Relleno claro del área en el mapa. */
  relleno: string
  /** Borde, textos y trama. */
  oscuro: string
  esProteccion: boolean
  queEs: string
}

/** Qué significa cada familia. */
const QUE_ES: Record<FamiliaVocacion, { esProteccion: boolean; queEs: string }> = {
  proteccion: {
    esProteccion: true,
    queEs: 'suelos cuya función es sostener el bosque y el agua que de él depende',
  },
  recuperacion: {
    esProteccion: true,
    queEs: 'suelos ya degradados que el IGAC manda a recuperar antes de cualquier otro uso',
  },
  agua: {
    esProteccion: true,
    queEs: 'zonas de nacimiento y regulación del agua: páramos, subpáramos y humedales',
  },
  colectivos: {
    esProteccion: false,
    queEs: 'territorios colectivos de comunidades indígenas',
  },
  agropecuaria: {
    esProteccion: false,
    queEs: 'suelos aptos para la agricultura y la ganadería; la zonificación no les asigna vocación minera',
  },
}

/** Colores de cada familia: los del registro único de capas (lib/capas.ts), que
 *  usa toda la web —fichas, /vocacion y /mapa— para que una misma vocación sea
 *  siempre del mismo color. */
const coloresDe = (id: (typeof CAPA_DE_FAMILIA)[FamiliaVocacion]): Pick<Familia, 'nombre' | 'color' | 'relleno' | 'oscuro'> => {
  const c = CAPA_DE[id]
  return { nombre: c.nombre, color: c.color, relleno: c.relleno ?? c.color, oscuro: c.oscuro }
}

export const FAMILIAS_VOCACION: Record<FamiliaVocacion, Familia> = {
  proteccion: { ...coloresDe(CAPA_DE_FAMILIA.proteccion), ...QUE_ES.proteccion },
  recuperacion: { ...coloresDe(CAPA_DE_FAMILIA.recuperacion), ...QUE_ES.recuperacion },
  agua: { ...coloresDe(CAPA_DE_FAMILIA.agua), ...QUE_ES.agua },
  colectivos: { ...coloresDe(CAPA_DE_FAMILIA.colectivos), ...QUE_ES.colectivos },
  agropecuaria: { ...coloresDe(CAPA_DE_FAMILIA.agropecuaria), ...QUE_ES.agropecuaria },
}

const CLASES_VOCACION: Record<string, { nombre: string; familia: FamiliaVocacion }> = {
  FPR: { nombre: 'Forestal protectora', familia: 'proteccion' },
  FPP: { nombre: 'Forestal protectora-productora', familia: 'proteccion' },
  PNN: { nombre: 'Parques nacionales naturales', familia: 'proteccion' },
  CRE: { nombre: 'Recuperación', familia: 'recuperacion' },
  CRH: { nombre: 'Recursos hídricos e hidrobiológicos', familia: 'agua' },
  RI: { nombre: 'Resguardos indígenas', familia: 'colectivos' },
  SPA: { nombre: 'Silvopastoril', familia: 'agropecuaria' },
  ASP: { nombre: 'Agrosilvopastoril', familia: 'agropecuaria' },
  AGS: { nombre: 'Agrosilvícola', familia: 'agropecuaria' },
  CTI: { nombre: 'Cultivos transitorios intensivos', familia: 'agropecuaria' },
  CTS: { nombre: 'Cultivos transitorios semi-intensivos', familia: 'agropecuaria' },
  CPS: { nombre: 'Cultivos permanentes semi-intensivos', familia: 'agropecuaria' },
  PEX: { nombre: 'Pastoreo extensivo', familia: 'agropecuaria' },
}

/** Nombre ciudadano de una clase del IGAC (p. ej. FPR → «Forestal protectora»). */
export function nombreClase(clase: string): string {
  return CLASES_VOCACION[clase]?.nombre ?? clase
}

export function familiaDeClase(clase: string): FamiliaVocacion {
  return CLASES_VOCACION[clase]?.familia ?? 'agropecuaria'
}

/** Familias presentes en el polígono, de mayor a menor superficie. */
export function familiasPresentes(vocacion: ClaseVocacion[]): FamiliaVocacion[] {
  const suma: Partial<Record<FamiliaVocacion, number>> = {}
  for (const c of vocacion) {
    const f = familiaDeClase(c.clase)
    suma[f] = (suma[f] ?? 0) + c.pct
  }
  return (Object.entries(suma) as [FamiliaVocacion, number][]).sort((a, b) => b[1] - a[1]).map(([f]) => f)
}

// ── ríos: nombre canónico y papel documentado ──

/** Nombre sin tildes ni mayúsculas, para reconocer un cauce venga de donde venga. */
export function normalizaCauce(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Correcciones tipográficas a los nombres tal como los registra OpenStreetMap. */
const NOMBRE_CANONICO: Record<string, string> = {
  'rio palace': 'Río Palacé',
  'rio timbio': 'Río Timbío',
  'quebrada pubus': 'Quebrada Pubús',
}

export function nombreCauce(nombre: string): string {
  return NOMBRE_CANONICO[normalizaCauce(nombre)] ?? nombre
}

/** Papel de cada río en el abastecimiento de Popayán, según lo documentado en
 *  las fichas del territorio de esta web (AAPSA y sentencia del río Cauca).
 *  `descripcion` es una frase completa: va después del punto del cauce. */
const PAPEL_RIO: Record<string, { descripcion: string; fuentes: FuenteId[] }> = {
  'rio cauca': {
    descripcion:
      'Es fuente alterna del acueducto de Popayán y sujeto de derechos desde 2019.',
    fuentes: ['aapsa', 'sentenciaCauca'],
  },
  'rio las piedras': {
    descripcion: 'Es la principal zona de recarga del acueducto de Popayán.',
    fuentes: ['aapsa'],
  },
  'rio molino': {
    descripcion: 'Aporta cerca del 13 % del agua de Popayán.',
    fuentes: ['aapsa'],
  },
  'rio palace': {
    descripcion: 'Es una de las fuentes del acueducto de Popayán.',
    fuentes: ['aapsa'],
  },
}

export function papelDelRio(nombre: string) {
  return PAPEL_RIO[normalizaCauce(nombre)] ?? null
}

// ── los documentos de donde sale cada cosa ──

export type FuenteId =
  | 'anm'
  | 'osm'
  | 'aapsa'
  | 'sentenciaCauca'
  | 'igacVocacion'
  | 'igacReserva'
  | 'igacCasco'
  | 'ideamHidro'
  | 'cuencasVeeduria'
  | 'veredas'
  | 'crc'
  | 'veeduria'

export type Fuente = { titulo: string; detalle: string; url?: string; externa?: boolean }

/** Documentos que respaldan las afirmaciones de la sección. Solo se listan en
 *  cada ficha los que esa ficha usa realmente. */
export const FUENTES: Record<FuenteId, Fuente> = {
  anm: {
    titulo: 'Agencia Nacional de Minería (ANM) — capa de solicitudes mineras del municipio de Popayán, corte 9 de noviembre de 2026',
    detalle:
      'Polígono y área del expediente. Es la geometría oficial sobre la que se hicieron todos los cruces.',
  },
  osm: {
    titulo: 'OpenStreetMap — red hídrica de ríos y quebradas',
    detalle:
      'Cauce y nombre de cada río o quebrada, y los kilómetros que corren dentro del polígono. Es un mapa colaborativo: en zonas rurales puede faltar alguna quebrada menor y los nombres de cauces pequeños pueden ser imprecisos.',
    url: 'https://www.openstreetmap.org/copyright',
    externa: true,
  },
  aapsa: {
    titulo: 'AAPSA — Acueducto y Alcantarillado de Popayán S.A. E.S.P.: fuentes del sistema de abastecimiento',
    detalle:
      'Qué ríos alimentan el acueducto de Popayán (Palacé, Molino, Las Piedras y el Cauca como fuente alterna).',
    url: '/territorio/acueducto-popayan',
  },
  sentenciaCauca: {
    titulo: 'Tribunal Superior de Medellín (2019) — sentencia que declara sujeto de derechos al río Cauca, su cuenca y afluentes',
    detalle: 'Radicado 050013103004201900071, caso Hidroituango.',
    url: '/territorio/rio-cauca',
  },
  igacVocacion: {
    titulo: 'IGAC — Zonificación de Tierras del Cauca, estudio general de suelos y zonificación de tierras (2009)',
    detalle:
      'Vocación de uso de cada suelo según el Estado. Es un estudio a escala departamental: orienta la política pública y no reemplaza al POT.',
    url: '/vocacion',
  },
  igacReserva: {
    titulo:
      'IGAC — Zona de Reserva Forestal de la Ley 2ª de 1959 (Reserva Forestal Central), con la zonificación de la Resolución 1922 de 2013 del Ministerio de Ambiente',
    detalle: 'Límites de la reserva y de sus zonas A (preservación) y B (restauración).',
    url: '/territorio/reserva-forestal-central',
  },
  igacCasco: {
    titulo: 'IGAC — límite municipal de Popayán · DANE — sectores urbanos (casco urbano)',
    detalle:
      'Límite del municipio y contorno del casco urbano. Con ellos se mide a qué distancia queda el polígono de Popayán y cuánto de él queda dentro del municipio.',
  },
  ideamHidro: {
    titulo:
      'IDEAM — Zonificación Hidrográfica de Colombia, escala 1:100.000 (la usada en el Estudio Nacional del Agua 2022)',
    detalle:
      'Divide el país en áreas, zonas y subzonas hidrográficas. De aquí salen la cuenca (zona Cauca) y la subzona hidrográfica oficial donde queda el polígono.',
    url: 'https://www.datos.gov.co/Ambiente-y-Desarrollo-Sostenible/Zonificaci-n-Hidrogr-fica-Colombia/5kjg-nuda',
    externa: true,
  },
  cuencasVeeduria: {
    titulo: 'Delimitación de cuencas de la Veeduría a partir de un modelo digital de elevación',
    detalle:
      'Las cuencas de los tributarios del Cauca (Molino, Palacé, Las Piedras, Pubús…) se delimitaron siguiendo el recorrido del agua sobre un modelo de elevación de unos 30 metros y la red hídrica. No son las delimitaciones oficiales de Corpocauca: sirven para ubicar cada expediente mientras esas delimitaciones no son públicas. Se dice que un polígono «cae directo al Cauca» cuando su agua entra al río por laderas y quebradas cortas, sin formar una cuenca de al menos un kilómetro cuadrado.',
  },
  veredas: {
    titulo:
      'Límite veredal del departamento del Cauca — capa geográfica del archivo «Información Ambiental Cauca» (códigos de vereda del DANE)',
    detalle:
      'Veredas oficiales del municipio de Popayán. Coinciden vereda por vereda con las que el Acta 001 asigna a las solicitudes viabilizadas.',
  },
  crc: {
    titulo:
      'Corporación Autónoma Regional del Cauca (Corpocauca) — respuesta al derecho de petición radicado SGA-983-2026, comunicación SGA-20150-2026 del 20 de octubre de 2026',
    detalle:
      'Lista los proyectos mineros de Popayán que tienen licencia ambiental, plan de manejo ambiental o licencia temporal, con su resolución y la vereda donde operan. Sobre títulos y solicitudes mineras, Corpocauca remite a la Agencia Nacional de Minería.',
  },
  veeduria: {
    titulo: 'Cálculo de la Veeduría',
    detalle:
      'Superposición geométrica de las capas anteriores sobre el polígono del expediente, en coordenadas MAGNA-SIRGAS. Un cauce «atraviesa» el polígono cuando tiene al menos 100 metros dentro de él, y «toca el borde» cuando tiene entre 1 y 100 metros. Cifras redondeadas.',
  },
}

/** Orden fijo en que se numeran las fuentes dentro de una ficha. */
const ORDEN_FUENTES: FuenteId[] = [
  'anm',
  'osm',
  'aapsa',
  'sentenciaCauca',
  'igacVocacion',
  'igacReserva',
  'igacCasco',
  'ideamHidro',
  'cuencasVeeduria',
  'veredas',
  'crc',
  'veeduria',
]

export function fuentesNumeradas(usadas: FuenteId[]): { id: FuenteId; numero: number; fuente: Fuente }[] {
  return ORDEN_FUENTES.filter((id) => usadas.includes(id)).map((id, i) => ({
    id,
    numero: i + 1,
    fuente: FUENTES[id],
  }))
}
