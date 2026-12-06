/**
 * LA NOTICIA DE LA AUDIENCIA AMBIENTAL POPULAR (Popayán, 27 de noviembre de 2026)
 *
 * La cuenta la propia veeduría (decisión del 5-dic-2026): primera persona plural
 * —«convocamos», «publicamos»— y registro formal, sin jerga. La veeduría jamás se
 * nombra a sí misma en tercera persona («la veeduría firmó» → «firmamos»). Se escribió para
 * que cualquier persona la entienda: primero qué pasó; cada sigla con su nombre
 * completo la primera vez (Plan de Ordenamiento Territorial (POT), CRC, ANM) y
 * cada compromiso en palabras sencillas. El texto exacto del acta NO se reescribe:
 * sale del acta misma (acta-audiencia-ambiental-popular.json), palabra por palabra,
 * y se publica en el PDF (regla editorial 10). La página no lo repite (orden del
 * usuario del 5-dic-2026: «El acta, palabra por palabra: elimina»).
 *
 * Qué pasó se dice una sola vez, en el resumen (orden del usuario: no repetirlo).
 * Lo que se dijo en la audiencia (consigna, ideas de fondo) es relato propio de
 * la veeduría, que convocó la audiencia; el acta no lo contiene. No se atribuye
 * a medios ni a terceros. Nunca nombres de miembros de la veeduría.
 *
 * El acta no dice cuántas personas asistieron, así que la noticia tampoco.
 * En la parte alta de Popayán no nacen los ríos: allí se recolecta el agua para la
 * ciudad y los acueductos comunitarios (corrección del usuario, 5-dic-2026).
 */
import acta from './acta-audiencia-ambiental-popular.json'

export const ACTA = acta

/** La copia que se publica, hecha con herramientas/web/acta_publicable.js:
 *  las páginas del original con las firmas y los nombres manuscritos reservados,
 *  y la transcripción completa al final. */
export const ACTA_PDF = {
  href: '/documentos/acta-audiencia-ambiental-popular-2026-11-27.pdf',
  tamano: '1,6 MB',
  paginas: 5,
  miniatura: { src: '/noticias/acta-audiencia-ambiental-popular.jpg', ancho: 640, alto: 534 },
}

/** Cuántos puntos trae el acta para cada autoridad: se cuentan, no se escriben a mano. */
export const COMPROMISOS_POR_AUTORIDAD = acta.apartados.map((a) => ({
  id: a.id,
  destinatario: a.destinatarioImpreso,
  cuantos: a.puntos.length,
}))

export const TOTAL_COMPROMISOS = COMPROMISOS_POR_AUTORIDAD.reduce((suma, a) => suma + a.cuantos, 0)

/** El titular: se cuenta lo que pasó y se deja el remate para el final. */
export const TITULO = `La audiencia que convocamos por el agua de Popayán dejó ${TOTAL_COMPROMISOS} compromisos por escrito y un «no a la minería»`

export const RESUMEN = `El 27 de noviembre de 2026 celebramos en Popayán la Audiencia Ambiental Popular por el agua. Comunidades y organizaciones presentaron sus exigencias para proteger los ríos que abastecen la ciudad. Fueron destinatarias cinco instituciones: la Alcaldía Municipal, la Corporación Autónoma Regional del Cauca (CRC), el Concejo Municipal, el Ministerio Público y el Acueducto y Alcantarillado de Popayán. Al cierre, firmamos con las instituciones presentes un acta con ${TOTAL_COMPROMISOS} compromisos y un mensaje inequívoco: «No a la minería». En esta nota presentamos el relato de la jornada y publicamos el acta completa.`

/** Las cuatro claves que van en la tarjeta de la portada. */
export const CLAVES_DE_PORTADA = [
  `${TOTAL_COMPROMISOS} compromisos por escrito`,
  'Las comunidades presentaron sus exigencias',
  '«No a la minería»',
  'El acta completa, aquí',
]

export const CONSIGNA = {
  texto: '¡Defender el agua es defender la vida y el territorio!',
  quien: 'Una de las consignas de la audiencia',
}

