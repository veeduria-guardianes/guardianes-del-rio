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

      {/* Dato IGAC: vocación oficial del suelo */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 rounded-2xl bg-surface p-5">
        <p className="text-sm leading-relaxed text-forest">
          <strong className="font-display text-lg text-teal">0 hectáreas</strong> del
          Cauca tienen vocación minera según la zonificación oficial de tierras del
          IGAC. El <strong className="font-display text-lg text-teal">61%</strong> tiene
          vocación de protección o recuperación.
        </p>
        <Link
          href="/evidencia#vocacion"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border-2 border-teal px-5 text-sm font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
        >
          La tierra ya tiene vocación
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
