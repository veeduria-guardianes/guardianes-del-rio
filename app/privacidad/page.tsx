import type { Metadata } from 'next'
import { Eye, Lock, ShieldCheck, Trash2 } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { EMAIL } from '@/lib/contacto'

export const metadata: Metadata = {
  title: 'Privacidad · Guardianes y Guardianas del Río',
  description:
    'Qué datos guarda la veeduría, cómo los protege y cómo ejercer el derecho al olvido. Sin cookies, sin rastreadores, sin venta de datos.',
  robots: { index: true },
}

const bloques = [
  {
    icono: Eye,
    titulo: 'Qué se guarda',
    texto:
      'Solo lo mínimo: el nombre, el barrio o vereda y el correo cifrado cuando una persona firma el Pacto Ciudadano por el Agua en línea; los datos que cada persona decide incluir cuando escribe al correo oficial; y los reportes que se envían de manera voluntaria. Nada más.',
  },
  {
    icono: Lock,
    titulo: 'Cómo se protege',
    texto:
      'En el formulario en línea el correo nunca se guarda tal cual: se cifra con sal aleatoria y SHA-256 antes de salir del servidor. Lo que llega al correo oficial se usa solo para contacto y seguimiento ciudadano. La veeduría no vende ni cede datos y no usa publicidad ni rastreadores — cualquier escáner de rastreadores da cero.',
  },
  {
    icono: Trash2,
    titulo: 'Derecho al olvido',
    texto:
      'Con una solicitud al correo oficial, la veeduría borra todos los datos en máximo 15 días hábiles (Ley 1581 de 2012). Sin preguntas: se pide, se borra.',
  },
  {
    icono: ShieldCheck,
    titulo: 'Quién responde',
    texto:
      'Responsable del tratamiento y canal de datos (habeas data): la Veeduría Ambiental Guardianes y Guardianas de los Ríos Cauca, Las Piedras, Molino y Pisojé, a través de su correo oficial.',
  },
]

export default function PrivacidadPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[900px] px-6 pb-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Transparencia
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">La privacidad, en claro</h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            Una sola pantalla, sin letra pequeña. Cómo trata la veeduría los pocos datos
            que recibe.
          </p>
        </header>

        <div className="mx-auto w-full max-w-[900px] px-6 md:px-10">
          <ul className="grid gap-5 sm:grid-cols-2">
            {bloques.map(({ icono: Icono, titulo, texto }) => (
              <li key={titulo} className="flex flex-col rounded-2xl border border-line bg-surface p-6">
                <span className="grid size-11 place-items-center rounded-full bg-mist text-teal">
                  <Icono className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-xl">{titulo}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{texto}</p>
              </li>
            ))}
          </ul>

          <section className="mt-8 rounded-2xl border-2 border-teal/30 bg-mist p-6 md:p-8">
            <h2 className="text-2xl">La ubicación en «Qué tan cerca está la minería»</h2>
            <p className="mt-3 leading-relaxed text-forest">
              En la página de proximidad, la ubicación se calcula{' '}
              <strong>solo dentro del navegador</strong>: nunca se guarda, nunca
              se envía a ningún servidor, nunca se registra. Se puede comprobar en
              la pestaña de red del navegador mientras se usa.
            </p>
          </section>

          <section className="mt-8 rounded-2xl bg-surface p-6 text-center md:p-8">
            <p className="text-ink-soft">Canal oficial de la veeduría:</p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-2 inline-block font-display text-xl text-teal underline-offset-4 hover:underline"
            >
              {EMAIL}
            </a>
            <p className="mt-3 text-sm text-ink-soft">
              Para ejercer acceso, corrección o borrado de los datos, este es el canal.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
