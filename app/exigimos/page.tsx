import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, FileCheck2, FileDown, Gavel, Handshake } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { cifrasVeeduria } from '@/lib/mapa-data'
import { peticionesRadicadas, peticionesActualizadas } from '@/lib/datos-campana'

export const metadata: Metadata = {
  title: 'Lo que exige la veeduría · Guardianes y Guardianas del Río',
  description:
    'Exigencias de la veeduría ciudadana Guardianes y Guardianas del Río: verificación polígono por polígono antes de viabilizar, evaluación de impactos acumulativos y mesa interinstitucional con participación ciudadana.',
}

const niveles = [
  {
    icon: FileCheck2,
    nivel: 'Nivel 1 · Lo que los datos ya prueban',
    exigencia:
      'La veeduría exige la suspensión de la viabilización de nuevas solicitudes mineras hasta que la ANM y la CRC verifiquen, polígono por polígono, su incompatibilidad con el POT y con las áreas de interés hídrico.',
    fundamento:
      `El traslape del ${cifrasVeeduria.traslapeLBJ}% del polígono LBJ-11441 con predios adquiridos por el municipio para protección hídrica es la prueba de que la evaluación individualizada está fallando.`,
    tone: 'bg-ember text-surface',
  },
  {
    icon: Gavel,
    nivel: 'Nivel 2 · Lo que la ley ordena y no se aplica',
    exigencia:
      'La veeduría exige que la autoridad ambiental evalúe los impactos acumulativos y sinérgicos de los títulos y solicitudes en su conjunto, no de forma fragmentada, aplicando los principios de prevención y precaución.',
    fundamento:
      'La evaluación fragmentada oculta los efectos sobre la cuenca. La Ley 99 de 1993 y la Ley 1523 de 2012 ya obligan a hacerlo; la jurisprudencia constitucional lo ha reiterado (C-123 de 2014, SU-095 de 2018).',
    tone: 'bg-teal text-surface',
  },
  {
    icon: Handshake,
    nivel: 'Nivel 3 · Lo que la veeduría propone construir',
    exigencia:
      'La veeduría propone una Mesa de Coordinación Interinstitucional vinculante (ANM, CRC, Alcaldía y Gobernación) con participación ciudadana efectiva, para que las decisiones sobre el territorio se tomen con información completa.',
    fundamento:
      'El Acuerdo de Escazú (Ley 2273 de 2022) garantiza el acceso a la información y la participación en asuntos ambientales antes de que se tomen las decisiones.',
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
            verificado y de una norma vigente. Tres niveles, tres caminos de acción.
          </p>
        </header>

        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
          <ul className="grid gap-6 lg:grid-cols-3">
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

          {/* ── Actúa: derecho de petición descargable ── */}
          <section id="actua" aria-labelledby="actua-title" className="mt-16 scroll-mt-4 rounded-2xl bg-mist p-8 md:p-10">
            <h2 id="actua-title" className="text-3xl">El derecho de petición, listo para radicar</h2>
            <p className="mt-2 max-w-3xl text-ink-soft">
              La herramienta ciudadana más directa: una plantilla con los fundamentos
              legales, lista para radicar ante la ANM o la CRC.
            </p>

            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                { n: 1, t: 'Diligenciar la plantilla', d: 'La plantilla se descarga y se completa con los datos de quien la firma, más un párrafo con su experiencia en la vereda o el barrio.' },
                { n: 2, t: 'Radicarla', d: 'Se imprime en dos copias y se entregan en la oficina de correspondencia de la entidad (o por su PQRS en línea). Una copia vuelve con el sello de recibido.' },
                { n: 3, t: 'Reportar el sello', d: 'Con una foto del sello enviada al correo oficial, la veeduría suma cada petición al contador público de la campaña. La foto solo sirve para contar: nunca se publica ni se comparte, y quien la envía puede pedir reserva de su identidad.' },
              ].map(({ n, t, d }) => (
                <li key={n} className="flex gap-3 rounded-xl bg-surface p-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest font-display text-lg text-surface">{n}</span>
                  <div>
                    <h3 className="font-sans text-lg font-semibold text-forest">{t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{d}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/documentos/derecho-de-peticion-plantilla.pdf"
                download
                className="inline-flex h-13 items-center gap-2 rounded-full bg-ember px-7 text-base font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
              >
                <FileDown className="size-5" aria-hidden="true" />
                Descargar el derecho de petición
              </a>
              <a
                href="/documentos/manifiesto-por-el-agua.pdf"
                download
                className="inline-flex h-13 items-center gap-2 rounded-full border-2 border-teal px-7 text-base font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
              >
                <FileDown className="size-5" aria-hidden="true" />
                Manifiesto imprimible (1 página)
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-surface p-5">
              <p className="font-display text-2xl text-forest">
                {peticionesRadicadas.toLocaleString('es-CO')} peticiones radicadas
              </p>
              <p className="text-sm text-ink-soft">
                Contador manual de la veeduría, actualizado: {peticionesActualizadas}.
              </p>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
