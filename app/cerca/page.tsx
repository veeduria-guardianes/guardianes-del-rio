import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { CercaApp } from '@/components/cerca/cerca-app'

export const metadata: Metadata = {
  title: 'Qué tan cerca está la minería · Guardianes y Guardianas del Río',
  description:
    'La distancia en kilómetros desde cualquier punto de Popayán hasta las solicitudes mineras sobre las cuencas que abastecen a la ciudad. Cálculo privado dentro del navegador: la ubicación nunca sale del dispositivo.',
}

export default function CercaPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[900px] px-6 pb-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            La distancia hasta la minería
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">
            Qué tan cerca está la minería
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            El dato abstracto («19 títulos vigentes y 17 solicitudes en trámite»)
            vuelve concreto: la distancia en kilómetros desde cualquier punto de la ciudad
            hasta cada solicitud, sobre la cuenca que abastece su agua.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-sm font-medium text-teal">
            🔒 La ubicación se calcula solo en el navegador. Nunca se guarda ni se envía.
          </p>
        </header>

        <CercaApp />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
