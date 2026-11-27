'use client'

import { SITIO_DOMINIO } from '@/lib/sitio'
import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Download, ExternalLink, HandHeart, ImagePlus, Printer, Search, Users } from 'lucide-react'
import { CATEGORIAS, buscar, type Pieza } from '@/lib/galeria-data'

export function GaleriaApp() {
  const [consulta, setConsulta] = useState('')
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(null)

  const resultados = useMemo(() => {
    let r = buscar(consulta)
    if (categoriaActiva) r = r.filter((p) => p.categoria === categoriaActiva)
    return r
  }, [consulta, categoriaActiva])

  const totalPorCategoria = useMemo(() => {
    const m: Record<string, number> = {}
    for (const p of buscar(consulta)) m[p.categoria] = (m[p.categoria] ?? 0) + 1
    return m
  }, [consulta])

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
      {/* ── Buscador ── */}
      <div className="sticky top-20 z-30 -mx-6 bg-paper/95 px-6 py-4 backdrop-blur md:-mx-10 md:px-10">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
          <label htmlFor="buscar-galeria" className="sr-only">Buscar en la galería</label>
          <input
            id="buscar-galeria"
            type="search"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            placeholder="Buscar por nombre: venado, café, lámina, QR…"
            className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-base text-forest placeholder:text-ink-soft/70 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoriaActiva(null)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
              categoriaActiva === null
                ? 'border-teal bg-teal text-surface'
                : 'border-line text-forest hover:border-teal hover:text-teal'
            }`}
          >
            Todo ({buscar(consulta).length})
          </button>
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoriaActiva(categoriaActiva === c.id ? null : c.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                categoriaActiva === c.id
                  ? 'border-teal bg-teal text-surface'
                  : 'border-line text-forest hover:border-teal hover:text-teal'
              }`}
            >
              {c.icono} {c.titulo} ({totalPorCategoria[c.id] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* ── Bloque 1: Stickers WhatsApp (próximamente) ── */}
      {(!categoriaActiva || categoriaActiva === 'sticker-wa') && (
        <section aria-labelledby="stickers-wa" className="mt-8 rounded-2xl border border-line bg-mist p-6 md:p-8">
          <h2 id="stickers-wa" className="flex items-center gap-2 text-2xl">
            <Users className="size-6 text-teal" aria-hidden="true" />
            Stickers de WhatsApp
          </h2>
          <p className="mt-2 text-ink-soft">
            Packs de 8–12 stickers estilo linograbado: especies, frases fuerza
            y datos en versión visual.
          </p>
          <div className="mt-4 flex flex-col gap-3 rounded-xl bg-surface p-5 text-sm text-ink-soft">
            <p className="font-semibold text-forest">Cómo se agregan (el paquete aún no está disponible):</p>
            <ol className="ml-4 list-decimal space-y-1">
              <li><strong>Android:</strong> descargar el paquete → abrir WhatsApp → pegar como sticker desde la galería (Android 14 o posterior lo permite; con versiones anteriores hace falta la app «Sticker Maker»)</li>
              <li><strong>iPhone:</strong> descargar → abrir WhatsApp → tocar + en stickers → importar desde Fotos</li>
            </ol>
          </div>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-peach/40 px-4 py-2 text-sm font-semibold text-forest">
            <HandHeart className="size-4" aria-hidden="true" />
            El paquete de stickers aún no está disponible
          </p>
        </section>
      )}

      {/* ── Bloque 2: Stickers para imprimir ── */}
      {(!categoriaActiva || categoriaActiva === 'sticker-imprimir') && (
        <section aria-labelledby="stickers-imprimir" className="mt-8 rounded-2xl border border-line bg-mist p-6 md:p-8">
          <h2 id="stickers-imprimir" className="flex items-center gap-2 text-2xl">
            <Printer className="size-6 text-teal" aria-hidden="true" />
            Stickers para imprimir
          </h2>
          <p className="mt-2 text-ink-soft">
            Hojas PDF A4 previstas, con círculos de 5–8 cm para cascos, PCs y cuadernos
            y con versión fotocopiable en blanco y negro.
          </p>
          <div className="mt-4 flex flex-col gap-3 rounded-xl bg-surface p-5 text-sm text-ink-soft">
            <p className="font-semibold text-forest">El QR para incluir en cualquier impresión:</p>
            <div className="flex flex-wrap items-center gap-6">
              <Image
                src="/galeria/qr-sticker.png"
                alt={`Código QR que lleva a ${SITIO_DOMINIO}`}
                width={120}
                height={120}
                className="rounded-lg border border-line"
              />
              <div className="text-sm">
                <p className="font-semibold text-forest">URL: {SITIO_DOMINIO}?ref=sticker</p>
                <p className="mt-1 text-ink-soft">Dirección estable: las impresiones antiguas nunca dejan de funcionar.</p>
                <p className="mt-1 text-ink-soft">Lleva su margen blanco · tamaño mínimo 2×2 cm.</p>
                <a
                  href="/galeria/qr-sticker.png"
                  download
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold text-teal hover:underline"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Descargar QR (PNG 600×600)
                </a>
              </div>
            </div>
          </div>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-peach/40 px-4 py-2 text-sm font-semibold text-forest">
            <Printer className="size-4" aria-hidden="true" />
            Las hojas A4 con stickers aún no están disponibles — el QR ya se puede usar
          </p>
        </section>
      )}

      {/* ── Bloque 3: Láminas y coleccionables (resultados) ── */}
      {(!categoriaActiva || categoriaActiva === 'lamina' || categoriaActiva === 'coleccionable') && resultados.length > 0 && (
        <section aria-labelledby="galeria-resultados" className="mt-8">
          <h2 id="galeria-resultados" className="flex items-center gap-2 text-2xl">
            <ImagePlus className="size-6 text-teal" aria-hidden="true" />
            {consulta ? `Resultados para «${consulta}»` : categoriaActiva === 'coleccionable' ? 'Serie coleccionable' : 'Láminas informativas'}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {resultados.length} pieza{resultados.length !== 1 ? 's' : ''} · descarga libre, sin registro
          </p>

          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resultados.map((p) => (
              <TarjetaPieza key={p.id} pieza={p} />
            ))}
          </ul>
        </section>
      )}

      {/* ── Bloque 4: Convocatoria a ilustradores ── */}
      <section aria-labelledby="convocatoria" className="mt-12 rounded-2xl border-2 border-teal/30 bg-mist p-6 md:p-10">
        <h2 id="convocatoria" className="flex items-center gap-2 text-2xl">
          <Users className="size-6 text-teal" aria-hidden="true" />
          Convocatoria permanente a ilustradores e ilustradoras
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl bg-surface p-5">
            <h3 className="font-sans text-lg font-semibold text-forest">Cómo enviar un aporte</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
              <li>• Formato: PNG con fondo transparente, mínimo 800×800 px</li>
              <li>• Estilo: línea continua (linograbado andino)</li>
              <li>• Paleta: la oficial de la veeduría</li>
              <li>• Correo: <a href="mailto:veeduriaguardianesdelriocauca@gmail.com" className="font-semibold text-teal hover:underline">veeduriaguardianesdelriocauca@gmail.com</a></li>
            </ul>
          </div>
          <div className="rounded-xl bg-surface p-5">
            <h3 className="font-sans text-lg font-semibold text-forest">Licencia</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              <strong>CC BY-NC-ND</strong> (Atribución — No Comercial — Sin
              Derivadas). Uso libre con atribución, sin fines comerciales,
              sin modificaciones. Cada pieza lleva el crédito:
            </p>
            <p className="mt-3 rounded-lg bg-paper px-3 py-2 font-mono text-xs text-forest">
              Ilustración: nombre del autor o autora · Veeduría Guardianes y Guardianas del Río
            </p>
          </div>
          <div className="rounded-xl bg-surface p-5">
            <h3 className="font-sans text-lg font-semibold text-forest">Curaduría</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              La veeduría revisa cada aporte para asegurar coherencia con la
              identidad, el mensaje de la campaña y la regla de seguridad:
              <strong> ninguna pieza con rostros ni nombres de personas</strong>.
            </p>
            <p className="mt-3 text-sm font-medium text-teal">
              Los aportes aceptados se publican aquí con el crédito de su autor o autora.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA final ── */}
      <div className="mt-10 rounded-2xl bg-forest p-6 text-center md:p-8">
        <p className="font-display text-2xl text-surface">
          Qué tan cerca está la minería de las casas de Popayán
        </p>
        <Link
          href="/cerca?ref=galeria"
          className="mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
        >
          Ver la distancia
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

