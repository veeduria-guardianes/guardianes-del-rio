import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { CuerpoAudienciaAmbientalPopular } from '@/components/noticias/cuerpo-audiencia-ambiental-popular'
import { noticiasConPagina, noticiasMetadata } from '@/lib/noticias-data'

type Params = { slug: string }

export function generateStaticParams(): Params[] {
  return noticiasConPagina.map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug } = await params
  return noticiasMetadata[slug] ?? { title: 'Noticia · Guardianes y Guardianas del Río' }
}

const fechaLarga = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

export default async function NoticiaPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const n = noticiasConPagina.find((x) => x.slug === slug)
  if (!n) notFound()

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <article className="mx-auto w-full max-w-[760px] px-6 pt-10 md:px-10">
          <Link
            href="/#noticias"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Todas las noticias
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal">
              {n.categoria}
            </span>
            {n.fecha && (
              <time dateTime={n.fecha} className="inline-flex items-center gap-1.5 text-ink-soft">
                <CalendarDays className="size-4" aria-hidden="true" />
                {fechaLarga(n.fecha)}
              </time>
            )}
            {n.publicada && n.publicada !== n.fecha && (
              <span className="text-ink-soft">
                Publicado el <time dateTime={n.publicada}>{fechaLarga(n.publicada)}</time>
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl leading-tight md:text-4xl">{n.titulo}</h1>

          {n.resumen && <p className="mt-6 text-lg leading-relaxed text-forest">{n.resumen}</p>}

          {n.cuerpo === 'audiencia-ambiental-popular' && <CuerpoAudienciaAmbientalPopular />}

          <div className="mt-12 rounded-2xl bg-mist p-6 text-center">
            <p className="font-display text-xl text-teal">
              Qué tan cerca está la minería de las casas de Popayán
            </p>
            <Link
              href="/cerca?ref=noticia"
              className="mt-4 inline-flex h-12 items-center rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Ver la distancia
            </Link>
          </div>

          <Link
            href="/#noticias"
            className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-teal underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Todas las noticias
          </Link>
        </article>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