/** Las ideas de fondo que se escucharon, además de los puntos del acta. */
export const LO_QUE_SE_DIJO = [
  {
    titulo: 'El agua de la ciudad, el punto de partida',
    texto: 'Se presentó el panorama del agua de Popayán frente a las intervenciones mineras.',
  },
  {
    titulo: 'El agua al centro',
    texto: 'Las organizaciones pidieron que el Plan de Ordenamiento Territorial (POT) de Popayán —el instrumento que decide cómo se usa el suelo— gire en torno al agua.',
  },
  {
    titulo: 'Que se cumplan las reglas ambientales',
    texto: 'Exigieron que se respeten los «determinantes ambientales»: las reglas que establecen qué se puede hacer y qué no en cada territorio.',
  },
  {
    titulo: 'El derecho a un ambiente sano',
    texto: 'Pidieron que el derecho de todas las personas a un ambiente sano quede garantizado para las comunidades.',
  },
  {
    titulo: 'Un POT con sentido social',
    texto: 'Reclamaron un Plan de Ordenamiento Territorial que anteponga las necesidades de la población y que no entregue las zonas donde crece la ciudad a intereses particulares.',
  },
  {
    titulo: 'Una alerta sobre la minería',
    texto: 'Advirtieron sobre las consecuencias que traerían los proyectos mineros si se aprueban en los municipios, y pidieron a las instituciones cumplir su deber de proteger los ríos.',
  },
]

/** Los mismos puntos del acta, en el mismo orden, dichos en corto. */
export const EN_PALABRAS_SIMPLES: { id: string; para: string; quienEs?: string; puntos: string[] }[] = [
  {
    id: 'alcaldia',
    para: 'A la Alcaldía Municipal',
    puntos: [
      'Garantizar que las comunidades participen de manera real en las decisiones que puedan afectar su territorio, en especial en los corregimientos de la parte alta de Popayán, donde se recolecta el agua para la ciudad y para los acueductos comunitarios.',
      'Adquirir cuanto antes los predios que protegen el agua: páramos, bosques y nacimientos.',
      'Solicitar la declaración de una Reserva de Recursos Naturales de carácter temporal.',
      'Establecer incentivos para las comunidades que conservan el ambiente.',
      'Abrir una ruta de participación con nosotros para que conozcamos los avances de la actualización del Plan de Ordenamiento Territorial (POT) —el instrumento que decide qué se puede hacer en cada suelo del municipio— y para dar a conocer las iniciativas de protección de las organizaciones.',
      'Cumplir la Directiva 004 de 2020 de la Procuraduría, que protege el suelo rural.',
    ],
  },
  {
    id: 'crc',
    para: 'A la CRC',
    quienEs: 'La Corporación Autónoma Regional del Cauca es la autoridad ambiental del departamento.',
    puntos: [
      'Actualizar los planes de ordenación y manejo de las cuencas —el territorio cuya agua drena hacia un mismo río—, con estudios propios y con el caudal ecológico: el agua mínima que un río necesita.',
      'Declarar las cuencas del Pisojé, el Molino, Las Piedras y el Cauca como áreas de importancia estratégica ambiental e incorporarlas al Plan de Ordenamiento Territorial (POT).',
      'Cumplir la Directiva 004 de 2020 de la Procuraduría, que protege el suelo rural.',
      'Verificar y hacer seguimiento permanente a las licencias ambientales y a los títulos mineros ya otorgados en Popayán.',
    ],
  },
  {
    id: 'concejo',
    para: 'Al Concejo Municipal',
    quienEs: 'Es la corporación pública de elección popular que aprueba los acuerdos del municipio y ejerce control político sobre la Alcaldía.',
    puntos: [
      'Convocar mesas técnicas para dar a conocer nuestras denuncias y exigencias y las de las comunidades.',
      'Convocar una sesión del Concejo Municipal en pleno para presentar los compromisos de la audiencia.',
      'Hacer seguimiento permanente a esos compromisos.',
    ],
  },
  {
    id: 'ministerio-publico',
    para: 'Al Ministerio Público',
    quienEs: 'Lo conforman la Procuraduría General de la Nación, la Personería Municipal y la Defensoría del Pueblo.',
    puntos: [
      'Acompañar y hacer seguimiento a los compromisos suscritos por las instituciones.',
      'Actuar, dentro de sus competencias, frente a entidades como la Agencia Nacional de Minería (ANM), que tramita las solicitudes y los títulos mineros.',
    ],
  },
  {
    id: 'acueducto',
    para: 'Al Acueducto y Alcantarillado',
    quienEs: 'Es la entidad encargada del acueducto y el alcantarillado de la ciudad.',
    puntos: [
      'Garantizar inversión social y ambiental en las zonas de protección, reconociendo el esfuerzo de las comunidades.',
      'Analizar y monitorear la calidad del agua de todos los acueductos y redes de distribución del municipio.',
    ],
  },
]

