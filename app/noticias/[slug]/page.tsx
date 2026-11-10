import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { noticiasFeed, noticiasMetadata } from '@/lib/noticias-data'

type Params = { slug: string }

export function generateStaticParams(): Params[] {
  return noticiasFeed.map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug } = await params
  return noticiasMetadata[slug] ?? { title: 'Noticia · Guardianes y Guardianas del Río' }
}

export default async function NoticiaPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params
  const n = noticiasFeed.find((x) => x.slug === slug)
  if (!n) notFound()

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <article className="mx-auto w-full max-w-[720px] px-6 pt-10 md:px-10">
          <Link
            href="/#noticias"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Todas las noticias
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal">
              {n.categoria}
            </span>
            <time dateTime={n.fecha} className="inline-flex items-center gap-1.5 text-ink-soft">
              <CalendarDays className="size-4" aria-hidden="true" />
              {new Date(n.fecha + 'T12:00:00').toLocaleDateString('es-CO', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>

          <h1 className="mt-4 text-3xl md:text-4xl">{n.titulo}</h1>

          <div className="mt-6 leading-relaxed text-forest">
            <p className="text-lg">{n.resumen}</p>
          </div>

          <div className="mt-10 rounded-2xl bg-mist p-6 text-center">
            <p className="font-display text-xl text-teal">
              ¿Ya viste qué tan cerca está la minería de tu casa?
            </p>
            <Link
              href="/cerca?ref=noticia"
              className="mt-4 inline-flex h-12 items-center rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
            >
              Descúbrelo
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
