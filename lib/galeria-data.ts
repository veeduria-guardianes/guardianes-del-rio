import { SITIO_DOMINIO } from './sitio'
/**
 * Catálogo de la Galería — fuente única de las piezas descargables.
 * Cada pieza cita su autor y su licencia CC BY-NC-ND.
 */

export type Pieza = {
  id: string
  categoria: 'lamina' | 'coleccionable' | 'sticker-wa' | 'sticker-imprimir'
  titulo: string
  descripcion: string
  formato: 'SVG' | 'PNG' | 'WebP' | 'PDF'
  archivo: string
  tamanoKB: number
  autor: string
  licencia: string
}

export const CATEGORIAS = [
  { id: 'lamina', titulo: 'Láminas informativas', icono: '📊', desc: 'Datos clave en una imagen lista para compartir por WhatsApp' },
  { id: 'coleccionable', titulo: 'Serie coleccionable', icono: '🦌', desc: 'Las especies y cultivos de las cuencas, con su ficha' },
  { id: 'sticker-wa', titulo: 'Stickers de WhatsApp', icono: '💬', desc: 'Packs de stickers estilo linograbado para WhatsApp' },
  { id: 'sticker-imprimir', titulo: 'Stickers para imprimir', icono: '🖨️', desc: 'PDFs A4 con círculos para cascos, PCs y vitrinas' },
] as const

