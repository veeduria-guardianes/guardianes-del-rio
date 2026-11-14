import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Droplet } from 'lucide-react'

const legend = [
  { label: 'Solicitud viabilizada', swatch: 'bg-[#df5e1d]' },
  { label: 'Solicitud en evaluación', swatch: 'bg-[#f0b429]' },
  { label: 'Áreas de interés hídrico', swatch: 'border-2 border-dashed border-[#366f77] bg-water/40' },
  { label: 'Ríos con minería en su cuenca', swatch: 'bg-water' },
]

/**
 * EL MAPA DEL AGUA — sección principal de la portada (semilla del storymap).
 * Dos preguntas, dos textos: de dónde viene tu agua (Pilar 1: relevancia
 * personal) y dónde está el riesgo (Pilar 2: dato verificable). El mapa
 * oficial de la veeduría los aterriza de un vistazo.
 */
export function MapaAguaSection() {
  return (
    <section
      id="mapa"
      aria-labelledby="mapa-agua-title"
      className="scroll-mt-4 bg-mist py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-surface text-teal shadow-sm">
            <Droplet className="size-7" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              El mapa del agua
            </p>
            <h2 id="mapa-agua-title" className="mt-1 text-3xl md:text-5xl">
              El agua que sale de tu llave nace donde hoy piden minar.
            </h2>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[3fr_4fr] lg:gap-12">
          {/* Las dos preguntas, cada una con su respuesta */}
          <div className="flex flex-col gap-8">
            <div>
              <h3 className="font-sans text-sm font-bold uppercase tracking-[0.12em] text-teal">
                ¿De dónde viene tu agua?
              </h3>
              <p className="mt-2 text-base leading-relaxed text-forest">
                Las subcuencas del <strong>Molino-Pubús</strong> y del{' '}
                <strong>Pisojé</strong> abastecen a Popayán: el Pisojé es la fuente
                alterna del sistema Tablazo cuando baja el caudal en época seca.
                Sobre esas mismas cuencas hay solicitudes mineras{' '}
                <strong>ya viabilizadas</strong>.
              </p>
            </div>
            <div>
              <h3 className="font-sans text-sm font-bold uppercase tracking-[0.12em] text-teal">
                ¿Dónde está el riesgo?
              </h3>
              <p className="mt-2 text-base leading-relaxed text-forest">
                Cruzamos las solicitudes mineras con los cuatro ríos que abastecen
                a Popayán —<strong>Cauca, Las Piedras, Molino y Pisojé</strong>,
                con su cauce real— para que cualquiera pueda ver dónde está el
                riesgo sobre el agua que bebe la ciudad.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/mapa"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-base font-semibold text-surface transition-colors hover:bg-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              >
                Haz el recorrido
                <ArrowRight className="size-4" aria-hidden="true" />
                <span className="sr-only">: descubre de dónde viene el agua de Popayán</span>
              </Link>
              <Link
                href="/vocacion"
                className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-teal px-6 text-base font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
              >
                Mapa de la vocación
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* El mapa oficial de la veeduría */}
          <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
            <div className="relative aspect-[3/2]">
              <Image
                src="/images/mapa-oficial.webp"
                alt="Mapa oficial de la veeduría: solicitudes de minería viabilizadas en el municipio de Popayán, sobre los ríos y veredas"
                fill
                sizes="(min-width: 1024px) 640px, 100vw"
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
                Fuente: ANM, sistema AnnA Minería — consulta del 10 de octubre de 2026 ·
                elaboración propia en QGIS ·{' '}
                <Link href="/mapa" className="font-semibold text-teal underline-offset-4 hover:underline">
                  Explorar el mapa completo
                </Link>
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
