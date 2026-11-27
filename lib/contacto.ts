/**
 * Contacto oficial de la veeduría — ÚNICO lugar donde cambiar los enlaces.
 *
 *  - CANAL_WHATSAPP: el canal oficial de WhatsApp («SOMOS EL RIO: Popayán
 *    defiende el Agua»). Es un canal público de anuncios: nunca un número
 *    personal. La variable de entorno NEXT_PUBLIC_WHATSAPP_CANAL, si se
 *    define, tiene prioridad (por si el canal cambia de dirección).
 *  - NUM_WHATSAPP (opcional, NEXT_PUBLIC_WHATSAPP_NUM): número wa.me SOLO si el
 *    equipo decide recibir mensajes, para prellenar textos (por ejemplo,
 *    reportes). wa.me admite ?text=; los enlaces de canal no.
 */

/** Canal oficial de WhatsApp de la veeduría: «SOMOS EL RIO: Popayán defiende el Agua». */
export const CANAL_WHATSAPP: string | null =
  process.env.NEXT_PUBLIC_WHATSAPP_CANAL?.trim() || 'https://whatsapp.com/channel/0029VbDrpAnGU3BGJmzL9913'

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
    nombre: 'Canal de WhatsApp «SOMOS EL RIO: Popayán defiende el Agua»',
    href: CANAL_WHATSAPP ?? '/redes',
    detalle: CANAL_WHATSAPP
      ? 'Canal institucional de anuncios y alertas'
      : 'Todavía no abierto — la veeduría lo anunciará por su página de Facebook',
    estado: CANAL_WHATSAPP ? ('verificado' as const) : ('proximo' as const),
  },
]
