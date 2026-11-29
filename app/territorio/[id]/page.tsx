import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Droplets, FileText, Lock, MapPin, ShieldCheck, Waves } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { fichasTerritorio } from '@/lib/territorio-data'
import { MapaFichaCliente } from '@/components/territorio/mapa-ficha-cliente'
import { NotaCorte } from '@/components/site/nota-corte'

type Params = { id: string }

export function generateStaticParams(): Params[] {
  return fichasTerritorio.map((f) => ({ id: f.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { id } = await params
  const ficha = fichasTerritorio.find((x) => x.id === id)
  if (!ficha) return { title: 'Ficha no encontrada · Guardianes y Guardianas del Río' }
  return {
    title: `${ficha.titulo} · Guardianes y Guardianas del Río`,
    description: ficha.porQueImporta,
  }
}

export default async function FichaTerritorioPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { id } = await params
  const ficha = fichasTerritorio.find((x) => x.id === id)
  if (!ficha) notFound()

  const esReserva = ficha.tipo === 'reserva'
  const esRio = ficha.tipo === 'rio'
  const esHidrica = ficha.tipo === 'area-hidrica'
  const etiqueta = esReserva
    ? '🌲 Reserva forestal'
    : esRio
      ? '🌊 Río vigilado'
      : esHidrica
        ? '💧 Área de interés hídrico'
        : '💧 Acueducto'

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <div className="mx-auto w-full max-w-[900px] px-6 pt-10 md:px-10">
          <Link
            href="/territorio"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Fichas del territorio
          </Link>

          <span
            className={`mt-6 inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              esReserva ? 'bg-lime/40 text-forest' : 'bg-mist text-teal'
            }`}
          >
            {etiqueta}
          </span>

          <h1 className="mt-4 text-4xl md:text-5xl">{ficha.titulo}</h1>

          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <li className="inline-flex items-center gap-2 text-ink-soft">
              <MapPin className="size-4 text-teal" aria-hidden="true" />
              {ficha.ubicacion}
            </li>
            <li className="inline-flex items-center gap-2 text-ink-soft">
              <Waves className="size-4 text-teal" aria-hidden="true" />
              Cuenca: {ficha.cuenca}
            </li>
          </ul>

          <p className="mt-6 rounded-2xl bg-mist p-5 font-display text-2xl leading-snug text-teal">
            {ficha.datoClave}
          </p>

          <section className="mt-8 rounded-2xl border border-line bg-surface p-8">
            <h2 className="text-2xl">Por qué importa</h2>
            <p className="mt-3 leading-relaxed text-forest">{ficha.porQueImporta}</p>
          </section>

          <section aria-labelledby="donde-queda-ficha" className="mt-6">
            <h2 id="donde-queda-ficha" className="text-2xl">
              Dónde queda
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Con la red hídrica y el casco urbano de Popayán como referencia:
              así se ve si queda lejos o cerca de la ciudad. La brújula orienta.
            </p>
            <div className="mt-4">
              <MapaFichaCliente ficha={ficha} />
            </div>
          </section>

          {ficha.documentos && ficha.documentos.length > 0 && (
            <section aria-labelledby="documentos" className="mt-6 rounded-2xl border border-line bg-surface p-8">
              <h2 id="documentos" className="flex items-center gap-2 text-2xl">
                <FileText className="size-6 text-teal" strokeWidth={1.75} aria-hidden="true" />
                Documentos que respaldan esta ficha
              </h2>
              <ul className="mt-4 flex flex-col gap-4">
                {ficha.documentos.map((doc) => (
                  <li key={doc.titulo} className="rounded-xl border border-line bg-paper p-4">
                    {doc.url ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-teal underline-offset-4 hover:underline"
                      >
                        {doc.titulo} ↗
                      </a>
                    ) : (
                      <p className="font-semibold text-forest">{doc.titulo}</p>
                    )}
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{doc.descripcion}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-ink-soft">
                Cada afirmación de esta ficha se apoya en documentos oficiales.
                Si un enlace no funciona, el aviso va al correo de la veeduría.
              </p>
            </section>
          )}

          <section className="mt-6 rounded-2xl border border-line bg-surface p-8">
            <h2 className="flex items-center gap-2 text-2xl">
              <ShieldCheck className="size-6 text-teal" strokeWidth={1.75} aria-hidden="true" />
              Qué protege
            </h2>
            <p className="mt-3 leading-relaxed text-forest">{ficha.protege}</p>
            {esReserva && (
              <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-ink-soft">
                <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                En las reservas forestales protectoras la actividad minera está
                restringida: cualquier solicitud que caiga sobre ellas exige
                evaluación ambiental a fondo antes de continuar.
              </p>
            )}
          </section>

          <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft">
            <Lock className="size-4" aria-hidden="true" />
            Ubicación generalizada por seguridad: la veeduría nunca publica puntos exactos
            de bocatomas o instalaciones. Fuente: {ficha.fuente}.
          </p>
          <div className="mt-3">
            <NotaCorte corte="noviembre de 2026" />
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/mapa"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
            >
              Ver en el mapa
            </Link>
            <Link
              href="/territorio"
              className="inline-flex h-12 items-center rounded-full border-2 border-teal px-6 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
            >
              Otras fichas
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
