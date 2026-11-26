import L from 'leaflet'

/**
 * RÓTULO FIJO — el nombre de una capa escrito sobre el mapa, en una píldora con
 * el borde y el texto en el color de esa capa (lib/capas.ts): es lo que dice
 * cuál es cuál sin pasar el cursor. Mismo aspecto que los rótulos del mapa de
 * ficha (components/concesiones/mapa-ficha/etiquetas.tsx).
 */
export function rotuloFijo(texto: string, color: string): L.DivIcon {
  const limpio = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<span class="capa-etiqueta" style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);pointer-events:none;cursor:default;border-color:${color};color:${color}">${limpio}</span>`,
  })
}
