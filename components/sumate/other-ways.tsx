import { SITIO_URL } from '@/lib/sitio'
import { ArrowUpRight, Megaphone, MessageCircle, Search } from 'lucide-react'
import { EMAIL, NUM_WHATSAPP, enlaceWhatsApp } from '@/lib/contacto'

const ways = [
  {
    icon: MessageCircle,
    title: 'Compartir el sitio por WhatsApp',
    text: 'El mapa del agua, listo para enviar a la familia y a los grupos de la vereda.',
    cta: 'Compartir',
    href: `https://wa.me/?text=${encodeURIComponent(
      `Qué títulos mineros hay cerca de los ríos que abastecen a Popayán: ${SITIO_URL}/mapa`,
    )}`,
  },
  {
    icon: Megaphone,
    title: 'Invitar a la veeduría a una asamblea',
    text: 'La veeduría lleva la información a la junta de acción comunal o al acueducto que la invite.',
    cta: 'Proponer una fecha',
    href: enlaceWhatsApp('Hola, quiero invitar a la veeduría a una asamblea en mi comunidad.', `mailto:${EMAIL}?subject=${encodeURIComponent('Invitación a una asamblea')}`),
  },
  {
    icon: Search,
    title: 'Reportar un hallazgo',
    text: 'Maquinaria, vertimientos o cambios en el río: el reporte se envía con una foto.',
    cta: 'Enviar reporte',
    href: enlaceWhatsApp('Hola, quiero reportar un hallazgo en el territorio.', `mailto:${EMAIL}?subject=${encodeURIComponent('Reporte de un hallazgo en el territorio')}`),
  },
]

export function OtherWays() {
  return (
    <section aria-labelledby="otras-formas" className="bg-mist py-16 md:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
        <h2 id="otras-formas" className="text-3xl">
          Otras formas de apoyar
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {ways.map(({ icon: Icon, title, text, cta, href }) => (
            <li key={title}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-4 rounded-2xl border border-teal/15 bg-surface p-6 transition-colors hover:border-teal/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              >
                <Icon className="size-7 text-teal" strokeWidth={1.5} aria-hidden="true" />
                <span className="flex flex-col gap-1.5">
                  <span className="font-display text-xl text-forest">{title}</span>
                  <span className="text-ink-soft">{text}</span>
                </span>
                <span className="mt-auto inline-flex items-center gap-1.5 font-semibold text-teal">
                  {cta}
                  <ArrowUpRight
                    className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{NUM_WHATSAPP ? '(se abre WhatsApp)' : '(se abre el correo)'}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
