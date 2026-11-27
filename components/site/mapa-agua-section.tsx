import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Droplet, Layers } from 'lucide-react'

const legend = [
  { label: 'Solicitud viabilizada', swatch: 'bg-[#df5e1d]' },
  { label: 'Solicitud en evaluación', swatch: 'bg-[#f0b429]' },
  { label: 'Áreas de interés hídrico', swatch: 'border-2 border-dashed border-[#366f77] bg-water/40' },
  { label: 'Ríos con minería en su cuenca', swatch: 'bg-water' },
]

/**
 * Portada, sección 1 (TENUE) — la pregunta personal: ¿de dónde viene tu
 * agua? Texto sobrio y un botón de borde que invita al recorrido. Lleva al
 * mismo mapa del agua que la sección 2.
 */
export function AguaTenueSection() {
  return (
    <section
      id="mapa"
      aria-labelledby="agua-tenue-title"
      className="scroll-mt-4 bg-mist py-16 md:py-20"
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-6 md:px-10 lg:grid-cols-[auto_1fr_auto]">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-surface text-teal shadow-sm">
          <Droplet className="size-8" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            De dónde viene el agua de Popayán
          </p>
          <h2 id="agua-tenue-title" className="mt-2 text-3xl md:text-4xl">
            El agua que sale de las llaves de Popayán nace donde hoy piden minar.
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">
            Las subcuencas del Molino-Pubús y del Pisojé abastecen a Popayán: el
            Pisojé es la fuente alterna del sistema Tablazo cuando baja el caudal
            en época seca. Sobre esas mismas cuencas hay solicitudes mineras ya
            viabilizadas.
          </p>
        </div>
        <Link
          href="/mapa"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-teal px-6 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          Ver el recorrido
          <ArrowRight className="size-4" aria-hidden="true" />
          <span className="sr-only">: el origen del agua de Popayán, paso a paso</span>
        </Link>
      </div>
    </section>
  )
}

/**
 * Portada, sección 2 (FUERTE) — el mapa del agua con su imagen oficial y un
 * botón protagonista. Mismo destino: /mapa. La fuerza crece respecto a la
 * sección tenue: es la puerta grande al mapa.
 */
export function AguaFuerteSection() {
  return (
    <section aria-labelledby="agua-fuerte-title" className="bg-paper py-16 md:py-24">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-6 md:px-10 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 id="agua-fuerte-title" className="text-4xl md:text-5xl">
            El mapa del agua
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            La veeduría cruza las solicitudes mineras con los cuatro ríos que abastecen a
            Popayán —<strong className="text-forest">Cauca, Las Piedras, Molino
            y Pisojé</strong>, con su cauce real— para que cualquiera pueda ver
            dónde está el riesgo sobre el agua que bebe la ciudad.
          </p>
          <Link
            href="/mapa"
            className="mt-8 inline-flex h-13 items-center gap-2 rounded-full bg-ember px-7 text-base font-bold text-surface transition-colors hover:bg-[#a83d0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            Explorar el mapa completo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div className="relative aspect-[3/2]">
            <Image
              src="/images/mapa-oficial.webp"
              alt="Mapa oficial de la veeduría: solicitudes de minería viabilizadas en el municipio de Popayán, sobre los ríos y veredas"
              fill
              sizes="(min-width: 1024px) 680px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="border-t border-line px-5 py-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="sr-only">Leyenda:</span>
              {legend.map((item) => (
                <span key={item.label} className="flex items-center gap-2 text-sm text-forest">
                  <span className={`h-3 w-3 rounded-full ${item.swatch}`} aria-hidden="true" />
                  {item.label}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              Fuente: ANM, sistema AnnA Minería — consulta del 10 de octubre de
              2026 · elaboración de la veeduría.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

/**
 * Portada, sección 3 — EL MAPA DE LA VOCACIÓN (compacta): título, texto
 * breve + botón a la izquierda e imagen a la derecha. La imagen es una
 * vista previa provisional del mapa vivo; el equipo la reemplazará.
 */
export function MapaVocacionSection() {
  return (
    <section aria-labelledby="mapa-vocacion-title" className="bg-mist py-12 md:py-16">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-6 md:px-10 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-teal shadow-sm">
              <Layers className="size-5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              La tierra ya tiene vocación
            </p>
          </div>
          <h2 id="mapa-vocacion-title" className="mt-3 text-3xl md:text-4xl">
            El mapa de la vocación
          </h2>
          <p className="mt-3 text-base leading-relaxed text-forest">
            El Estado ya estudió estos suelos:{' '}
            <strong>0 hectáreas del Cauca con vocación minera</strong> y un{' '}
            <strong>61%</strong> de protección. Cada capa se puede explorar por separado.
          </p>
          <Link
            href="/vocacion"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-forest px-6 text-base font-semibold text-surface transition-colors hover:bg-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            Abrir el mapa de la vocación
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div className="relative aspect-[16/10]">
            <Image
              src="/images/vocacion-preview.webp"
              alt="Vista previa del mapa de la vocación del suelo de Popayán: capas de agua, protección, resguardos y agropecuaria"
              fill
              sizes="(min-width: 1024px) 680px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="px-5 py-3 text-xs text-ink-soft">
            Fuente: IGAC, Zonificación de Tierras del Cauca, 2009 · vista previa
            del mapa interactivo.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
