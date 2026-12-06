import { SITIO_URL } from '@/lib/sitio'
import { noticiasConPagina } from '@/lib/noticias-data'

export const dynamic = 'force-static'

export async function GET(): Promise<Response> {
  const base = SITIO_URL
  const items = [
    // Solo las noticias con página propia y con fecha: el canal va por fecha.
    ...noticiasConPagina
      .filter((n) => n.publicada ?? n.fecha)
      .map((n) => ({
        title: n.titulo,
        description: n.resumen ?? n.titulo,
        url: `${base}/noticias/${n.slug}`,
        date: new Date(n.publicada ?? n.fecha ?? ''),
      })),
    {
      title: 'Qué tan cerca está la minería',
      description:
        'La distancia en kilómetros desde cualquier punto de Popayán hasta las solicitudes mineras sobre las cuencas que abastecen a la ciudad.',
      url: `${base}/cerca`,
      date: new Date('2026-11-01'),
    },
    {
      title: 'Pacto Ciudadano por el Agua',
      description:
        'Firmar el Pacto Ciudadano por el Agua es exigir que se respete la ley sobre el Pisojé y el Molino.',
      url: `${base}/pacto`,
      date: new Date('2026-11-01'),
    },
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Guardianes y Guardianas del Río</title>
    <link>${base}</link>
    <description>Veeduría Ambiental de Popayán: vigilancia ciudadana sobre los proyectos mineros que amenazan los ríos Cauca, Las Piedras, Molino y Pisojé.</description>
    <language>es-co</language>
    <atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml"/>
${items
  .map(
    (i) => `    <item>
      <title><![CDATA[${i.title}]]></title>
      <link>${i.url}</link>
      <guid isPermaLink="true">${i.url}</guid>
      <description><![CDATA[${i.description}]]></description>
      <pubDate>${i.date.toUTCString()}</pubDate>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
