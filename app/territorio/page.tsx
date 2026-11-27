import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Droplets, Trees, Waves } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { fichasTerritorio } from '@/lib/territorio-data'

export const metadata: Metadata = {
  title: 'Fichas del territorio · Guardianes y Guardianas del Río',
  description:
    'Fichas de las reservas forestales y los acueductos de Popayán: qué protegen, por qué importan y cómo los amenaza la minería.',
}

export default function TerritorioPage() {
  const rios = fichasTerritorio.filter((f) => f.tipo === 'rio')
  const hidricas = fichasTerritorio.filter((f) => f.tipo === 'area-hidrica')
  const reservas = fichasTerritorio.filter((f) => f.tipo === 'reserva')
  const acueductos = fichasTerritorio.filter((f) => f.tipo === 'acueducto')

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[1200px] px-6 pb-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            El territorio que la veeduría defiende
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">Fichas de ríos, áreas hídricas, reservas y acueductos</h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            Cada ficha explica qué es, por qué importa y qué lo amenaza. La
            ubicación de los acueductos está generalizada por seguridad: la veeduría
            nunca publica puntos exactos de bocatomas.
          </p>
        </header>

        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
          {/* Ríos */}
          <section aria-labelledby="rios" className="mt-4">
            <h2 id="rios" className="flex items-center gap-2 text-2xl">
              <Waves className="size-6 text-teal" aria-hidden="true" />
              Ríos vigilados
            </h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {rios.map((ficha) => (
                <li key={ficha.id}>
                  <FichaCard ficha={ficha} />
                </li>
              ))}
            </ul>
          </section>

          {/* Áreas de interés hídrico */}
          <section aria-labelledby="hidricas" className="mt-12">
            <h2 id="hidricas" className="flex items-center gap-2 text-2xl">
              <Droplets className="size-6 text-teal" aria-hidden="true" />
              Áreas de interés hídrico
            </h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2">
              {hidricas.map((ficha) => (
                <li key={ficha.id}>
                  <FichaCard ficha={ficha} />
                </li>
              ))}
            </ul>
          </section>

          {/* Reservas */}
          <section aria-labelledby="reservas" className="mt-12">
            <h2 id="reservas" className="flex items-center gap-2 text-2xl">
              <Trees className="size-6 text-teal" aria-hidden="true" />
              Reservas forestales
            </h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {reservas.map((ficha) => (
                <li key={ficha.id}>
                  <FichaCard ficha={ficha} />
                </li>
              ))}
            </ul>
          </section>

          {/* Acueductos */}
          <section aria-labelledby="acueductos" className="mt-12">
            <h2 id="acueductos" className="flex items-center gap-2 text-2xl">
              <Droplets className="size-6 text-teal" aria-hidden="true" />
              Acueductos
            </h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {acueductos.map((ficha) => (
                <li key={ficha.id}>
                  <FichaCard ficha={ficha} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}

function FichaCard({ ficha }: { ficha: (typeof fichasTerritorio)[number] }) {
  return (
    <Link
      href={`/territorio/${ficha.id}`}
      className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-md"
    >
      <span className="text-xs font-bold uppercase tracking-wider text-teal">
        {ficha.tipo === 'rio' ? '🌊 Río' : ficha.tipo === 'reserva' ? '🌲 Reserva' : ficha.tipo === 'area-hidrica' ? '💧 Área hídrica' : '💧 Acueducto'}
      </span>
      <h3 className="mt-1.5 font-display text-xl text-forest">{ficha.titulo}</h3>
      <p className="mt-1.5 text-sm text-ink-soft">{ficha.datoClave}</p>
      <p className="mt-3 text-sm leading-relaxed text-forest line-clamp-3">
        {ficha.porQueImporta}
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-teal">
        Ver ficha completa
        <ArrowRight className="size-4" aria-hidden="true" />
      </span>
    </Link>
  )
}
