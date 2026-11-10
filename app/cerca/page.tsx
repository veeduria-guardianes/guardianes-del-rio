import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { CercaApp } from '@/components/cerca/cerca-app'

export const metadata: Metadata = {
  title: '¿Qué tan cerca está la minería de ti? · Guardianes y Guardianas del Río',
  description:
    'Descubre a cuántos kilómetros de tu casa hay solicitudes mineras sobre las cuencas que abastecen a Popayán. Cálculo privado en tu navegador: tu ubicación nunca sale de tu dispositivo.',
}

export default function CercaPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[900px] px-6 pb-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            ¿A cuánto estás?
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">
            ¿Qué tan cerca está la minería de ti?
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            El dato abstracto («19 títulos vigentes y 17 solicitudes en trámite»)
            vuelve concreto: mira a cuántos kilómetros de tu casa está cada
            solicitud, sobre la cuenca que abastece tu agua.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-sm font-medium text-teal">
            🔒 Tu ubicación se calcula solo en tu navegador. Nunca se guarda ni se envía.
          </p>
        </header>

        <CercaApp />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
