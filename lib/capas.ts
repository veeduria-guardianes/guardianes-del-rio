/**
 * CAPAS DE LA WEB — EL REGISTRO ÚNICO.
 *
 * Regla del proyecto (decisión del equipo, 25-nov-2026): UNA CAPA = UN COLOR en
 * toda la web, y nunca solo color: cada capa lleva además una trama (si es un
 * área) o un estilo de línea. Así el mapa se lee también en escala de grises,
 * con daltonismo y en un proyector.
 *
 *  · Áreas claras, líneas oscuras: `relleno` es el tono claro y opaco de un
 *    área; `color` es el trazo de una línea; `oscuro` sirve para bordes de área,
 *    textos y tramas (siempre con contraste AA sobre el relleno).
 *  · Los mapas usan una paleta propia: es la excepción cartográfica al manual
 *    de identidad (6 colores), que sigue mandando en la interfaz.
 *  · NINGUNA página define colores de capas por su cuenta: se importan de aquí.
 *
 * La paleta se comprueba con
 * documentos-proyecto/herramientas/web/paleta_capas.py, que compara sus colores
 * con este archivo (`--ts lib/capas.ts`) y comprueba que dos capas que se ven
 * juntas se distingan por color o por trama y línea, además del contraste.
 * La lámina para aprobarla sale del mismo script (`--lamina`).
 */
import type * as Leaflet from 'leaflet'

export type TemaCapa = 'solicitud' | 'agua' | 'suelo' | 'proteccion' | 'territorio'

/** Tramas de las áreas. */
export type Trama = 'liso' | 'rayas' | 'ondas' | 'cuadricula' | 'surcos' | 'liso-gris' | 'punteado' | 'cruces' | 'puntos'
/** Estilos de línea. */
export type Trazo =
  | 'solida'
  | 'solida-gruesa'
  | 'raya-punto'
  | 'trazos'
  | 'puntos'
  | 'raya-punto-punto'
  | 'trazos-raya'
  | 'raya-punto-h'
  | 'circulo'
  | 'circulo-punteado'
  | 'punto-anel'

export type FormaCapa = 'linea' | 'area' | 'punto'

export type Capa = {
  id: string
  nombre: string
  tema: TemaCapa
  tipo: FormaCapa
  /** Trazo de la línea; en un área, su tono pleno. */
  color: string
  /** Relleno claro de un área. */
  relleno?: string
  /**
   * Cuánto se deja ver ese relleno sobre el mapa (1 = tan opaco como su tono).
   * Solo la llevan las áreas de referencia, que marcan dónde está algo sin
   * tapar lo que tienen debajo: hoy, el casco urbano.
   */
  opacidadRelleno?: number
  /** Un filete del color del papel bajo el borde, para que un perímetro
   *  destaque encima de capas ocupadas. */
  halo?: boolean
  /** Borde de área, textos y tramas. */
  oscuro: string
  estilo: Trama | Trazo
  /** Cómo se dibuja, en palabras (para leyendas). */
  dibujo: string
}

