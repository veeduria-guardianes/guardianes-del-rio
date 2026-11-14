/**
 * Banderita de estado minero — compartida por el mapa del agua, /cerca y
 * los mini-mapas de ficha. Color Y forma por estado (distinguible también
 * con daltonismo). Ver ESTADO_COLOR en lib/mapa-data.ts.
 */
import L from 'leaflet'

export type EstadoForma = 'titulo' | 'viabilizada' | 'tramite' | 'espera'

/** Forma del banderín según el estado del trámite. */
export function formaDeEstado(status?: string): EstadoForma {
  if (status === 'Título vigente') return 'titulo'
  if (status === 'Viabilizada') return 'viabilizada'
  if (status === 'En espera') return 'espera'
  return 'tramite'
}

/** Asta verde bosque con banderín del color y forma del estado. */
export function banderaIcon(color: string, seleccionado: boolean, forma: EstadoForma = 'viabilizada') {
  const h = seleccionado ? 52 : 42
  // Siluetas: título = estandarte recto · viabilizada = triángulo ·
  // trámite = golondrina (muesca) · espera = círculo (nada definido aún).
  const trazos: Record<EstadoForma, string> = {
    titulo: '<path d="M7 3 H24 V14 H7 Z"',
    viabilizada: '<path d="M7 3 L24 8.5 L7 14 Z"',
    tramite: '<path d="M7 3 L24 8.5 L7 14 L16.5 8.5 Z"',
    espera: '<circle cx="14.5" cy="8.5" r="6"',
  }
  const cuerpo = `${trazos[forma]} fill="${color}" stroke="#FFFDF8" stroke-width="2"/>`
  return L.divIcon({
    className: '',
    iconSize: [h * 0.7, h],
    iconAnchor: [3, h - 2], // ancla en la base del asta
    html: `<svg width="${Math.round(h * 0.7)}" height="${h}" viewBox="0 0 26 38" style="filter:drop-shadow(0 2px 4px rgba(31,58,42,.4))"><line x1="4" y1="2" x2="4" y2="36" stroke="#225130" stroke-width="3" stroke-linecap="round"/>${cuerpo}</svg>`,
  })
}
