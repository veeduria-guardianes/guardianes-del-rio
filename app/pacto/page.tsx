import type { Metadata } from 'next'
import Image from 'next/image'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { PactoForm } from '@/components/pacto/pacto-form'
import { FirmaPorCorreo } from '@/components/pacto/firma-por-correo'
import { cifrasVeeduria } from '@/lib/mapa-data'
import { contarFirmas, pactoConfigurado } from '@/lib/backend-pacto'

export const metadata: Metadata = {
  title: 'Pacto Ciudadano por el Agua · Guardianes y Guardianas del Río',
  description:
    'El agua de Popayán está en la mira. El Pacto Ciudadano por el Agua reúne firmas para exigir que se respete la ley sobre el Pisojé y el Molino.',
  openGraph: {
    title: 'Pacto Ciudadano por el Agua · Guardianes y Guardianas del Río',
    description:
      'Una solicitud minera se traslapa al 53% con las zonas que protegen el agua de Popayán. Firmar el Pacto Ciudadano por el Agua es exigir que se respete la ley.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'El agua no se negocia, se defiende' }],
    type: 'website',
  },
}

// Contador fresco sin JS del cliente (ISR: se refresca cada minuto).
export const revalidate = 60

export default async function PactoPage() {
  // Mientras la base de datos del Pacto no esté conectada, no se muestra un
  // formulario que no guardaría la firma: se ofrece el camino por correo.
  const registroActivo = pactoConfigurado()
  const firmas = registroActivo ? await contarFirmas() : null

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="relative isolate overflow-hidden bg-teal">
          <Image
            src="/images/hero-lineas.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-[0.12] mix-blend-screen"
          />
          <div className="mx-auto w-full max-w-[900px] px-6 py-16 text-surface md:px-10 md:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-surface/70">
              Pacto Ciudadano por el Agua
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl md:text-5xl">
              El agua de Popayán está en la mira. Es hora de exigir que se respete la ley.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-surface/85">
              La solicitud minera LBJ-11441 se traslapa en un{' '}
              <strong className="text-surface">{cifrasVeeduria.traslapeLBJ}%</strong> con las
              áreas de interés hídrico que la Alcaldía y el Acueducto reconocen para
              abastecer a la ciudad.
            </p>
            <p className="mt-2 text-sm text-surface/70">
              Fuente: {cifrasVeeduria.fuente}.
            </p>
            {firmas !== null && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 font-display text-xl text-surface">
                {firmas.toLocaleString('es-CO')} personas ya firmaron
              </p>
            )}
          </div>
        </header>

        <div className="mx-auto mt-10 w-full max-w-[900px] px-6 md:px-10">
          {registroActivo ? <PactoForm /> : <FirmaPorCorreo />}

          <section className="mt-10 rounded-2xl bg-mist p-6 md:p-8">
            <h2 className="text-xl">Lo que pide el Pacto</h2>
            <p className="mt-3 leading-relaxed text-forest">
              Que la ANM y la CRC verifiquen, polígono por polígono, la
              compatibilidad de las solicitudes mineras con el ordenamiento
              territorial y las zonas que protegen el agua —antes de seguir
              tramitándolas—, y que se evalúen los impactos acumulativos de los{' '}
              {cifrasVeeduria.titulosVigentes} títulos vigentes y las{' '}
              {cifrasVeeduria.solicitudesTramite} solicitudes en trámite como un
              solo conjunto, no una por una.
            </p>
            <p className="mt-3 text-sm text-ink-soft">
              Fundamento: Constitución art. 79-80 · Código de Minas art. 34-35 ·
              Sentencia SU-095 de 2018 · Acta de Concertación 001 de 2025.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
