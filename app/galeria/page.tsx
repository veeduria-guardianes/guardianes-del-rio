import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { GaleriaApp } from '@/components/galeria/galeria-app'

export const metadata: Metadata = {
  title: 'Galería · Guardianes y Guardianas del Río',
  description:
    'Stickers, láminas coleccionables y material para imprimir de la campaña por el agua de Popayán. Sin registro, sin datos: descarga libre con licencia CC BY-NC-ND.',
}

export default function GaleriaPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[1200px] px-6 pb-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Material de campaña
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">
            Galería para descargar, imprimir y compartir
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            El centro gráfico de la campaña: láminas informativas, la serie
            coleccionable de las especies que viven en las cuencas, stickers
            para WhatsApp y para imprimir. Todo libre, sin registro.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-sm font-medium text-teal">
            🔒 Sin cookies ni rastreadores · descarga directa · CC BY-NC-ND
          </p>
        </header>

        <GaleriaApp />
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
