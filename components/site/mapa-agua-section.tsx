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
 * Portada, sección 1 — EL MAPA DEL AGUA (después de las cifras):
 * título arriba, primer texto largo debajo, y en la fila siguiente el
 * segundo texto con su botón a la izquierda y el mapa oficial a la derecha.
 */
export function MapaAguaSection() {
  return (
    <section id="mapa" aria-labelledby="mapa-agua-title" className="scroll-mt-4 bg-mist py-16 md:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface text-teal shadow-sm">
            <Droplet className="size-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              ¿De dónde viene tu agua?
            </p>
            <h2 id="mapa-agua-title" className="mt-1 text-3xl md:text-5xl">
              El mapa del agua
            </h2>
          </div>
        </div>

        {/* Primer texto — largo, a lo ancho */}
        <p className="mt-8 max-w-4xl text-lg leading-relaxed text-forest">
          <strong className="font-display text-2xl text-teal md:text-3xl">
            El agua que sale de tu llave nace donde hoy piden minar.
          </strong>{' '}
          Las subcuencas del <strong>Molino-Pubús</strong> y del{' '}
          <strong>Pisojé</strong> abastecen a Popayán: el Pisojé es la fuente
          alterna del sistema Tablazo cuando baja el caudal en época seca. Sobre
          esas mismas cuencas hay solicitudes mineras{' '}
          <strong>ya viabilizadas</strong>.
        </p>

        {/* Segundo texto + botón (izquierda) · mapa oficial (derecha) */}
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[2fr_3fr] lg:gap-12">
          <div>
            <p className="text-base leading-relaxed text-forest">
              Cruzamos las solicitudes mineras con los cuatro ríos que abastecen
              a Popayán —<strong>Cauca, Las Piedras, Molino y Pisojé</strong>,
              con su cauce real— para que cualquiera pueda ver dónde está el
              riesgo sobre el agua que bebe la ciudad.
            </p>
            <Link
              href="/mapa"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-base font-semibold text-surface transition-colors hover:bg-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              Haz el recorrido
              <ArrowRight className="size-4" aria-hidden="true" />
              <span className="sr-only">: descubre de dónde viene el agua de Popayán</span>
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
                2026 · elaboración propia en QGIS.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

/**
 * Portada, sección 2 — EL MAPA DE LA VOCACIÓN (mismo diseño que la 1):
 * título arriba, descripción breve + botón a la izquierda e imagen a la
 * derecha. La imagen actual es una captura provisional del mapa vivo;
 * el equipo la reemplazará por la definitiva.
 */
export function MapaVocacionSection() {
  return (
    <section aria-labelledby="mapa-vocacion-title" className="bg-paper py-16 md:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist text-teal shadow-sm">
            <Layers className="size-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              La tierra ya tiene vocación
            </p>
            <h2 id="mapa-vocacion-title" className="mt-1 text-3xl md:text-5xl">
              El mapa de la vocación
            </h2>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[2fr_3fr] lg:gap-12">
          <div>
            <p className="text-base leading-relaxed text-forest">
              Antes de que alguien pida minar aquí, el Estado colombiano ya
              estudió estos suelos y les dio una vocación. El IGAC no asignó{' '}
              <strong>ni una hectárea del Cauca a la minería</strong>; el{' '}
              <strong>61%</strong> es de protección. Explora la vocación capa
              por capa —agua y humedales, bosques, resguardos indígenas,
              cultivos— y qué significa cada una.
            </p>
            <Link
              href="/vocacion"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-base font-semibold text-surface transition-colors hover:bg-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              Abrir el mapa de la vocación
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
            <div className="relative aspect-[3/2]">
              <Image
                src="/images/vocacion-preview.webp"
                alt="Vista previa del mapa de la vocación del suelo de Popayán: capas de agua, protección, resguardos y agropecuaria"
                fill
                sizes="(min-width: 1024px) 680px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="border-t border-line px-5 py-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-forest">
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-teal" aria-hidden="true" />
                  Agua y ecosistemas
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-forest" aria-hidden="true" />
                  Protección
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#df5e1d]" aria-hidden="true" />
                  Resguardos indígenas
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-lime" aria-hidden="true" />
                  Agropecuaria
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-soft">
                Fuente: IGAC, Zonificación de Tierras del Cauca, 2009 · recorte
                municipal · vista previa del mapa interactivo.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
