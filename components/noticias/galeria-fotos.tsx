'use client'

import Image from 'next/image'
import { useRef, useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Foto } from '@/lib/noticias/audiencia-ambiental-popular'

const BOTON =
  'grid size-11 place-items-center rounded-full bg-surface text-forest shadow-md transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal'

/**
 * Fotos del día en la noticia: una cuadrícula y, al tocar una foto, un visor
 * con la foto en grande. El visor es el diálogo nativo del navegador: no carga
 * ninguna librería ni nada de terceros. Solo se usan fotos sin rostros
 * reconocibles (regla de seguridad de la veeduría).
 */
export function GaleriaFotos({ fotos, enlacePublicacion }: { fotos: Foto[]; enlacePublicacion: string }) {
  const visor = useRef<HTMLDialogElement>(null)
  const [activa, setActiva] = useState(0)
  if (fotos.length === 0) return null
  const varias = fotos.length > 1
  const foto = fotos[activa] ?? fotos[0]

  function abrir(indice: number) {
    setActiva(indice)
    document.documentElement.style.overflow = 'hidden'
    visor.current?.showModal()
  }
  function mover(delta: number) {
    setActiva((i) => (i + delta + fotos.length) % fotos.length)
  }
  function alTeclear(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === 'ArrowRight') mover(1)
    if (e.key === 'ArrowLeft') mover(-1)
  }

  return (
    <div>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:gap-4">
        {fotos.map((f, i) => (
          <li
            key={f.id}
            className={[
              f.horizontal ? 'col-span-2 sm:col-span-1' : '',
              fotos.length === 1 ? 'col-span-2 w-full justify-self-center sm:max-w-md' : '',
            ].join(' ')}
          >
            <button
              type="button"
              onClick={() => abrir(i)}
              aria-label={`Ampliar la foto: ${f.pie}`}
              className="group block w-full overflow-hidden rounded-xl border border-line bg-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
            >
              {/* La foto entera, sin recorte: el marco toma la proporción propia de cada foto. */}
              <span className="block" style={{ aspectRatio: `${f.ancho} / ${f.alto}` }}>
                <Image
                  src={f.src}
                  width={f.ancho}
                  height={f.alto}
                  alt={f.alt}
                  sizes={f.horizontal ? '(min-width: 640px) 330px, 90vw' : '(min-width: 640px) 440px, 90vw'}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        Cada fotografía se amplía al seleccionarla. Más fotos del evento, en{' '}
        <a
          href={enlacePublicacion}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-teal underline-offset-2 hover:underline"
        >
          nuestra página de Facebook
        </a>
        .
      </p>

      <dialog
        ref={visor}
        onClose={() => {
          document.documentElement.style.overflow = ''
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) visor.current?.close()
        }}
        onKeyDown={alTeclear}
        aria-label="Foto en grande"
        // El marco mide lo mismo que la foto (alto según la pantalla, ancho según su proporción):
        // así el pie de foto no lo estira ni sobra fondo a los lados.
        style={{ width: `min(92vw, calc(78dvh * ${(foto.ancho / foto.alto).toFixed(4)}))` }}
        className="relative m-auto max-w-[100vw] rounded-2xl border border-line bg-surface p-0 text-forest shadow-2xl backdrop:bg-black/85"
      >
        <figure className="flex max-h-[100dvh] flex-col">
          {/* Alto definido por la pantalla y ancho por la proporción de la foto: así el marco no pasa de la foto. */}
          <div
            className="relative shrink-0 rounded-t-2xl bg-forest"
            style={{
              aspectRatio: `${foto.ancho} / ${foto.alto}`,
              height: `min(78dvh, ${((foto.alto * 92) / foto.ancho).toFixed(2)}vw)`,
            }}
          >
            <Image key={foto.id} src={foto.src} alt={foto.alt} fill sizes="(min-width: 1100px) 1000px, 92vw" className="object-contain" />
          </div>
          <figcaption className="flex items-center gap-3 px-4 py-3">
            <span className="flex-1 text-sm leading-relaxed">{foto.pie}</span>
            {varias && (
              <span className="shrink-0 text-xs font-semibold text-ink-soft">
                {activa + 1} / {fotos.length}
              </span>
            )}
          </figcaption>
        </figure>
        <button
          type="button"
          onClick={() => visor.current?.close()}
          aria-label="Cerrar la foto"
          className={`absolute right-3 top-3 ${BOTON}`}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        {varias && (
          <>
            <button
              type="button"
              onClick={() => mover(-1)}
              aria-label="Foto anterior"
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${BOTON}`}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => mover(1)}
              aria-label="Foto siguiente"
              className={`absolute right-3 top-1/2 -translate-y-1/2 ${BOTON}`}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </dialog>
    </div>
  )
}
