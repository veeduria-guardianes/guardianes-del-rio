'use client'

/**
 * CLASE DE CADA TRAZO — para que cada trozo de capa lleve en el DOM su
 * `capa-<id>`: es como se identifica una capa en el código y en las pruebas
 * (documentos-proyecto/herramientas/web), sin depender de su color.
 *
 * react-leaflet aplica `pathOptions` con setStyle() DESPUÉS de crear el trazo,
 * y Leaflet solo lee `className` al crearlo: en producción la clase nunca
 * llegaba al elemento (en desarrollo sí, porque React monta dos veces y el
 * segundo montaje ya la encontraba en las opciones).
 *
 * El arreglo va en el dibujante SVG, que es el único punto por donde pasan
 * todos los trazos —líneas, polígonos y círculos— al crearse y en cada cambio
 * de estilo. No sirve parchear setStyle: en Leaflet, CircleMarker y Circle
 * tienen cada uno su propio setStyle. Se importa desde cada componente de mapa.
 */
import L from 'leaflet'

type Dibujante = { _updateStyle: (this: L.SVG, capa: L.Path) => void }

const prototipo = L.SVG.prototype as unknown as Dibujante
const actualizarEstilo = prototipo._updateStyle

prototipo._updateStyle = function (this: L.SVG, capa: L.Path) {
  actualizarEstilo.call(this, capa)
  const trazo = (capa as L.Path & { _path?: SVGPathElement | null })._path
  if (trazo && typeof capa.options.className === 'string') {
    // Leaflet marca con «leaflet-interactive» los trazos que responden al cursor
    const interactiva = capa.options.interactive ? 'leaflet-interactive' : ''
    trazo.setAttribute('class', [capa.options.className, interactiva].filter(Boolean).join(' '))
  }
}
