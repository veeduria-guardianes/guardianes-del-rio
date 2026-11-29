'use client'

import { SITIO_DOMINIO } from '@/lib/sitio'
import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Check, Copy, Download, Lock } from 'lucide-react'
import { adherirPacto, type EstadoPacto } from '@/app/pacto/actions'

const estadoInicial: EstadoPacto = { status: 'idle' }

const MENSAJE_WHATSAPP = `El agua de Popayán está en la mira: hay solicitudes mineras sobre las cuencas que abastecen a la ciudad.
El Pacto Ciudadano por el Agua reúne firmas para exigir que se respete la ley.
Firmar toma un minuto 👉 ${SITIO_DOMINIO}/pacto`

export function PactoForm() {
  const [estado, accion, pendiente] = useActionState(adherirPacto, estadoInicial)
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    await navigator.clipboard.writeText(MENSAJE_WHATSAPP)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  if (estado.status === 'exito') {
    return (
      <div className="rounded-2xl border-2 border-teal/40 bg-surface p-8 text-center shadow-sm md:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-mist text-teal">
          <Check className="size-7" strokeWidth={2} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-3xl">¡Gracias{estado.nombre ? `, ${estado.nombre}` : ''}!</h2>
        <p className="mt-2 text-lg text-ink-soft">
          El nombre se suma a la protección del Pisojé y el Molino.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href="/documentos/derecho-de-peticion-plantilla.pdf"
            download
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
          >
            <Download className="size-5" aria-hidden="true" />
            Descargar el derecho de petición
          </a>
          <button
            type="button"
            onClick={copiar}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-teal px-6 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
          >
            {copiado ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
            {copiado ? '¡Copiado!' : 'Copiar el mensaje para WhatsApp'}
          </button>
        </div>
        <p className="mx-auto mt-6 max-w-md whitespace-pre-line rounded-xl bg-paper p-4 text-left text-sm italic leading-relaxed text-ink-soft">
          {MENSAJE_WHATSAPP}
        </p>
      </div>
    )
  }

  const errores: Partial<Record<'nombre' | 'correo' | 'barrio', string>> =
    estado.status === 'error' ? (estado.errores ?? {}) : {}
  const valores: Partial<Record<'nombre' | 'correo' | 'barrio', string>> =
    estado.status === 'error' ? (estado.valores ?? {}) : {}
  const campo =
    'mt-2 block w-full rounded-lg border border-line bg-paper/40 px-4 py-3 text-base text-forest placeholder:text-ink-soft/60 focus:border-teal focus:bg-surface focus:outline-none focus:ring-2 focus:ring-teal/25 aria-[invalid=true]:border-ember'

  return (
    <form action={accion} noValidate className="rounded-2xl border border-line bg-surface p-8 md:p-10">
      <h2 className="text-2xl">Firmar el Pacto</h2>
      <p className="mt-1 text-ink-soft">Tarda menos de un minuto. Solo 3 datos.</p>

      {estado.status === 'error' && estado.mensaje && (
        <p role="alert" className="mt-6 rounded-lg bg-peach/30 px-4 py-3 text-sm font-medium text-forest">
          {estado.mensaje}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-5">
        <div>
          <label htmlFor="nombre" className="font-semibold text-forest">Nombre completo</label>
          <input id="nombre" name="nombre" type="text" autoComplete="name" required
            defaultValue={valores.nombre} aria-invalid={Boolean(errores.nombre)}
            aria-describedby={errores.nombre ? 'err-nombre' : undefined} className={campo} />
          {errores.nombre && <p id="err-nombre" className="mt-1.5 text-sm font-medium text-[#b84a12]">{errores.nombre}</p>}
        </div>
        <div>
          <label htmlFor="correo" className="font-semibold text-forest">Correo</label>
          <input id="correo" name="correo" type="email" inputMode="email" autoComplete="email" required
            defaultValue={valores.correo} aria-invalid={Boolean(errores.correo)}
            aria-describedby={errores.correo ? 'err-correo' : undefined} className={campo} />
          {errores.correo && <p id="err-correo" className="mt-1.5 text-sm font-medium text-[#b84a12]">{errores.correo}</p>}
          <p className="mt-1.5 text-xs text-ink-soft">
            El correo se protege con cifrado: nunca se guarda ni se publica tal cual.{' '}
            <Link href="/privacidad" className="font-semibold text-teal underline-offset-2 hover:underline">
              Ver política
            </Link>
          </p>
        </div>
        <div>
          <label htmlFor="barrio" className="font-semibold text-forest">Barrio o vereda</label>
          <input id="barrio" name="barrio" type="text" required
            defaultValue={valores.barrio} aria-invalid={Boolean(errores.barrio)}
            aria-describedby={errores.barrio ? 'err-barrio' : undefined}
            placeholder="Ej. Ciudad Jardín, vereda Santa Bárbara…" className={campo} />
          {errores.barrio && <p id="err-barrio" className="mt-1.5 text-sm font-medium text-[#b84a12]">{errores.barrio}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={pendiente}
        className="mt-8 inline-flex h-14 w-full items-center justify-center rounded-full bg-ember px-8 text-lg font-semibold text-surface transition-colors hover:bg-[#a83d0e] disabled:opacity-70 sm:w-auto"
      >
        {pendiente ? 'Sumando la firma…' : 'Firmar el Pacto'}
      </button>

      <p className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
        <Lock className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        Sin cookies, sin rastreadores. El correo se guarda cifrado (SHA-256) y el
        nombre solo se cuenta en el total público. Puedes pedir reserva de tu
        identidad o retirar tu firma cuando quieras.
      </p>
    </form>
  )
}
