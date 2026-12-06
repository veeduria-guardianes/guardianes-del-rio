import type { Metadata } from 'next'

import type { MetadataRoute } from 'next'
import { ACTA, CLAVES_DE_PORTADA, RESUMEN, TITULO } from './noticias/audiencia-ambiental-popular'

export type Noticia = {
  slug: string
  /** La fecha del hecho que se cuenta. Si no está verificada, no se pone y no se muestra. */
  fecha?: string
  /** El día en que la noticia se publicó, si es distinto de la fecha del hecho. */
  publicada?: string
  categoria: string
  titulo: string
  /** Las que tienen página propia, sí o sí; un boletín de la portada no lo necesita. */
  resumen?: string
  /** A dónde lleva la tarjeta de la portada; si falta, a la propia noticia. */
  enlace?: string
  enlaceTexto?: string
  /** Miniatura y claves para la tarjeta destacada de la portada. */
  imagen?: { src: string; ancho: number; alto: number; alt: string }
  claves?: string[]
  /** La noticia que tiene cuerpo propio, más allá del resumen. */
  cuerpo?: 'audiencia-ambiental-popular'
  /** Tarjeta de la portada que no lleva a ninguna página ni tiene fecha (un boletín). */
  soloTarjeta?: true
  /** El pie de una tarjeta sin enlace. */
  etiqueta?: string
}

/** De la más reciente a la más antigua. */
const NOTICIAS: Noticia[] = [
  {
    slug: ACTA.slug,
    fecha: ACTA.fecha,
    publicada: ACTA.publicada,
    categoria: 'Audiencia ambiental',
    titulo: TITULO,
    resumen: RESUMEN,
    // La tarjeta de la portada lleva una foto del día (sin rostros); la primera
    // página del acta sigue saliendo dentro de la noticia, junto al PDF.
    imagen: {
      src: '/noticias/audiencia-2026-11-27/tarjeta-portada.webp',
      ancho: 960,
      alto: 801,
      alt: 'Flores, plantas, una vela encendida y una flauta sobre una manta azul, al frente del salón de la audiencia',
    },
    claves: CLAVES_DE_PORTADA,
    cuerpo: 'audiencia-ambiental-popular',
  },
  {
    slug: 'anm-alcaldia-cruzan-informacion',
    fecha: '2025-03-25',
    titulo: 'ANM y Alcaldía cruzaron en Popayán la información minera con los usos del suelo',
    resumen:
      'En la Audiencia Pública Minera del 25 de marzo de 2025, la ANM presentó el inventario completo de títulos y solicitudes y lo cruzó con las certificaciones de Planeación sobre resguardo indígena y protección del acueducto.',
    categoria: 'Audiencia pública',
    enlace: '/acta-coordinacion',
    enlaceTexto: 'Leer el acta',
  },
  {
    slug: 'incidencia-peticion-anm-pisoje',
    categoria: 'Incidencia',
    titulo: 'La veeduría radicó un derecho de petición ante la ANM por las solicitudes mineras del Pisojé',
    soloTarjeta: true,
    etiqueta: 'Boletín de la veeduría',
  },
  {
    // Sin fecha hasta que el equipo de comunicación confirme la del pronunciamiento.
    slug: 'comunidades-oriente-pronuncian',
    titulo: 'Comunidades del oriente de Popayán se pronuncian por los ríos Pisojé y Las Piedras',
    resumen:
      'Las veredas de Santa Bárbara, Las Piedras y El Sendero rechazan la minería sobre sus fuentes hídricas y exigen la aplicación del principio de precaución.',
    categoria: 'Comunidad',
  },
]

export const noticiasFeed = NOTICIAS

/** Las que tienen página propia: el resto son solo tarjetas de la portada. */
export const noticiasConPagina = NOTICIAS.filter((n) => !n.soloTarjeta)

export const noticiasMetadata: Record<string, Metadata> = Object.fromEntries(
  noticiasConPagina.map((n) => [
    n.slug,
    {
      title: `${n.titulo} · Guardianes y Guardianas del Río`,
      description: n.resumen ?? n.titulo,
      openGraph: {
        title: n.titulo,
        description: n.resumen ?? n.titulo,
        images: [{ url: '/og-image.png', width: 1200, height: 630 }],
        type: 'article',
        ...(n.publicada ?? n.fecha ? { publishedTime: n.publicada ?? n.fecha } : {}),
      },
    },
  ]),
)

/** Para el mapa del sitio. */
export const rutasDeNoticias: MetadataRoute.Sitemap = noticiasConPagina.map((n) => ({
  url: `/noticias/${n.slug}`,
  changeFrequency: 'monthly',
  priority: 0.6,
}))
