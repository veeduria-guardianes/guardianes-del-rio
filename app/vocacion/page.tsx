import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { VocacionCliente } from '@/components/vocacion/vocacion-cliente'
import { DATO_ZONIFICACION } from '@/lib/zonificacion-data'
import { PotYaLoDijo } from '@/components/vocacion/pot-ya-lo-dijo'

export const metadata: Metadata = {
  title: 'El mapa de la vocación del suelo · Guardianes y Guardianas del Río',
  description:
    'La zonificación oficial de tierras del IGAC (2009) del municipio de Popayán, capa por capa: agua y humedales, bosques, recuperación, resguardos indígenas y agropecuaria. El 61% del Cauca es de protección; 0 hectáreas tienen vocación minera.',
}

export default function VocacionPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[1200px] px-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            La tierra ya tiene vocación
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">El mapa de la vocación del suelo</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-soft">
            Antes de que alguien pida minar aquí, el Estado colombiano ya estudió estos suelos.
            La <strong>Zonificación de Tierras del IGAC (2009)</strong> define para cada metro del
            Cauca su vocación: qué puede ser sin destruirse. En este mapa la zonificación se explora{' '}
            <strong>capa por capa</strong>: al activar una aparece qué es, qué significa y qué
            recomienda el propio IGAC. Sin saturación: una pregunta, una capa.
          </p>
          <p className="mt-4 inline-flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-forest px-6 py-4 text-surface">
            <span>
              <strong className="font-display text-3xl">0 hectáreas</strong> de vocación minera en
              todo el Cauca
            </span>
            <span>
              <strong className="font-display text-3xl">61%</strong> con vocación de protección
            </span>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            Fuente: {DATO_ZONIFICACION.fuente}. {DATO_ZONIFICACION.descargo}
          </p>
        </header>

        <section aria-label="Mapa interactivo de vocación" className="mx-auto mt-8 w-full max-w-[1200px] px-6 md:px-10">
          <VocacionCliente />
        </section>

        {/* después de la vocación (IGAC), lo que decide el municipio */}
        <PotYaLoDijo />

        <section aria-labelledby="como-leerlo" className="mx-auto mt-12 w-full max-w-[1200px] px-6 md:px-10">
          <div className="rounded-2xl border border-line bg-surface p-8">
            <h2 id="como-leerlo" className="text-2xl">Cómo leer este mapa</h2>
            <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-forest">
              <li>
                <strong>La vocación no es prohibición automática</strong>, pero sí es el criterio
                oficial del Estado para decidir qué usos son compatibles con cada suelo.
              </li>
              <li>
                La escala del estudio es <strong>departamental</strong>: define la tendencia
                dominante del suelo. El detalle fino lo hace el POT municipal.
              </li>
              <li>
                Que un suelo sea «agropecuario» <strong>no lo hace minero</strong>: la minería no
                aparece como vocación en ninguna de las 13 clases del estudio.
              </li>
              <li>
                El azul de la red hídrica recuerda el vínculo: lo que pase en cada vocación termina
                en el agua que bebe Popayán.
              </li>
              <li>
                El casco urbano <strong>no lleva vocación pintada</strong>: dentro de su perímetro se
                ve la ciudad.
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
