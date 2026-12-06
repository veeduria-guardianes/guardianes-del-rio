import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, FileCheck2, FileDown, FileSearch, Gavel, Handshake } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { NotaCorte } from '@/components/site/nota-corte'
import { cifrasVeeduria } from '@/lib/mapa-data'

export const metadata: Metadata = {
  title: 'Lo que exige la veeduría · Guardianes y Guardianas del Río',
  description:
    'Exigencias de la veeduría ciudadana Guardianes y Guardianas del Río: verificación polígono por polígono antes de viabilizar, evaluación de impactos acumulativos, aclaración de las licencias que no aparecen y mesa interinstitucional con participación ciudadana.',
}

const niveles = [
  {
    icon: FileCheck2,
    nivel: 'Nivel 1 · Lo que los datos ya prueban',
    exigencia:
      'La veeduría exige que la ANM y la CRC verifiquen, polígono por polígono, cada solicitud antes de seguir viabilizando — empezando por las once con la mitad o más de su área sobre suelo de protección del Plan de Ordenamiento Territorial (POT).',
    fundamento:
      'El cruce de la veeduría entre la capa oficial de la ANM (corte 9 de noviembre de 2026) y el POT (Acuerdo 006 de 2002) deja 11 de 17 solicitudes con el 50 % o más de su área en suelo de protección. El 48 % de las 14.451 hectáreas solicitadas (6.883 ha) cae sobre vocación de protección del IGAC (2009), y LBJ-11441 se traslapa en un 53 % con predios que el municipio adquirió para proteger el agua (Acta 001 del 25 de marzo de 2025). Verificar es posible: todo el material es público.',
    tone: 'bg-ember text-surface',
  },
  {
    icon: Gavel,
    nivel: 'Nivel 2 · Lo que la ley ordena y no se aplica',
    exigencia:
      'La veeduría exige que la autoridad ambiental evalúe los impactos acumulativos y sinérgicos de los 19 títulos y las 17 solicitudes en su conjunto — cuencas que entregan cerca del 90 % del agua tratada que consume Popayán —, no expediente por expediente.',
    fundamento:
      'La Ley 99 de 1993 (art. 1.6) y la Ley 1523 de 2012 obligan a prevención y precaución; la jurisprudencia constitucional lo ha reiterado (C-123 de 2014, SU-095 de 2018). La planta El Tablazo toma el agua de estas cuencas para cerca de 90.086 usuarios del acueducto urbano (AAPSA): cada decisión fragmentada los deja fuera del cálculo.',
    tone: 'bg-teal text-surface',
  },
  {
    icon: FileSearch,
    nivel: 'Nivel 3 · Lo que la transparencia obliga a aclarar',
    exigencia:
      'La veeduría pide a la CRC, a la ANM y a la Alcaldía aclarar el estado ambiental de los 7 títulos que no aparecen con licencia en la respuesta de Corpocauca — tres de ellos figuran a nombre de la propia Alcaldía de Popayán.',
    fundamento:
      'La respuesta de Corpocauca al derecho de petición de la veeduría (SGA-20150-2026) reporta licencia ambiental solo para 12 de los 19 títulos vigentes; los 7 restantes no aparecen en su listado. La misma respuesta permitió ubicar 7.053 viviendas rurales que dependen de 12 acueductos comunitarios (SIASAR): sobre esas casas no cabe la ambigüedad.',
    tone: 'bg-peach text-forest',
  },
  {
    icon: Handshake,
    nivel: 'Nivel 4 · Lo que la veeduría propone construir',
    exigencia:
      'La veeduría propone una Mesa de Coordinación Interinstitucional vinculante (ANM, CRC, Alcaldía y Gobernación) con participación ciudadana efectiva, y que cada decisión sobre las cuencas se publique con su expediente antes de tomarse.',
    fundamento:
      'El Acuerdo de Escazú (Ley 2273 de 2022) garantiza el acceso a la información y la participación en asuntos ambientales antes de que se tomen las decisiones. La comunidad ya demostró que quiere decidir con datos: 444 comentarios ciudadanos entraron al proceso de participación minera de la ANM solo entre el 7 y el 14 de septiembre de 2026. Y el 27 de noviembre de 2026, el acta de la Audiencia Ambiental Popular de Popayán dejó por escrito un compromiso común de todas las partes: instalar mesas técnicas amplias de trabajo con seguimiento real a lo acordado.',
    tone: 'bg-forest text-surface',
  },
]

