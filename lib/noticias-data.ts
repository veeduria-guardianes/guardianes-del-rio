import type { Metadata } from 'next'

import type { MetadataRoute } from 'next'

const NOTICIAS = [
  {
    slug: 'anm-alcaldia-cruzan-informacion',
    fecha: '2025-03-25',
    titulo: 'ANM y Alcaldía cruzaron en Popayán la información minera con los usos del suelo',
    resumen:
      'En la Audiencia Pública Minera del 25 de marzo de 2025, la ANM presentó el inventario completo de títulos y solicitudes y lo cruzó con las certificaciones de Planeación sobre resguardo indígena y protección del acueducto.',
    categoria: 'Audiencia pública',
  },
  {
    slug: 'conformacion-veeduria',
    fecha: '2025-02-01',
    titulo:
      'Constitución de la Veeduría Ambiental Guardianes y Guardianas de los Ríos',
    resumen:
      'Las comunidades del oriente de Popayán conformaron la veeduría bajo la Ley 850 de 2003 para vigilar las solicitudes mineras sobre las cuencas que abastecen a la ciudad.',
    categoria: 'Veeduría',
  },
  {
    slug: 'comunidades-oriente-pronuncian',
    fecha: '2025-04-15',
    titulo:
      'Comunidades del oriente de Popayán se pronuncian por los ríos Pisojé y Las Piedras',
    resumen:
      'Las veredas de Santa Bárbara, Las Piedras y El Sendero rechazan la minería sobre sus fuentes hídricas y exigen la aplicación del principio de precaución.',
    categoria: 'Comunidad',
  },
]

export const noticiasFeed = NOTICIAS

export const noticiasMetadata: Record<string, Metadata> = Object.fromEntries(
  NOTICIAS.map((n) => [
    n.slug,
    {
      title: `${n.titulo} · Guardianes y Guardianas del Río`,
      description: n.resumen,
      openGraph: {
        title: n.titulo,
        description: n.resumen,
        images: [{ url: '/og-image.png', width: 1200, height: 630 }],
        type: 'article',
        publishedTime: n.fecha,
      },
    },
  ]),
)