function TarjetaPieza({ pieza }: { pieza: Pieza }) {
  const esColeccionable = pieza.categoria === 'coleccionable'
  return (
    <li>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-shadow hover:shadow-md">
        <div className="relative aspect-square bg-paper">
          {pieza.formato === 'SVG' || esColeccionable || pieza.id === 'album' ? (
            <Image
              src={pieza.archivo}
              alt={pieza.titulo}
              fill
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
              className="object-contain p-6"
            />
          ) : (
            <div className="grid size-full place-items-center bg-paper text-4xl" aria-hidden="true">
              {pieza.categoria === 'sticker-imprimir' ? '🔳' : '🖼️'}
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <span className="text-xs font-bold uppercase tracking-wider text-teal">
            {esColeccionable ? 'Coleccionable' : pieza.categoria === 'lamina' ? 'Lámina' : 'Sticker'}
          </span>
          <h3 className="mt-1 font-display text-xl text-forest">{pieza.titulo}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{pieza.descripcion}</p>
          <p className="mt-2 text-xs text-ink-soft">
            {pieza.formato} · {pieza.tamanoKB} KB · {pieza.licencia}
          </p>
          <p className="mt-1 text-xs font-medium text-forest/70">{pieza.autor}</p>
          <a
            href={pieza.archivo}
            download
            className="mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ember px-4 text-sm font-semibold text-surface transition-colors hover:bg-[#a83d0e] mt-4"
          >
            <Download className="size-4" aria-hidden="true" />
            Descargar {pieza.formato}
          </a>
        </div>
      </article>
    </li>
  )
}