export default function ExigimosPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[1200px] px-6 pb-4 pt-10 md:px-10">
          <h1 className="text-4xl md:text-5xl">Lo que exige la veeduría</h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            Ninguna exigencia de la veeduría es abstracta: cada una nace de un dato
            verificado y de una norma vigente. Cuatro niveles, cuatro caminos de
            acción — de lo que los datos ya muestran a lo que la veeduría propone
            construir.
          </p>
        </header>

        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {niveles.map(({ icon: Icon, nivel, exigencia, fundamento, tone }) => (
              <li
                key={nivel}
                className="flex flex-col rounded-2xl border border-line bg-surface p-8"
              >
                <span className={`inline-flex size-12 items-center justify-center rounded-full ${tone}`}>
                  <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-xl">{nivel}</h2>
                <blockquote className="mt-4 border-l-4 border-ember pl-4 font-display text-lg leading-snug text-forest">
                  «{exigencia}»
                </blockquote>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  <strong className="text-forest">Fundamento:</strong> {fundamento}
                </p>
              </li>
            ))}
          </ul>

          {/* Nota de corte estándar (regla 3): las cifras de los niveles vienen
              de los cruces y respuestas citados en cada fundamento. */}
          <div className="mt-6">
            <NotaCorte corte="capa oficial de la ANM del 9 de noviembre de 2026" calculo="Cálculo propio de la veeduría, salvo la cifra de licencias (Corpocauca) y la de comentarios (ANM)" />
          </div>

          <section className="mt-16 rounded-2xl bg-mist p-8 md:p-10">
            <h2 className="text-3xl">Cómo puede participar cada persona</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              <li>
                <Link
                  href="/sumate"
                  className="flex h-full flex-col gap-2 rounded-xl border border-teal/15 bg-surface p-6 transition-colors hover:border-teal/50"
                >
                  <span className="font-display text-xl text-forest">Hacer parte de la veeduría</span>
                  <span className="text-ink-soft">
                    Para difundir, participar como voluntario o aportar conocimiento jurídico.
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-3 font-semibold text-teal">
                    Registrarse <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/evidencia#descargables"
                  className="flex h-full flex-col gap-2 rounded-xl border border-teal/15 bg-surface p-6 transition-colors hover:border-teal/50"
                >
                  <span className="font-display text-xl text-forest">
                    Láminas para compartir
                  </span>
                  <span className="text-ink-soft">
                    Láminas con los datos clave, listas para compartir por WhatsApp.
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-3 font-semibold text-teal">
                    Ver descargables <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/concesiones/lbj-11441"
                  className="flex h-full flex-col gap-2 rounded-xl border border-teal/15 bg-surface p-6 transition-colors hover:border-teal/50"
                >
                  <span className="font-display text-xl text-forest">
                    El caso del {cifrasVeeduria.traslapeLBJ}%
                  </span>
                  <span className="text-ink-soft">
                    La ficha completa de la solicitud LBJ-11441, con su fuente verificable.
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-3 font-semibold text-teal">
                    Ver la ficha <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            </ul>
          </section>

          {/* ── Actúa: el manifiesto, listo para imprimir ── */}
          <section id="actua" aria-labelledby="actua-title" className="mt-16 scroll-mt-4 rounded-2xl bg-mist p-8 md:p-10">
            <h2 id="actua-title" className="text-3xl">El manifiesto, listo para imprimir</h2>
            <p className="mt-2 max-w-3xl text-ink-soft">
              Las cinco razones para defender el agua de Popayán en una sola página:
              las cuencas, el traslape, los impactos acumulados, la participación y el
              Pacto Ciudadano por el Agua. Imprímelo y compártelo en veredas y asambleas.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/documentos/manifiesto-por-el-agua.pdf"
                download
                className="inline-flex h-13 items-center gap-2 rounded-full border-2 border-teal px-7 text-base font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
              >
                <FileDown className="size-5" aria-hidden="true" />
                Manifiesto imprimible (1 página)
              </a>
              <Link
                href="/pacto"
                className="inline-flex h-13 items-center gap-2 rounded-full bg-ember px-7 text-base font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
              >
                Firmar el Pacto en línea
              </Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
