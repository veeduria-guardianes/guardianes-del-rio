'use server'

import { guardarFirma, pactoConfigurado } from '@/lib/backend-pacto'

export type EstadoPacto =
  | { status: 'idle' }
  | { status: 'error'; mensaje: string; errores?: Partial<Record<'nombre' | 'correo' | 'barrio', string>>; valores?: { nombre: string; correo: string; barrio: string } }
  | { status: 'exito'; nombre: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** SHA-256(sal + correo) con Web Crypto del servidor — el correo en texto
 *  plano nunca sale de esta función. La sal es aleatoria por firma. */
async function hashearCorreo(correo: string): Promise<{ hash: string; sal: string }> {
  const sal = crypto.randomUUID().replace(/-/g, '')
  const dato = new TextEncoder().encode(sal + correo.trim().toLowerCase())
  const digest = await crypto.subtle.digest('SHA-256', dato)
  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return { hash, sal }
}

export async function adherirPacto(
  _prev: EstadoPacto,
  formData: FormData,
): Promise<EstadoPacto> {
  const nombre = String(formData.get('nombre') ?? '').trim().slice(0, 120)
  const correo = String(formData.get('correo') ?? '').trim().slice(0, 160)
  const barrio = String(formData.get('barrio') ?? '').trim().slice(0, 120)

  const errores: Partial<Record<'nombre' | 'correo' | 'barrio', string>> = {}
  if (nombre.length < 3) errores.nombre = 'Falta el nombre completo.'
  if (!EMAIL_RE.test(correo)) errores.correo = 'El correo no es válido.'
  if (barrio.length < 2) errores.barrio = 'Falta el barrio o la vereda.'
  if (Object.keys(errores).length > 0) {
    return {
      status: 'error',
      mensaje: 'Faltan datos en los campos marcados.',
      errores,
      valores: { nombre, correo, barrio },
    }
  }

  // Sin base de datos conectada la firma no se guardaría: se dice, y no se
  // devuelve un «gracias» falso. La página, en ese caso, ya muestra el camino
  // por correo (components/pacto/firma-por-correo.tsx).
  if (!pactoConfigurado()) {
    return {
      status: 'error',
      mensaje:
        'El registro en línea de firmas no está activo: la firma no quedó guardada. Para que cuente, enviarla al correo oficial de la veeduría.',
      valores: { nombre, correo, barrio },
    }
  }

  const { hash, sal } = await hashearCorreo(correo)
  const ok = await guardarFirma({ nombre, barrio, correoHash: hash, sal })
  if (!ok) {
    return {
      status: 'error',
      mensaje:
        'La firma no se pudo registrar ahora. Se puede intentar de nuevo en unos minutos.',
      valores: { nombre, correo, barrio },
    }
  }

  return { status: 'exito', nombre: conMayusculaInicial(nombre.split(/\s+/)[0]) }
}

/** El primer nombre como lo escribió la persona, solo con la inicial en mayúscula. */
function conMayusculaInicial(palabra: string): string {
  return palabra ? palabra.charAt(0).toUpperCase() + palabra.slice(1) : palabra
}
