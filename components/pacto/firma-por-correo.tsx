import Link from 'next/link'
import { Mail } from 'lucide-react'
import { EMAIL } from '@/lib/contacto'

const ASUNTO = 'Firma del Pacto Ciudadano por el Agua'
const CUERPO = ['Nombre completo:', 'Barrio o vereda:', '', 'Firmo el Pacto Ciudadano por el Agua de Popayán.'].join('\n')
const ENLACE = `mailto:${EMAIL}?subject=${encodeURIComponent(ASUNTO)}&body=${encodeURIComponent(CUERPO)}`

/**
 * Lo que ve quien entra a firmar mientras el registro en línea no está conectado
 * a la base de datos: la verdad (una firma enviada desde el formulario no
 * quedaría guardada) y un camino que sí cuenta, el correo oficial. En cuanto la
 * base de datos se conecta, app/pacto/page.tsx vuelve a mostrar el formulario.
 * No usa estado: sirve en el servidor.
 */
export function FirmaPorCorreo() {
  return (
    <section
      aria-labelledby="firma-correo-title"
      className="rounded-2xl border border-line bg-surface p-8 md:p-10"
    >
      <h2 id="firma-correo-title" className="text-2xl">
        Firmar el Pacto
      </h2>
      <p className="mt-3 leading-relaxed text-forest">
        El registro en línea de firmas no está activo en este momento: una firma enviada desde este
        formulario no quedaría guardada. Para que la firma cuente, enviar al correo oficial de la
        veeduría estos dos datos:
      </p>
      <ul className="mt-5 space-y-2 font-semibold text-forest">
        <li className="flex items-center gap-3">
          <span className="size-2 shrink-0 rounded-full bg-ember" aria-hidden="true" />
          Nombre completo
        </li>
        <li className="flex items-center gap-3">
          <span className="size-2 shrink-0 rounded-full bg-ember" aria-hidden="true" />
          Barrio o vereda
        </li>
      </ul>
      <a
        href={ENLACE}
        className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ember px-8 text-lg font-semibold text-surface transition-colors hover:bg-[#a83d0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember sm:w-auto"
      >
        <Mail className="size-5" aria-hidden="true" />
        Enviar la firma por correo
      </a>
      <p className="mt-4 text-sm leading-relaxed text-ink-soft">
        Correo de la veeduría:{' '}
        <a href={`mailto:${EMAIL}`} className="font-semibold text-teal underline-offset-2 hover:underline">
          {EMAIL}
        </a>
        . Los datos que llegan ahí se usan solo para contacto y seguimiento, y se pueden reservar o
        retirar (
        <Link href="/privacidad" className="font-semibold text-teal underline-offset-2 hover:underline">
          política de datos
        </Link>
        ).
      </p>
    </section>
  )
}
