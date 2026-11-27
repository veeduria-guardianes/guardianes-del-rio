import { SITIO_DOMINIO } from '@/lib/sitio'
import type { Metadata } from 'next'
import { BadgeCheck, ShieldAlert, Users } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { CANALES_OFICIALES, EMAIL } from '@/lib/contacto'

export const metadata: Metadata = {
  title: 'Canales oficiales · Guardianes y Guardianas del Río',
  description:
    'Lista verificable de los canales oficiales de la veeduría. Un mensaje que venga de cualquier otro lado no es de la veeduría.',
}

export default function RedesPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenido" className="bg-paper pb-20 md:pb-28">
        <header className="mx-auto w-full max-w-[900px] px-6 pb-6 pt-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
            Verificar antes de creer
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">Canales oficiales de la veeduría</h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-soft">
            Estos son los únicos perfiles y canales de la veeduría. Esta página es
            la referencia permanente para comprobar un mensaje que dice venir
            de la veeduría.
          </p>
        </header>

        <div className="mx-auto w-full max-w-[900px] px-6 md:px-10">
          <ul className="grid gap-5">
            {CANALES_OFICIALES.map((c) => (
              <li key={c.nombre} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-6">
                <span className={`grid size-12 shrink-0 place-items-center rounded-full ${c.estado === 'verificado' ? 'bg-mist text-teal' : 'bg-paper text-ink-soft'}`}>
                  <BadgeCheck className="size-6" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg">{c.nombre}</h2>
                  <p className="text-sm text-ink-soft">{c.detalle}</p>
                </div>
                {c.estado === 'verificado' && c.href.startsWith('http') ? (
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center rounded-full bg-ember px-5 text-sm font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
                  >
                    Abrir
                  </a>
                ) : (
                  <span className="rounded-full bg-peach/40 px-4 py-1.5 text-sm font-semibold text-forest">
                    {c.estado === 'proximo' ? 'Todavía no abierto' : 'Uso interno de la veeduría'}
                  </span>
                )}
              </li>
            ))}
            <li className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist text-teal">
                <Users className="size-6" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg">Correo oficial</h2>
                <p className="text-sm text-ink-soft">Para peticiones, reportes, datos y colaboración</p>
              </div>
              <a
                href={`mailto:${EMAIL}`}
                className="text-sm font-semibold text-teal underline-offset-4 hover:underline"
              >
                {EMAIL}
              </a>
            </li>
          </ul>

          <section className="mt-10 rounded-2xl border-2 border-ember/50 bg-surface p-6 md:p-8" role="alert">
            <h2 className="flex items-center gap-2 text-2xl text-forest">
              <ShieldAlert className="size-6 text-ember" strokeWidth={1.75} aria-hidden="true" />
              Un mensaje que dice venir de la veeduría desde otra cuenta no es de la veeduría
            </h2>
            <p className="mt-3 leading-relaxed text-ink-soft">
              La veeduría se comunica únicamente por los canales listados
              arriba. Un mensaje por WhatsApp, Facebook o cualquier
              red <strong>desde una cuenta que no está aquí</strong> es una
              suplantación: no se comparten datos, no se abren sus enlaces y
              se reporta al correo oficial.
            </p>
            <p className="mt-3 text-sm font-medium text-teal">
              La referencia permanente está en esta página: {SITIO_DOMINIO}/redes
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