export const TEXTO = {
  sencillo: `El acta reúne ${TOTAL_COMPROMISOS} compromisos: peticiones concretas dirigidas a cinco instituciones.`,
  compromisoComun:
    'Al cierre de la audiencia suscribimos, junto con las instituciones presentes, un compromiso común. El acta lo registra así:',
  firmas: [
    'El acta cierra con el bloque de firmas. En la copia que publicamos, las firmas y los nombres manuscritos se reservan para proteger la identidad de las personas.',
'En la acta original, no firmó la Gobernación del Cauca.',
  ],
  documento: 'Cinco páginas en PDF: las tres del documento original, con las firmas reservadas, y la transcripción completa del texto al final.',
  corte: 'acta de la Audiencia Ambiental Popular, 27 de noviembre de 2026',
  calculo: 'Nuestro recuento del acta, diciembre de 2026',
  cierreCorte: 'El número de compromisos es un recuento exacto de los puntos del acta.',
}

/** Lo que el propio acta dispone para después de la audiencia. */
export const QUE_SIGUE = [
  {
    titulo: 'Una sesión del Concejo en pleno',
    texto: 'El acta solicita una sesión del Concejo Municipal en pleno para presentar los compromisos. Una nota manuscrita al pie de la última página precisa que los concejales asistentes serán quienes los impulsen en el siguiente Concejo, dado que la corporación en pleno no participó.',
  },
  {
    titulo: 'La instalación de las mesas técnicas',
    texto: 'Es el compromiso común que suscribimos con las instituciones: mesas amplias de trabajo en torno al territorio, la Política Pública del Campesinado para el municipio de Popayán y el derecho al agua.',
  },
  {
    titulo: 'Observación permanente',
    // El acta dice «observancia permanente»; como la palabra se adapta, esa parte va sin comillas: no es cita literal.
    texto: 'El acta solicita al Concejo Municipal observación permanente y al Ministerio Público «acompañamiento y seguimiento».',
  },
]

export type Foto = {
  id: string
  src: string
  ancho: number
  alto: number
  horizontal?: boolean
  alt: string
  pie: string
}

const CARPETA = '/noticias/audiencia-2026-11-27'

/** La transmisión en vivo, publicada en la página de la veeduría en Facebook.
 *  No se incrusta el reproductor (cargaría los rastreadores de Facebook): la
 *  portada vive en la web y el enlace abre el video en Facebook. */
export const VIDEO = {
  enlace: 'https://www.facebook.com/61594695573204/videos/1651040086761846/',
  duracion: '43:09',
  minutos: 43,
  portada: { src: `${CARPETA}/video-portada.webp`, ancho: 1280, alto: 720 },
  sello: 'Transmisión en vivo',
  texto: 'Transmitimos la audiencia en vivo desde nuestra página en Facebook. La grabación completa dura 43 minutos y se abre en Facebook al pulsar la imagen.',
  aria: 'Ver la transmisión completa de la audiencia (43 minutos; se abre en Facebook)',
}

/** La publicación con las fotos del día, en la página de la veeduría en Facebook. */
export const FOTOS_EN_FACEBOOK = 'https://www.facebook.com/61594695573204/posts/122123841399489852/'

/** Las fotos que se publican en la web: solo las que no muestran rostros reconocibles. */
export const FOTOS: Foto[] = [
  {
    id: 'altar',
    src: `${CARPETA}/altar.webp`,
    ancho: 1170,
    alto: 1702,
    alt: 'Plantas, flores, una vela encendida y una flauta sobre una manta azul, con tres de nuestras banderas al fondo',
    pie: 'Al frente del salón: flores, plantas, una vela encendida y una flauta sobre una manta azul, con nuestras banderas al fondo.',
  },
]

export const CONTEXTO = [
  {
    href: '/acta-coordinacion',
    titulo: 'El acta anterior',
    texto: 'Lo que la ANM y la Alcaldía de Popayán acordaron el 25 de marzo de 2025.',
  },
  {
    href: '/exigimos',
    titulo: 'Nuestras exigencias',
    texto: 'Cada una, con el dato y la norma que la respaldan.',
  },
  {
    href: '/datos',
    titulo: 'El agua en cifras',
    texto: 'Lo que se pretende minar en Popayán y en qué medida coincide con suelo protegido.',
  },
  {
    href: '/quienes-somos',
    titulo: 'Quiénes somos',
    texto: 'Qué hacemos, cómo trabajamos y qué podemos y no podemos hacer.',
  },
]
