'use client'

/**
 * LA LISTA DE CAPAS — la leyenda que manda sobre el mapa de la ficha.
 *
 * Cada fila lleva el símbolo EXACTO de su capa (color, trama y estilo de
 * línea), su nombre y una frase que dice cómo se relaciona con el polígono.
 * Es la forma directa de saber cuál es cuál, sin quitar nada:
 *  · al pasar el cursor (o llegar con el teclado), esa capa se enciende en el
 *    mapa y las demás se atenúan;
 *  · al tocar o hacer clic, la capa queda fija y el mapa la encuadra entera,
 *    con el polígono dentro;
 *  · el botón del ojo la quita o la devuelve.
 * Funciona con teclado: ↑ ↓ recorren las capas y Esc vuelve a ver todas.
 */
import { useRef, type KeyboardEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { SimboloCapa } from '@/components/mapa/simbolo-capa'
import { TEMAS } from '@/lib/capas'
import type { FilaDeCapa } from './frases'

type ListaProps = {
  filas: FilaDeCapa[]
  ocultas: Set<string>
  fija: string | null
  sobrevolada: string | null
  onFijar: (id: string | null) => void
  onSobrevolar: (id: string | null) => void
  onAlternar: (id: string) => void
}

export function ListaDeCapas({ filas, ocultas, fija, sobrevolada, onFijar, onSobrevolar, onAlternar }: ListaProps) {
  const contenedor = useRef<HTMLDivElement>(null)

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      onFijar(null)
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    const botones = Array.from(contenedor.current?.querySelectorAll<HTMLButtonElement>('button.fila-capa') ?? [])
    if (botones.length === 0) return
    const actual = botones.indexOf(document.activeElement as HTMLButtonElement)
    const siguiente =
      e.key === 'Home' ? 0 : e.key === 'End' ? botones.length - 1 : (actual + (e.key === 'ArrowDown' ? 1 : -1) + botones.length) % botones.length
    e.preventDefault()
    botones[siguiente]?.focus()
  }

  return (
    <div role="group" aria-label="Capas de este polígono" onKeyDown={teclas} ref={contenedor} className="border-t border-line">
      <p className="sr-only">Usa las flechas arriba y abajo para recorrer las capas y Escape para volver a verlas todas.</p>
      {TEMAS.map((tema) => {
        const delTema = filas.filter((f) => f.tema === tema.id)
        if (delTema.length === 0) return null
        return (
          <section key={tema.id} aria-label={tema.nombre} className="grid grid-cols-1 border-b border-line sm:grid-cols-[6.5rem_1fr]">
            <h3 className="px-3 pt-3 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft sm:py-5">
              {tema.nombre}
            </h3>
            <ul>
              {delTema.map((fila) => {
                const activa = fija === fila.id || sobrevolada === fila.id
                const oculta = ocultas.has(fila.id)
                return (
                  <li
                    key={fila.id}
                    data-capa={fila.id}
                    className={`flex items-stretch transition-colors ${
                      activa && !oculta ? 'bg-mist' : oculta ? 'opacity-55' : 'hover:bg-paper'
                    }`}
                    style={activa && !oculta ? { boxShadow: `inset 4px 0 0 ${fila.capa.color}` } : undefined}
                  >
                    <button
                      type="button"
                      className="fila-capa grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-0.5 px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal"
                      aria-pressed={fija === fila.id}
                      onMouseEnter={() => onSobrevolar(fila.id)}
                      onMouseLeave={() => onSobrevolar(null)}
                      onFocus={() => onSobrevolar(fila.id)}
                      onBlur={() => onSobrevolar(null)}
                      onClick={() => onFijar(fija === fila.id ? null : fila.id)}
                    >
                      <SimboloCapa capa={fila.capa} className={`row-span-2 self-center ${oculta ? 'opacity-50 grayscale' : ''}`} />
                      <span className="min-w-0 text-sm font-semibold leading-snug text-forest">{fila.titulo}</span>
                      {/* la cifra aparte solo cabe en pantallas anchas: en el celular ya va dentro de la frase */}
                      <span
                        className="hidden max-w-[8.5rem] text-right text-xs font-semibold leading-snug tabular-nums sm:block"
                        style={{ color: fila.capa.oscuro }}
                      >
                        {fila.dato}
                      </span>
                      <span className="col-span-2 min-w-0 text-xs leading-relaxed text-ink-soft">{fila.frase}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAlternar(fila.id)}
                      aria-pressed={!oculta}
                      aria-label={oculta ? `Volver a pintar ${fila.titulo} en el mapa` : `Quitar ${fila.titulo} del mapa`}
                      title={oculta ? 'Volver a pintar en el mapa' : 'Quitar del mapa'}
                      className="flex w-11 shrink-0 cursor-pointer items-center justify-center text-ink-soft transition-colors hover:text-forest focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal"
                    >
                      {oculta ? <EyeOff className="size-[18px]" strokeWidth={1.75} aria-hidden="true" /> : <Eye className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
