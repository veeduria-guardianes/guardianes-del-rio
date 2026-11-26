import { SITIO_URL } from '@/lib/sitio'
import { noticiasFeed } from '@/lib/noticias-data'

export const dynamic = 'force-static'

export async function GET(): Promise<Response> {
  const base = SITIO_URL
  const items = [
    ...noticiasFeed.map((n) => ({
      title: n.titulo,
      description: n.resumen,
      url: `${base}/noticias/${n.slug}`,
      date: new Date(n.fecha),
    })),
    {
      title: '¿Qué tan cerca está la minería de ti?',
      description:
        'Descubre a cuántos kilómetros de tu casa hay solicitudes mineras sobre las cuencas que abastecen a Popayán.',
      url: `${base}/cerca`,
      date: new Date('2026-11-01'),
    },
    {
      title: 'Pacto Ciudadano por el Agua',
      description:
        'Suma tu nombre: exijamos que se respete la ley sobre el Pisojé y el Molino.',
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
