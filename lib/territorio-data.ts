/**
 * Fichas del territorio: reservas forestales, acueductos comunitarios y el
 * Acueducto de Popayán (AAPSA). Cada ficha tiene id, datos y texto ciudadano.
 * La ubicación de acueductos y bocatomas se GENERALIZA (círculos amplios):
 * por seguridad, nunca puntos exactos.
 */

export type FichaTerritorio = {
  id: string
  tipo: 'reserva' | 'acueducto'
  titulo: string
  ubicacion: string
  datoClave: string
  cuenca: string
  porQueImporta: string
  protege: string
  fuente: string
  /** Centro generalizado para la banderita en el mapa (círculo amplio). */
  center: [number, number]
}

export const fichasTerritorio: FichaTerritorio[] = [
  // ── Reserva forestal ──
  {
    id: 'reserva-forestal-central',
    tipo: 'reserva',
    titulo: 'Reserva Forestal Central (Ley 2ª de 1959)',
    ubicacion: 'Oriente y sur del municipio de Popayán',
    datoClave: 'Zonificación «B» · Resolución 1922 de 2013',
    cuenca: 'Cauca, Pisojé y Las Piedras',
    porQueImporta:
      'La Reserva Forestal Central Protectora (Ley 2ª de 1959) protege los bosques que regulan el agua en las partes altas y medias del municipio. Sus 134 polígonos dentro de Popayán son suelo de protección forestal: la minería no puede instalarse sin agotar antes una evaluación ambiental a fondo.',
    protege:
      'Bosques altoandinos, zonas de recarga y el corredor biológico del oriente payanés.',
    fuente: 'IGAC — ambiente/reservasforestalesley2da (Resolución 1922 de 2013)',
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
    center: [2.5, -76.57],
  },
]

export function fichaPorId(id: string): FichaTerritorio | null {
  return fichasTerritorio.find((f) => f.id === id) ?? null
}
