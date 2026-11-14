import Link from 'next/link'
import { ArrowRight, Droplet } from 'lucide-react'

/**
 * Pilar 1 de la casa de mensajes (04-comunicacion.md): relevancia personal.
 * Conecta el agua de la llave de cada payanense con las cuencas solicitadas.
 * (La gráfica de ríos se retiró de toda la página; se reubicará cuando el
 * equipo defina su lugar.)
 */
export function RelevanciaAgua() {
  return (
    <section
      aria-labelledby="agua-tu-llave"
      className="relative isolate scroll-mt-4 overflow-hidden bg-mist py-16 md:py-20"
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-6 md:px-10 lg:grid-cols-[auto_1fr_auto]">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-surface text-teal shadow-sm">
          <Droplet className="size-8" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            ¿De dónde viene tu agua?
          </p>
          <h2 id="agua-tu-llave" className="mt-2 text-3xl md:text-4xl">
            El agua que sale de tu llave nace donde hoy piden minar.
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">
            Las subcuencas del Molino-Pubús y del Pisojé abastecen a Popayán: el Pisojé
            es la fuente alterna del sistema Tablazo cuando baja el caudal en época
            seca. Sobre esas mismas cuencas hay solicitudes mineras ya viabilizadas.
          </p>
        </div>
        <Link
          href="/mapa"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-teal px-6 py-3 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          Haz el recorrido
          <span className="sr-only">: descubre de dónde viene el agua de Popayán</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {/* El mapa de la vocación — entrada protagonista (antes escondido en evidencia) */}
      <div className="mt-8 rounded-2xl bg-surface p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
          El mapa de la vocación del suelo
        </p>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-forest">
          Antes de que alguien pida minar aquí, el Estado ya estudió estos suelos. El
          IGAC le puso vocación a cada metro del Cauca:{' '}
          <strong className="text-teal">0 hectáreas</strong> de vocación minera y un{' '}
          <strong className="text-teal">61%</strong> de protección. Explora la
          zonificación capa por capa — agua y humedales, bosques, resguardos
          indígenas, agropecuaria — y qué significa cada una.
        </p>
        <div className="mt-5 flex flex-wrap gap-4">
          <Link
            href="/vocacion"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-base font-semibold text-surface transition-colors hover:bg-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            Abrir el mapa de la vocación
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/evidencia#vocacion"
            className="inline-flex h-12 items-center rounded-full border-2 border-teal px-6 text-base font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
          >
            Ver la evidencia
          </Link>
        </div>
      </div>
    </section>
  )
}
