import Image from 'next/image'
import Link from 'next/link'
import { noticiasFeed, type Noticia } from '@/lib/noticias-data'

/**
 * Sección «Últimas noticias» de la portada. Sale de lib/noticias-data.ts; la
 * primera va destacada, con su miniatura y sus claves. Cada tarjeta lleva a la
 * noticia o a la página que le corresponda (el acta de 2025 tiene página propia).
 * Las que aún no tienen fecha verificada no la muestran, y las que no llevan a
 * ninguna página son tarjetas de aviso con su pie («Boletín de la veeduría»).
 */
const fechaLarga = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

/** «CATEGORÍA · 27 de noviembre de 2026», o solo la categoría si no hay fecha verificada. */
const rotulo = (item: Noticia) => [item.categoria, item.fecha && fechaLarga(item.fecha)].filter(Boolean).join(' · ')

const ENLACE = 'mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-teal'
const ROTULO = 'text-xs font-bold uppercase tracking-wider text-teal'

function Destacada({ item }: { item: Noticia }) {
  return (
    <li className="md:col-span-3">
      <Link
        href={item.enlace ?? `/noticias/${item.slug}`}
        className="group grid h-full gap-6 rounded-2xl bg-surface p-6 transition-shadow hover:shadow-md md:grid-cols-[minmax(0,300px)_1fr] md:gap-8 md:p-8"
      >
        {item.imagen && (
          <span className="block aspect-[640/534] overflow-hidden rounded-xl border border-line">
            <Image
              src={item.imagen.src}
              width={item.imagen.ancho}
              height={item.imagen.alto}
              alt={item.imagen.alt}
              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </span>
        )}
        <div className="flex flex-col">
          <span className={ROTULO}>{rotulo(item)}</span>
          <h3 className="mt-3 font-sans text-2xl leading-snug md:text-3xl">{item.titulo}</h3>
          {item.resumen && <span className="mt-3 leading-relaxed text-ink-soft">{item.resumen}</span>}
          {item.claves && (
            <span className="mt-4 flex flex-wrap gap-2">
              {item.claves.map((clave) => (
                <span
                  key={clave}
                  className="rounded-full border border-teal/25 bg-mist px-3 py-1 text-xs font-semibold text-forest"
                >
                  {clave}
                </span>
              ))}
            </span>
          )}
          <span className={ENLACE}>
            {item.enlaceTexto ?? 'Leer la noticia'}
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </li>
  )
}

function Tarjeta({ item }: { item: Noticia }) {
  if (item.soloTarjeta) {
    return (
      <li>
        <article className="flex h-full flex-col rounded-2xl bg-surface p-7">
          <span className={ROTULO}>{rotulo(item)}</span>
          <h3 className="mt-3 font-sans text-xl leading-snug">{item.titulo}</h3>
          <span className="mt-auto pt-6 text-sm text-ink-soft">{item.etiqueta}</span>
        </article>
      </li>
    )
  }
  return (
    <li>
      <Link
        href={item.enlace ?? `/noticias/${item.slug}`}
        className="flex h-full flex-col rounded-2xl bg-surface p-7 transition-shadow hover:shadow-md"
      >
        <span className={ROTULO}>{rotulo(item)}</span>
        <h3 className="mt-3 font-sans text-xl leading-snug">{item.titulo}</h3>
        <span className={ENLACE}>
          {item.enlaceTexto ?? 'Leer la noticia'}
          <span aria-hidden="true">→</span>
        </span>
      </Link>
    </li>
  )
}

export function News() {
  return (
    <section
      id="noticias"
      aria-labelledby="noticias-title"
      className="relative isolate scroll-mt-4 overflow-hidden bg-mist py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
        <h2 id="noticias-title" className="text-4xl md:text-5xl">
          Últimas noticias
        </h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {noticiasFeed.map((item, i) =>
            i === 0 && item.imagen ? <Destacada key={item.slug} item={item} /> : <Tarjeta key={item.slug} item={item} />,
          )}
        </ul>
      </div>
    </section>
  )
}
