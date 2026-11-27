/**
 * LA DIRECCIÓN DEL SITIO — el único lugar donde vive el dominio.
 *
 * El dominio anterior (guardianesdelrio.org) ya no es de la veeduría: ninguna
 * página, mapa del sitio, código QR ni texto para compartir debe escribirlo a
 * mano. Si el dominio vuelve a cambiar, se cambia aquí y nada más.
 * (El correo de contacto sí se conserva: vive en lib/contacto.ts.)
 */

/** El dominio tal como se escribe y se dice: el de los stickers, las tarjetas y las láminas. */
export const SITIO_DOMINIO = 'somoselrio.org'

/**
 * La dirección que responde directamente. En Vercel la principal es la de www
 * y `somoselrio.org` sin www redirige a ella (308), así que el mapa del sitio,
 * robots, el canal de noticias y los enlaces para compartir van con www para
 * no pasar por esa redirección.
 */
export const SITIO_URL = 'https://www.somoselrio.org'