export const CAPAS = {
  'poligono': {
    id: 'poligono', nombre: 'Polígono del expediente', tema: 'solicitud', tipo: 'linea',
    color: '#1F3A2A', oscuro: '#1F3A2A', estilo: 'solida-gruesa',
    dibujo: 'línea sólida gruesa con halo blanco, sin relleno; bandera y código con el color del estado',
  },
  'rios': {
    id: 'rios', nombre: 'Ríos y quebradas', tema: 'agua', tipo: 'linea',
    color: '#0068A8', oscuro: '#00518A', estilo: 'solida',
    dibujo: 'línea sólida; más gruesa el río Cauca',
  },
  'cuenca': {
    id: 'cuenca', nombre: 'Cuenca a la que drena', tema: 'agua', tipo: 'linea',
    color: '#1B3A8C', relleno: '#E3EAF8', oscuro: '#142C6E', estilo: 'raya-punto',
    dibujo: 'línea raya-punto; con la capa fija, relleno azul muy claro',
  },
  'subzona': {
    id: 'subzona', nombre: 'Subzona hidrográfica oficial (IDEAM)', tema: 'agua', tipo: 'linea',
    color: '#366F77', oscuro: '#24505A', estilo: 'trazos',
    dibujo: 'línea de trazos largos, en el teal de la marca',
  },
  'area-interes': {
    id: 'area-interes', nombre: 'Áreas de interés hídrico (Alcaldía)', tema: 'agua', tipo: 'linea',
    color: '#C2185B', relleno: '#F6D6E2', oscuro: '#8C0F41', estilo: 'raya-punto-h',
    dibujo: 'línea raya-punto con rayas tenues (geometría de referencia)',
  },
  'acueducto': {
    id: 'acueducto', nombre: 'Acueductos y captaciones', tema: 'agua', tipo: 'punto',
    color: '#7FB9E6', relleno: '#DCEBF8', oscuro: '#245CA0', estilo: 'circulo',
    dibujo: 'círculo amplio (1,2 km): ubicación generalizada, nunca un punto exacto',
  },
  'anillos': {
    id: 'anillos', nombre: 'Anillos de 1, 3 y 5 km', tema: 'agua', tipo: 'linea',
    color: '#6F7A83', oscuro: '#4A535B', estilo: 'circulo-punteado',
    dibujo: 'círculos punteados, como referencia de distancia',
  },
  'ubicacion': {
    id: 'ubicacion', nombre: 'Tu ubicación', tema: 'agua', tipo: 'punto',
    color: '#FFFDF8', oscuro: '#1F3A2A', estilo: 'punto-anel',
    dibujo: 'punto blanco con anillo oscuro',
  },
  'voc-proteccion': {
    id: 'voc-proteccion', nombre: 'Bosques y parques', tema: 'suelo', tipo: 'area',
    color: '#2F8F46', relleno: '#A5D89C', oscuro: '#1B5E2E', estilo: 'liso',
    dibujo: 'relleno verde claro liso',
  },
  'voc-recuperacion': {
    id: 'voc-recuperacion', nombre: 'Recuperación', tema: 'suelo', tipo: 'area',
    color: '#9DC044', relleno: '#D9E77E', oscuro: '#465E0C', estilo: 'rayas',
    dibujo: 'relleno lima claro con rayas diagonales',
  },
  'voc-agua': {
    id: 'voc-agua', nombre: 'Agua y humedales', tema: 'suelo', tipo: 'area',
    color: '#3AAED4', relleno: '#A8DFF2', oscuro: '#0F5C72', estilo: 'ondas',
    dibujo: 'relleno celeste claro con ondas',
  },
  'voc-resguardos': {
    id: 'voc-resguardos', nombre: 'Resguardos indígenas', tema: 'suelo', tipo: 'area',
    color: '#7E3F9D', relleno: '#D2B5E8', oscuro: '#5A2378', estilo: 'cuadricula',
    dibujo: 'relleno lila claro con cuadrícula',
  },
  'voc-agropecuaria': {
    id: 'voc-agropecuaria', nombre: 'Cultivos y ganadería', tema: 'suelo', tipo: 'area',
    color: '#F2C300', relleno: '#F9DC72', oscuro: '#76590A', estilo: 'surcos',
    dibujo: 'relleno amarillo claro con surcos',
  },
  'reserva': {
    id: 'reserva', nombre: 'Reserva Forestal Central (Ley 2ª de 1959)', tema: 'proteccion', tipo: 'linea',
    color: '#C62828', relleno: '#FBE3E0', oscuro: '#8E1B1B', estilo: 'trazos-raya',
    dibujo: 'línea gruesa de trazos con rayas tenues',
  },
  'vereda': {
    id: 'vereda', nombre: 'Vereda', tema: 'territorio', tipo: 'linea',
    color: '#6D4C41', oscuro: '#4A3129', estilo: 'puntos',
    dibujo: 'línea de puntos',
  },
  'titulo-vereda': {
    id: 'titulo-vereda', nombre: 'Veredas con título minero vigente', tema: 'territorio', tipo: 'area',
    color: '#7C2D12', relleno: '#EBD9D2', oscuro: '#7C2D12', estilo: 'punteado',
    dibujo: 'relleno óxido tenue con borde punteado',
  },
  'limite': {
    id: 'limite', nombre: 'Límite municipal de Popayán', tema: 'territorio', tipo: 'linea',
    color: '#37474F', oscuro: '#22303A', estilo: 'raya-punto-punto',
    dibujo: 'línea raya-punto-punto',
  },
  'ciudad': {
    id: 'ciudad', nombre: 'Casco urbano de Popayán', tema: 'territorio', tipo: 'area',
    color: '#6B7280', relleno: '#D3D5D3', oscuro: '#3F4650', estilo: 'liso-gris',
    opacidadRelleno: 0.06, halo: true,
    dibujo: 'perímetro gris oscuro con filete claro y un velo casi invisible: marca dónde está la ciudad sin taparla',
  },
  // POT de Popayán: la clasificación normativa del suelo (Acuerdo 006 de 2002).
  // Solo en /mapa, con carga diferida. Se agrupan por lo que deciden sobre el suelo.
  'pot-proteccion': {
    id: 'pot-proteccion', nombre: 'POT — Protección', tema: 'territorio', tipo: 'area',
    color: '#1E6B3A', relleno: '#C9EBD0', oscuro: '#14532D', estilo: 'cruces',
    dibujo: 'relleno verde claro con rejilla cruzada: conservación activa, recuperación, páramo, protección de los ríos y cuenca de Las Piedras',
  },
  'pot-productivo': {
    id: 'pot-productivo', nombre: 'POT — Suelo productivo', tema: 'territorio', tipo: 'area',
    color: '#8A6420', relleno: '#F1DDB5', oscuro: '#6B4A10', estilo: 'puntos',
    dibujo: 'relleno tierra claro con puntos: sistemas pecuario y agrícola, y sin uso',
  },
  'pot-mineros': {
    id: 'pot-mineros', nombre: 'POT — Áreas mineras', tema: 'territorio', tipo: 'area',
    color: '#C2551C', relleno: '#F9C9A3', oscuro: '#8F3A0C', estilo: 'ondas',
    dibujo: 'relleno naranja claro con ondas',
  },
  'pot-urbano': {
    id: 'pot-urbano', nombre: 'POT — Zona urbana y poblados', tema: 'territorio', tipo: 'area',
    color: '#55606B', relleno: '#E3E5E7', oscuro: '#3A444E', estilo: 'punteado',
    dibujo: 'relleno gris muy claro con borde punteado',
  },
  'pot-sitios': {
    id: 'pot-sitios', nombre: 'POT — Sitios de extracción declarados', tema: 'territorio', tipo: 'area',
    color: '#3949AB', relleno: '#B9C4F7', oscuro: '#25308F', estilo: 'rayas',
    dibujo: 'relleno azul pervinca con rayas diagonales',
  },
} satisfies Record<string, Capa>