export const piezas: Pieza[] = [
  // Láminas existentes
  {
    id: 'traslape-53',
    categoria: 'lamina',
    titulo: 'El 53% de traslape',
    descripcion: 'La solicitud LBJ-11441 se traslapa al 53% con áreas de interés hídrico de Popayán.',
    formato: 'SVG', archivo: '/laminas/traslape-53.svg', tamanoKB: 4,
    autor: 'Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'presion-minera',
    categoria: 'lamina',
    titulo: 'La presión minera',
    descripcion: '19 títulos, 17 solicitudes y 8 viabilizadas: la escala del riesgo.',
    formato: 'SVG', archivo: '/laminas/presion-minera.svg', tamanoKB: 4,
    autor: 'Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'santa-barbara',
    categoria: 'lamina',
    titulo: 'El caso de Santa Bárbara',
    descripcion: 'El corregimiento donde el agua de Popayán nace y piden minar.',
    formato: 'SVG', archivo: '/laminas/santa-barbara.svg', tamanoKB: 4,
    autor: 'Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  // Serie coleccionable (los 14 motivos con ficha)
  {
    id: 'col-venado', categoria: 'coleccionable', titulo: 'El venado',
    descripcion: 'Habita los bosques andinos de las cuencas. Su presencia indica ecosistemas sanos.',
    formato: 'PNG', archivo: '/identidad/motivos/venado-azul.png', tamanoKB: 91,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-zarigueya', categoria: 'coleccionable', titulo: 'La zarigüeya',
    descripcion: 'Marsupial nocturno que controla plagas en los cultivos de las veredas.',
    formato: 'PNG', archivo: '/identidad/motivos/zarigueya-azul.png', tamanoKB: 94,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-armadillo', categoria: 'coleccionable', titulo: 'El armadillo',
    descripcion: 'Excavador que airea los suelos de las partes altas de las cuencas.',
    formato: 'PNG', archivo: '/identidad/motivos/armadillo-azul.png', tamanoKB: 237,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-ave', categoria: 'coleccionable', titulo: 'El ave',
    descripcion: 'La biodiversidad que vive en los ríos que la veeduría defiende.',
    formato: 'PNG', archivo: '/identidad/motivos/ave-azul.png', tamanoKB: 34,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-cafe', categoria: 'coleccionable', titulo: 'El café',
    descripcion: 'Cultivo tradicional: la economía legal que compite con la minería.',
    formato: 'PNG', archivo: '/identidad/motivos/cafe-lima.png', tamanoKB: 135,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-arveja', categoria: 'coleccionable', titulo: 'La arveja',
    descripcion: 'Cultivo de altura: la seguridad alimentaria en riesgo.',
    formato: 'PNG', archivo: '/identidad/motivos/arveja-lima.png', tamanoKB: 97,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-maiz', categoria: 'coleccionable', titulo: 'La mata de maíz',
    descripcion: 'El maíz es base de la cultura payanesa: sembrar es defender.',
    formato: 'PNG', archivo: '/identidad/motivos/mata-maiz-lima.png', tamanoKB: 75,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-platano', categoria: 'coleccionable', titulo: 'El plátano',
    descripcion: 'Cultivo de las partes medias: donde el agua nace y la comida crece.',
    formato: 'PNG', archivo: '/identidad/motivos/platano-lima.png', tamanoKB: 167,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-flor', categoria: 'coleccionable', titulo: 'La flor',
    descripcion: 'La belleza del páramo que regula el agua de toda la cuenca.',
    formato: 'PNG', archivo: '/identidad/motivos/flor-lima.png', tamanoKB: 113,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-flores', categoria: 'coleccionable', titulo: 'Las flores',
    descripcion: 'La diversidad que polinizan los ecosistemas altoandinos.',
    formato: 'PNG', archivo: '/identidad/motivos/flores-lima.png', tamanoKB: 111,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-palma', categoria: 'coleccionable', titulo: 'La palma',
    descripcion: 'La vegetación ribereña que protege las orillas de los ríos.',
    formato: 'PNG', archivo: '/identidad/motivos/palma-lima.png', tamanoKB: 115,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-hortaliza', categoria: 'coleccionable', titulo: 'La hortaliza',
    descripcion: 'Los huertos caseros de las veredas: autonomía alimentaria.',
    formato: 'PNG', archivo: '/identidad/motivos/hortaliza-lima.png', tamanoKB: 125,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-gallina', categoria: 'coleccionable', titulo: 'La gallina',
    descripcion: 'La cría de animales menores: sustento de las familias.',
    formato: 'PNG', archivo: '/identidad/motivos/gallina-azul.png', tamanoKB: 55,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'col-campesino', categoria: 'coleccionable', titulo: 'El campesino',
    descripcion: 'Las manos que trabajan la tierra y cuidan el agua para todos.',
    formato: 'PNG', archivo: '/identidad/motivos/campesino-lima.png', tamanoKB: 137,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  // Álbum coleccionable
  {
    id: 'album', categoria: 'coleccionable', titulo: 'Portada del álbum de Guardianes',
    descripcion: 'Imagen de la portada del álbum con las 14 fichas de las especies y cultivos.',
    formato: 'PNG', archivo: '/galeria/album-guardianes.png', tamanoKB: 832,
    autor: 'Comunidad · Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  // QR para imprimir
  {
    id: 'qr-sticker', categoria: 'sticker-imprimir', titulo: 'QR para stickers impresos',
    descripcion: `Código QR con dirección estable (${SITIO_DOMINIO}?ref=sticker), listo para incluir en cualquier impresión. Buen contraste y con su margen blanco.`,
    formato: 'PNG', archivo: '/galeria/qr-sticker.png', tamanoKB: 3,
    autor: 'Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
  {
    id: 'qr-home', categoria: 'sticker-imprimir', titulo: 'QR general (portada)',
    descripcion: `QR de ${SITIO_DOMINIO} para pegar en cualquier pieza.`,
    formato: 'PNG', archivo: '/galeria/qr-home.png', tamanoKB: 2,
    autor: 'Veeduría Guardianes y Guardianas del Río', licencia: 'CC BY-NC-ND',
  },
]

export function buscar(consulta: string): Pieza[] {
  const q = consulta.toLowerCase().trim()
  if (!q) return piezas
  return piezas.filter(
    (p) =>
      p.titulo.toLowerCase().includes(q) ||
      p.descripcion.toLowerCase().includes(q) ||
      p.categoria.includes(q),
  )
}
