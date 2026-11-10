/**
 * Contacto oficial de la veeduría — ÚNICO lugar donde cambiar los enlaces.
 *
 * CONFIGURACIÓN (variables de entorno, ver .env.example):
 *  - NEXT_PUBLIC_WHATSAPP_CANAL: enlace del Canal institucional de WhatsApp
 *    (https://chat.whatsapp.com/…). NUNCA un número personal.
 *    Mientras esté vacío, el botón flotante enlaza a /redes con
 *    «Canal próximamente» y los CTAS contextuales degradan a /sumate.
 *  - NEXT_PUBLIC_WHATSAPP_NUM: número wa.me del canal (57XXXXXXXXXX) — SOLO
 *    si el canal lo permite, para poder prellenar textos contextuales
 *    (ej. reportes). wa.me soporta ?text=; los enlaces de canal no.
 *
 * PENDIENTE (comité de comunicaciones): crear el Canal institucional y
 * pegar el enlace en la variable de entorno en Vercel. Con eso el botón
 * flotante pasa de «próximamente» a «únete al canal» automáticamente.
 */

/** Enlace del canal institucional (vacío = aún no existe). */
export const CANAL_WHATSAPP: string | null =
  process.env.NEXT_PUBLIC_WHATSAPP_CANAL?.trim() || null

/** Número wa.me para mensajes prellenados (vacío = sin prellenado). */
export const NUM_WHATSAPP: string | null =
  process.env.NEXT_PUBLIC_WHATSAPP_NUM?.trim() || null

/** Enlace de WhatsApp contextual. Si hay número, prellena el mensaje; si no,
 *  degrada a la ruta alternativa (por defecto /sumate). */
export function enlaceWhatsApp(mensaje: string, alternativa = '/sumate'): string {
  if (NUM_WHATSAPP) {
    return `https://wa.me/${NUM_WHATSAPP}?text=${encodeURIComponent(mensaje)}`
  }
  return alternativa
}

export const EMAIL = 'veeduriaguardianesdelriocauca@gmail.com'

/** Página oficial de Facebook de la veeduría. */
export const FACEBOOK = 'https://www.facebook.com/profile.php?id=61594695573204'

/** Canales oficiales verificables (página /redes). */
export const CANALES_OFICIALES = [
  {
    nombre: 'Facebook',
    href: FACEBOOK,
    detalle: 'Página oficial de la veeduría',
    estado: 'verificado' as const,
  },
  {
    nombre: 'Canal de WhatsApp «Guardianes del agua»',
    href: CANAL_WHATSAPP ?? '/redes',
    detalle: CANAL_WHATSAPP
      ? 'Canal institucional de anuncios y alertas'
      : 'En creación — lo anunciaremos por Facebook',
    estado: CANAL_WHATSAPP ? ('verificado' as const) : ('proximo' as const),
  },
]
