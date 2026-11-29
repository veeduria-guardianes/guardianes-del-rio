import Image from 'next/image'
import Link from 'next/link'
import { Logo } from '@/components/site/logo'
import { FACEBOOK } from '@/lib/contacto'

const menu = [
  { href: '/mapa', label: 'Mapa del Agua' },
  { href: '/concesiones', label: 'Pretensiones mineras' },
  { href: '/evidencia', label: 'La evidencia' },
  { href: '/exigimos', label: 'Lo que exige la veeduría' },
  { href: '/pacto', label: 'Pacto por el Agua' },
  { href: '/galeria', label: 'Galería' },
  { href: '/#noticias', label: 'Noticias' },
  { href: '/quienes-somos', label: 'Quién es la veeduría' },
  { href: '/sumate', label: 'Participar' },
]

// Canales oficiales + páginas de transparencia (ver /redes).
const redes = [
  { href: '/redes', label: 'Canales oficiales' },
  { href: FACEBOOK, label: 'Facebook', externa: true },
  { href: '/privacidad', label: 'Privacidad' },
]

export function SiteFooter() {
  return (
    <footer id="quienes-somos" className="relative scroll-mt-4 overflow-hidden bg-forest text-surface print:hidden">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-6 pb-36 pt-16 md:grid-cols-[3fr_2fr_2fr] md:px-10">
        <div>
          <Logo size={88} />
          <p className="mt-5 max-w-sm font-display text-xl leading-snug">
            Veeduría Ambiental Guardianes y Guardianas de los Ríos Cauca, Las Piedras, Molino y Pisojé
          </p>
          <p className="mt-3 text-sm text-surface/75">Popayán, Cauca — Ley 850 de 2003</p>
          {/* Cierre institucional (asesoría jurídica preventiva): qué es este
              portal, qué no es, y el respeto por la autonomía de los actores. */}
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-surface/60">
            La información geográfica, las cifras y los análisis de este portal corresponden al
            ejercicio de veeduría ciudadana bajo la Ley 850 de 2003, a partir de fuentes públicas
            consultadas en las fechas indicadas: no constituyen decisiones administrativas ni
            judiciales. La visualización de territorios indígenas o comunitarios es informativa y
            no implica vocería ni representación de sus autoridades. Una solicitud minera en
            trámite no equivale a una explotación autorizada ni a un permiso ambiental vigente.
            Si nos escribes, tus datos se emplean solo para contacto y seguimiento ciudadano, y
            puedes pedir reserva de tu identidad (
            <Link href="/privacidad" className="underline underline-offset-2 hover:text-surface">
              política de datos
            </Link>
            ).
          </p>
        </div>

        <nav aria-label="Pie de página">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-surface/60">
            Sitio
          </p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {menu.map((item) => (
              <li key={item.href + item.label}>
                <Link href={item.href} className="text-surface/85 hover:text-surface hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm">
          <p className="text-surface/75">Correo de la veeduría</p>
          {/* TODO: correo real de la veeduría */}
          <a
            href="mailto:veeduriaguardianesdelriocauca@gmail.com"
            className="mt-1 inline-block font-semibold underline-offset-4 hover:underline"
          >
            veeduriaguardianesdelriocauca@gmail.com
          </a>
          <p className="mt-5 text-surface/75">Redes y privacidad</p>
          <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-2">
            {redes.map((red) => (
              <li key={red.label}>
                {'externa' in red && red.externa ? (
                  <a
                    href={red.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-surface/85 hover:text-surface hover:underline"
                  >
                    {red.label}
                  </a>
                ) : (
                  <Link href={red.href} className="text-surface/85 hover:text-surface hover:underline">
                    {red.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cierre del sitio: la mata de maíz verde a la izquierda (un poco más
          grande que el venado, protagonista vegetal del final) y el venado a
          la derecha (gráfica complementaria oficial, lima sobre verde bosque). */}
      <Image
        src="/identidad/motivos/mata-maiz-lima.png"
        alt=""
        width={240}
        height={240}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-6 hidden h-36 w-36 object-contain opacity-80 md:block lg:h-52 lg:w-52"
      />
      <Image
        src="/identidad/motivos/venado-lima.png"
        alt=""
        width={224}
        height={224}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 right-6 hidden h-32 w-32 object-contain opacity-95 md:block lg:h-44 lg:w-44"
      />

      {/* (La franja de ríos del pie se retiró; se reubicará cuando el equipo
          defina su lugar.) */}
    </footer>
  )
}
