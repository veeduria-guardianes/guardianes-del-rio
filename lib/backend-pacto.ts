/**
 * Backend del Pacto y de los contadores agregados — vía REST de Supabase
 * (fetch puro, SIN SDK ni dependencias npm nuevas).
 *
 * Variables de entorno (ver .env.example):
 *  - NEXT_PUBLIC_SUPABASE_URL:       URL del proyecto (se usa en cliente y servidor)
 *  - NEXT_PUBLIC_SUPABASE_ANON_KEY:  clave anónima (contadores públicos por RPC)
 *  - SUPABASE_SERVICE_KEY:           clave de servicio — SOLO servidor (insertar firmas)
 *
 * PRIVACIDAD: el correo JAMÁS sale del servidor en texto plano. La Server
 * Action calcula SHA-256(sal_aleatoria + correo) y solo eso se guarda.
 * El contador público es un COUNT agregado: nada individual es legible.
 * Si las variables no están configuradas, todo degrada con gracia
 * (modo sin persistencia: la web funciona igual).
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY ?? ''

export function pactoConfigurado(): boolean {
  return Boolean(SUPABASE_URL && ANON_KEY && SERVICE_KEY)
}

export function contadoresConfigurados(): boolean {
  return Boolean(SUPABASE_URL && ANON_KEY)
}

async function rpc(nombre: string, clave: string, body?: unknown): Promise<unknown> {
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nombre}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      Prefer: 'return=representation',
    },
    body: JSON.stringify(body ?? {}),
    cache: 'no-store',
  })
  if (!resp.ok) throw new Error(`rpc ${nombre}: ${resp.status}`)
  return resp.json()
}

/** Contador público de adhesiones (COUNT agregado, nada individual). */
export async function contarFirmas(): Promise<number | null> {
  if (!contadoresConfigurados()) return null
  try {
    const r = (await rpc('conteo_firmas', ANON_KEY)) as number
    return typeof r === 'number' ? r : null
  } catch {
    return null
  }
}

export type FirmaPacto = {
  nombre: string
  barrio: string
  correoHash: string
  sal: string
}

/** Inserta una firma (solo desde el servidor, con la clave de servicio). */
export async function guardarFirma(f: FirmaPacto): Promise<boolean> {
  if (!pactoConfigurado()) return false
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/firmas_pacto`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
      },
      body: JSON.stringify({ nombre: f.nombre, barrio: f.barrio, correo_hash: f.correoHash, sal: f.sal }),
    })
    return resp.ok
  } catch {
    return false
  }
}

/** Contador agregado por origen (?ref=) — llamada desde el cliente. */
export function endpointIncrementoRef(): string | null {
  if (!contadoresConfigurados()) return null
  return `${SUPABASE_URL}/rest/v1/rpc/incrementar_ref`
}

export function anonKey(): string {
  return ANON_KEY
}
