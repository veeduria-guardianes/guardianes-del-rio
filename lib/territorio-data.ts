/**
 * Fichas del territorio: ríos vigilados, reservas forestales, acueductos
 * comunitarios y el Acueducto de Popayán (AAPSA). Cada ficha tiene id,
 * datos, texto ciudadano y los DOCUMENTOS que respaldan las afirmaciones.
 * La ubicación de acueductos y bocatomas se GENERALIZA (círculos amplios):
 * por seguridad, nunca puntos exactos.
 */

export type DocumentoRespaldo = {
  titulo: string
  descripcion: string
  url?: string
}

export type FichaTerritorio = {
  id: string
  tipo: 'reserva' | 'acueducto' | 'rio' | 'area-hidrica'
  titulo: string
  ubicacion: string
  datoClave: string
  cuenca: string
  porQueImporta: string
  protege: string
  fuente: string
  /** Documentos oficiales que respaldan las afirmaciones de la ficha. */
  documentos?: DocumentoRespaldo[]
  /** Centro generalizado para la banderita en el mapa (círculo amplio). */
  center: [number, number]
}

export const fichasTerritorio: FichaTerritorio[] = [
  // ── Ríos vigilados ──
  {
    id: 'rio-cauca',
    tipo: 'rio',
    titulo: 'Río Cauca',
    ubicacion: 'Atraviesa el oriente del municipio; recibe al Molino, Las Piedras y el Pisojé',
    datoClave:
      'Sujeto de derechos desde 2019: la justicia ordenó protegerlo, conservarlo y restaurarlo',
    cuenca: 'Cauca',
    porQueImporta:
      'El Cauca es el segundo río más grande de Colombia y la columna vertebral del agua del suroccidente del país. En 2019, el Tribunal Superior de Medellín lo declaró —junto con su cuenca y todos sus afluentes— entidad sujeto de derechos a la protección, la conservación, el mantenimiento y la restauración. La ley ya no lo trata como un recurso de uso libre: es un sujeto cuya salud debe defenderse por mandato judicial. Los tres ríos que la veeduría vigila en Popayán —Las Piedras, Molino y Pisojé— desembocan en él: lo que les pase a ellos, le pasa al Cauca.',
    protege:
      'El agua del suroccidente colombiano y, en Popayán, la reserva hídrica que recibe de sus afluentes.',
    fuente:
      'Sentencia del Tribunal Superior de Medellín (2019) · geometría: OpenStreetMap',
    documentos: [
      {
        titulo: 'Sentencia que declara al río Cauca sujeto de derechos (PDF, 46 págs.)',
        descripcion:
          'Tribunal Superior del Distrito Judicial de Medellín, Sala Civil — radicado 050013103004201900071, caso Hidroituango (2019). Declara al río Cauca, su cuenca y afluentes como entidad sujeto de derechos.',
        url: 'https://tribunalmedellin.com/images/decisiones/civil/050013103004201900071.pdf',
      },
      {
        titulo: 'Registro de la sentencia en la ANLA (Autoridad Nacional de Licencias Ambientales)',
        descripcion:
          'Ficha de jurisprudencia ambiental con el resumen oficial del fallo.',
        url: 'https://www.anla.gov.co/wanla/eureka/jurisprudencia/sentencias/sentencia-t-038-de-2019-del-tribunal-superior-de-medellin-rio-cauca-su-cuenca-y-afluentes-como-entidad-sujeto-de-derechos-las-generaciones-futuras-son-sujetos-de-derecho-de-especial-proteccion-proyecto-hidroituango',
      },
      {
        titulo: 'Plan de acción para proteger el río Cauca — MinAmbiente',
        descripcion:
          'Cómo avanzan el gobierno y las comunidades en la implementación del fallo.',
        url: 'https://www.minambiente.gov.co/gobierno-y-comunidades-avanzan-en-plan-de-accion-para-proteger-el-rio-cauca-como-sujeto-de-derechos',
      },
    ],
    center: [2.4445, -76.56],
  },
  {
    id: 'rio-pisoje',
    tipo: 'rio',
    titulo: 'Río Pisojé',
    ubicacion: 'Subcuenca del oriente, corregimientos de Santa Bárbara y El Sendero',
    datoClave: '5 expedientes mineros sobre su subcuenca — la mayor presión del municipio',
    cuenca: 'Pisojé (afluente del Cauca)',
    porQueImporta:
      'El Pisojé es la fuente alterna del sistema Tablazo —el que abastece a Popayán— cuando baja el caudal en época seca. Sobre su subcuenca hay 5 expedientes mineros, incluida la solicitud de 9.277 ha para bauxita (JIT-10451), la más grande del municipio. Si su agua se degrada, la ciudad pierde su plan B y las familias de Santa Bárbara y El Sendero pierden su fuente directa.',
    protege:
      'El agua de consumo de las veredas de su cuenca y la reserva alterna de la ciudad.',
    fuente: 'ANM — catastro de solicitudes (9-nov-2026) · geometría: OpenStreetMap',
    center: [2.45, -76.53],
  },
  {
    id: 'rio-las-piedras',
    tipo: 'rio',
    titulo: 'Río Las Piedras',
    ubicacion: 'Subcuenca del oriente, corregimiento de Las Piedras',
    datoClave: '2 expedientes mineros (LDL-08441 y PJV-12071) sobre su subcuenca',
    cuenca: 'Las Piedras (afluente del Cauca)',
    porQueImporta:
      'Su subcuenca está catalogada como área de especial interés hídrico y zona de recarga del acueducto. Sobre ella caen las solicitudes LDL-08441 y PJV-12071. Es fuente directa del acueducto veredal de Las Piedras (~260 familias) y una de las fuentes del sistema de la ciudad.',
    protege:
      'El agua de consumo de las familias del corregimiento y las zonas de recarga hídrica.',
    fuente: 'ANM — catastro de solicitudes (9-nov-2026) · geometría: OpenStreetMap',
    center: [2.442, -76.492],
  },
  {
    id: 'rio-molino',
    tipo: 'rio',
    titulo: 'Río Molino (Molino-Pubús)',
    ubicacion: 'Subcuenca que baja hacia la ciudad por el oriente',
    datoClave: 'Aporta ~13% del agua del sistema Tablazo que abastece a Popayán',
    cuenca: 'Molino-Pubús (afluente del Cauca)',
    porQueImporta:
      'La subcuenca Molino-Pubús abastece directamente a la ciudad: es una de las fuentes vivas del sistema Tablazo. Por eso las solicitudes mineras radicadas sobre esta cuenca se vigilan con especial cuidado: una afectación aquí no queda en el campo, llega a la llave de los payanenses.',
    protege:
      'Una porción directa del agua potable de la ciudad de Popayán.',
    fuente: 'AAPSA — composición del sistema de abastecimiento · geometría: OpenStreetMap',
    center: [2.455, -76.585],
  },
  // ── Áreas de interés hídrico ──
  {
    id: 'subcuenca-pisoje',
    tipo: 'area-hidrica',
    titulo: 'Subcuenca del río Pisojé — área de interés hídrico',
    ubicacion: 'Oriente de Popayán, entre Santa Bárbara y El Sendero',
    datoClave: '1.885 ha reconocidas como interés hídrico · fuente alterna del acueducto',
    cuenca: 'Pisojé',
    porQueImporta:
      'La Alcaldía de Popayán y el Acueducto (AAPSA) reconocen esta subcuenca como área de interés para el recurso hídrico: es la fuente alterna del sistema Tablazo cuando baja el caudal en época seca. La solicitud viabilizada LBJ-11441 se traslapa al 53% con esta área: si el proyecto avanza, toca la reserva de agua de la ciudad.',
    protege:
      'La zona de recarga que garantiza el agua de la ciudad en temporada seca.',
    fuente: 'Acta 001/2025 — reconocimiento de Alcaldía y AAPSA',
    documentos: [
      {
        titulo: 'Acta 001/2025 de la veeduría',
        descripcion:
          'Documento que soporta el reconocimiento de estas áreas por la Alcaldía de Popayán y el Acueducto, y el cálculo del 53% de traslape de LBJ-11441. Disponible para consulta con la veeduría.',
      },
      {
        titulo: 'Concepto jurídico de la veeduría (PDF)',
        descripcion:
          'Por qué una solicitud minera que se traslapa con un área de interés hídrico viola el principio de precaución y la función ecológica de la propiedad.',
        url: '/documentos/concepto-juridico.pdf',
      },
    ],
    center: [2.456, -76.557],
  },
  {
    id: 'recarga-las-piedras',
    tipo: 'area-hidrica',
    titulo: 'Zona de recarga hídrica — subcuenca de Las Piedras',
    ubicacion: 'Corregimiento de Las Piedras, oriente de Popayán',
    datoClave: 'Zona de recarga del acueducto · catálogo de especial interés hídrico',
    cuenca: 'Las Piedras',
    porQueImporta:
      'Esta zona recarga las fuentes que alimentan tanto el acueducto veredal de Las Piedras (~260 familias) como parte del sistema de la ciudad. Está catalogada como área de especial interés hídrico; las solicitudes LDL-08441 y PJV-12071 caen sobre la misma subcuenca.',
    protege:
      'La capacidad del suelo de captar y guardar el agua que beben las comunidades.',
    fuente: 'Acta 001/2025 — catálogo de áreas de especial interés hídrico',
    documentos: [
      {
        titulo: 'Acta 001/2025 de la veeduría',
        descripcion:
          'Catálogo de la subcuenca como área de especial interés hídrico y zona de recarga del acueducto. Disponible para consulta con la veeduría.',
      },
      {
        titulo: 'Manifiesto por el agua de Popayán (PDF)',
        descripcion:
          'El pronunciamiento comunitario que exige protección efectiva de las zonas de recarga.',
        url: '/documentos/manifiesto-por-el-agua.pdf',
      },
    ],
    center: [2.442, -76.482],
  },
  // ── Reserva forestal ──
  {
    id: 'reserva-forestal-central',
    tipo: 'reserva',
    titulo: 'Reserva Forestal Central (Ley 2ª de 1959)',
    ubicacion: 'Llega al suelo rural de Popayán, por el oriente del municipio',
    datoClave: 'Determinante ambiental (Res. 1922 de 2013) · 1.496.512 ha en diez departamentos',
    cuenca: 'Cauca, Pisojé y Las Piedras',
    // ⚠ Corregido el 25-nov-2026: aquí se decía «34.210 ha en Popayán». Ese
    // número es el área de tres polígonos completos de la capa del IGAC que
    // se extienden por el oriente del Cauca; dentro de Popayán caen unas
    // 2.200 ha (cálculo de la veeduría). Lo que dice la Resolución 1922 es
    // que Popayán es uno de los municipios con suelo rural en las zonas A y B.
    porQueImporta:
      'La Reserva Forestal Central —creada por la Ley 2ª de 1959— se extiende por cerca de millón y medio de hectáreas en diez departamentos, con unos 399.232 hectáreas en el Cauca. La Resolución 1922 de 2013 nombra a Popayán entre los municipios caucanos con suelo rural dentro de sus zonas de preservación (A) y restauración (B), y declara la reserva determinante ambiental: los planes de ordenamiento territorial no pueden desconocerla ni modificarla. Dentro de ella, cualquier actividad que implique cambiar el uso del suelo exige una sustracción previa tramitada ante el Ministerio de Ambiente.',
    protege:
      'Bosques altoandinos, zonas de recarga y el corredor biológico del oriente del municipio.',
    fuente: 'Ministerio de Ambiente — Resolución 1922 de 2013 · geometría: IGAC (reservasforestalesley2da)',
    documentos: [
      {
        titulo: 'Resolución 1922 de 2013 (MinAmbiente)',
        descripcion:
          'Acto con el que el Ministerio de Ambiente zonificó y ordenó la Reserva Forestal Central: extensión, departamentos y municipios que abarca, tipos de zona (A, B y C) y su carácter de determinante ambiental (artículo 7).',
      },
    ],
    center: [2.455, -76.51],
  },
  // ── Acueducto de Popayán (AAPSA) ──
  {
    id: 'acueducto-popayan',
    tipo: 'acueducto',
    titulo: 'Acueducto de Popayán (AAPSA)',
    ubicacion: 'Sistema Tablazo y captaciones del área urbana',
    datoClave: 'Abastece a la ciudad · Palacé ~27% · Molino ~13%',
    cuenca: 'Pisojé, Molino, Palacé, Las Piedras y Cauca (alterna)',
    porQueImporta:
      'El Acueducto y Alcantarillado de Popayán (AAPSA) abastece a toda la ciudad. Sus fuentes —Palacé, Molino, Las Piedras y el Cauca como alterna— son las mismas cuencas donde hoy hay títulos y solicitudes mineras. Una afectación en cualquiera de ellas toca la llave de todos.',
    protege:
      'El agua potable de Popayán y la salud pública de su área urbana y rural.',
    fuente: 'AAPSA — Acueducto y Alcantarillado de Popayán S.A. E.S.P.',
    documentos: [
      {
        titulo: 'Concepto jurídico de la veeduría (PDF)',
        descripcion:
          'Los tres ejes jurídicos de la veeduría: ordenamiento territorial, sujeto de derechos y principio de precaución — por qué las solicitudes mineras son incompatibles con las fuentes del sistema.',
        url: '/documentos/concepto-juridico.pdf',
      },
    ],
    center: [2.446, -76.6],
  },
  // ── Acueductos comunitarios ──
  {
    id: 'acueducto-santa-barbara',
    tipo: 'acueducto',
    titulo: 'Acueducto veredal de Santa Bárbara',
    ubicacion: 'Corregimiento de Santa Bárbara (zona generalizada)',
    datoClave: '~310 familias · subcuenca del Pisojé',
    cuenca: 'Pisojé',
    porQueImporta:
      'El corregimiento de Santa Bárbara concentra la mayor presión minera del municipio: allí radican TLS-08101, 503648, 511692 y limita con LBJ-11441. Su acueducto veredal depende de quebradas de la misma subcuenca.',
    protege:
      'El agua de consumo directo de las familias del corregimiento.',
    fuente: 'Datos de referencia de la veeduría · ubicación generalizada',
    documentos: [
      {
        titulo: 'Acta 001/2025 de la veeduría',
        descripcion:
          'Inventario de títulos y solicitudes mineras del municipio con su ubicación por corregimiento. Documento de trabajo de la veeduría, disponible para consulta.',
      },
      {
        titulo: 'Manifiesto por el agua de Popayán (PDF)',
        descripcion:
          'El pronunciamiento de las comunidades: «El agua que bebemos nace en las subcuencas… sobre esas mismas cuencas hay hoy solicitudes mineras ya viabilizadas».',
        url: '/documentos/manifiesto-por-el-agua.pdf',
      },
    ],
    center: [2.455, -76.551],
  },
  {
    id: 'acueducto-las-piedras',
    tipo: 'acueducto',
    titulo: 'Acueducto veredal de Las Piedras',
    ubicacion: 'Corregimiento de Las Piedras (zona generalizada)',
    datoClave: '~260 familias · subcuenca del río Las Piedras',
    cuenca: 'Las Piedras',
    porQueImporta:
      'La subcuenca del río Las Piedras está catalogada como área de especial interés hídrico y zona de recarga del acueducto. Las solicitudes LDL-08441 y PJV-12071 caen sobre ella.',
    protege:
      'El agua de consumo y los cultivos de las familias del corregimiento.',
    fuente: 'Datos de referencia de la veeduría · ubicación generalizada',
    documentos: [
      {
        titulo: 'Acta 001/2025 de la veeduría',
        descripcion:
          'Catálogo de la subcuenca de Las Piedras como área de especial interés hídrico y zona de recarga. Disponible para consulta con la veeduría.',
      },
      {
        titulo: 'Concepto jurídico de la veeduría (PDF)',
        descripcion:
          'Por qué una solicitud minera sobre un área de interés hídrico es incompatible con la función ecológica de la propiedad y el principio de precaución.',
        url: '/documentos/concepto-juridico.pdf',
      },
    ],
    center: [2.442, -76.492],
  },
  {
    id: 'acueducto-el-sendero',
    tipo: 'acueducto',
    titulo: 'Acueducto veredal de El Sendero',
    ubicacion: 'Vereda El Sendero (zona generalizada)',
    datoClave: '~180 familias · junto a la Hacienda Santa Bárbara',
    cuenca: 'Pisojé',
    porQueImporta:
      'La vereda El Sendero limita con la Hacienda Santa Bárbara, donde la solicitud LBJ-11441 se traslapa al 53% con áreas de interés hídrico. El acueducto veredal es el primer afectado si se degradan esas zonas.',
    protege:
      'El agua de consumo directo de las familias de la vereda.',
    fuente: 'Datos de referencia de la veeduría · ubicación generalizada',
    documentos: [
      {
        titulo: 'Acta 001/2025 de la veeduría',
        descripcion:
          'Fuente del dato de traslape: la solicitud LBJ-11441 se superpone al 53% con áreas de interés hídrico reconocidas por la Alcaldía y el Acueducto. Disponible para consulta.',
      },
    ],
    center: [2.449, -76.546],
  },
  {
    id: 'acueducto-la-rejoya',
    tipo: 'acueducto',
    titulo: 'Acueducto veredal La Rejoya',
    ubicacion: 'Vereda La Rejoya (zona generalizada)',
    datoClave: '~420 familias · parte alta del oriente',
    cuenca: 'Cauca y quebradas afluentes',
    porQueImporta:
      'Es el acueducto veredal con más familias del inventario de la veeduría. Sus fuentes nacen en la parte alta del oriente, donde el casco urbano de Popayán se encuentra con el campo.',
    protege:
      'El agua de consumo directo de 420 familias de la vereda.',
    fuente: 'Datos de referencia de la veeduría · ubicación generalizada',
    documentos: [
      {
        titulo: 'Manifiesto por el agua de Popayán (PDF)',
        descripcion:
          'El pronunciamiento comunitario que nombra las cuencas y exige protección efectiva del agua de las veredas.',
        url: '/documentos/manifiesto-por-el-agua.pdf',
      },
    ],
    center: [2.5, -76.57],
  },
]

export function fichaPorId(id: string): FichaTerritorio | null {
  return fichasTerritorio.find((f) => f.id === id) ?? null
}