export type IdCapa = keyof typeof CAPAS

export const CAPA_DE: Record<IdCapa, Capa> = CAPAS

/** La capa de una familia de vocación del suelo. */
export const CAPA_DE_FAMILIA = {
  proteccion: 'voc-proteccion',
  recuperacion: 'voc-recuperacion',
  agua: 'voc-agua',
  colectivos: 'voc-resguardos',
  agropecuaria: 'voc-agropecuaria',
} as const

export const TEMAS: { id: TemaCapa; nombre: string }[] = [
  { id: 'suelo', nombre: 'Suelo' },
  { id: 'agua', nombre: 'Agua' },
  { id: 'proteccion', nombre: 'Protección' },
  { id: 'territorio', nombre: 'Territorio' },
]

/** Cómo se traza cada estilo de línea: el mismo trazo en el mapa y en la leyenda. */
export const TRAZOS: Record<Trazo, { dash?: string; grosor: number; extremos?: 'round' }> = {
  solida: { grosor: 3.6 },
  'solida-gruesa': { grosor: 3.6 },
  'raya-punto': { dash: '12 5 2 5', grosor: 2.4 },
  trazos: { dash: '16 8', grosor: 2.8 },
  puntos: { dash: '0.1 6', grosor: 3, extremos: 'round' },
  'raya-punto-punto': { dash: '14 5 2 5 2 5', grosor: 2.4, extremos: 'round' },
  'trazos-raya': { dash: '12 7', grosor: 3 },
  'raya-punto-h': { dash: '10 5 2 5', grosor: 2.4 },
  circulo: { dash: '5 4', grosor: 2 },
  'circulo-punteado': { dash: '0.1 5', grosor: 1.8, extremos: 'round' },
  'punto-anel': { grosor: 3 },
}

/** Opciones de trazo para una línea de Leaflet, según el estilo de su capa. */
export function trazoDe(capa: Capa, extra = 0): Pick<Leaflet.PathOptions, 'dashArray' | 'weight' | 'lineCap' | 'lineJoin'> {
  // un área (cuya «estilo» es una trama) no tiene trazo propio: se le da uno fino
  const t = TRAZOS[capa.estilo as Trazo] ?? { grosor: 1.4 }
  return { dashArray: t.dash, weight: t.grosor + extra, lineCap: t.extremos, lineJoin: t.extremos }
}

/** Tramas de área: las define tramas.tsx dentro del mapa y simbolo-capa.tsx en las leyendas. */
export const TRAMAS_DE_AREA: readonly Trama[] = ['rayas', 'ondas', 'cuadricula', 'surcos', 'cruces', 'puntos']

export function tieneTrama(capa: Capa): boolean {
  return TRAMAS_DE_AREA.includes(capa.estilo as Trama)
}

/** Nombre corto de un tema, para los rótulos de la lista. */
export const NOMBRE_TEMA: Record<TemaCapa, string> = {
  solicitud: 'Lo que se solicita',
  agua: 'Agua',
  suelo: 'Suelo',
  proteccion: 'Protección',
  territorio: 'Territorio',
}
