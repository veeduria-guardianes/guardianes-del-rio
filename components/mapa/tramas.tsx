'use client'

/**
 * TRAMAS DE LAS CAPAS — los patrones con los que se distingue cada área del mapa.
 *
 * Ninguna capa se distingue solo por color (ver lib/capas.ts): las áreas llevan
 * además una trama propia (rayas, ondas, cuadrícula, surcos) y las de protección,
 * rayas tenues. Aquí se escriben esos patrones dentro del dibujante SVG del
 * mapa; `simbolo-capa.tsx` dibuja exactamente lo mismo en las leyendas, y
 * `paleta_capas.py` en la lámina de aprobación: los tres deben coincidir.
 */
import { useEffect } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'
import { CAPAS, tieneTrama, type Capa, type IdCapa } from '@/lib/capas'

const NS = 'http://www.w3.org/2000/svg'

/** Capas de línea que llevan rayas tenues dentro (protección). */
const RAYADAS: IdCapa[] = ['reserva', 'area-interes']

/** Nombre del patrón de una capa dentro de un mapa. `plano` lo distingue cuando
 *  el mapa reparte sus capas en planos: cada plano tiene su propio SVG. */
export function idTrama(capa: Capa, prefijo: string, plano?: string): string {
  return `${prefijo}${plano ? `${plano}-` : ''}${capa.id}`
}

function elemento(etiqueta: string, atributos: Record<string, string | number>) {
  const el = document.createElementNS(NS, etiqueta)
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, String(v))
  return el
}

/** Un patrón, igual al que dibuja la lámina (paleta_capas.py → defs_tramas). */
function patronDe(capa: Capa, prefijo: string, plano?: string): SVGPatternElement {
  const pat = elemento('pattern', { id: idTrama(capa, prefijo, plano), patternUnits: 'userSpaceOnUse' }) as SVGPatternElement
  const o = capa.oscuro
  switch (capa.estilo) {
    case 'rayas':
      pat.setAttribute('width', '9')
      pat.setAttribute('height', '9')
      pat.appendChild(elemento('path', { d: 'M0 9 L9 0', stroke: o, 'stroke-width': '1.7', opacity: '0.5' }))
      break
    case 'ondas':
      pat.setAttribute('width', '14')
      pat.setAttribute('height', '9')
      pat.appendChild(
        elemento('path', { d: 'M0 4.5 Q3.5 0.5 7 4.5 T14 4.5', fill: 'none', stroke: o, 'stroke-width': '1.4', opacity: '0.6' }),
      )
      break
    case 'cuadricula':
      pat.setAttribute('width', '10')
      pat.setAttribute('height', '10')
      pat.appendChild(elemento('path', { d: 'M0 0 H10 M0 0 V10', stroke: o, 'stroke-width': '1', opacity: '0.55' }))
      break
    case 'surcos':
      pat.setAttribute('width', '10')
      pat.setAttribute('height', '7')
      pat.appendChild(elemento('path', { d: 'M0 1 H10', stroke: o, 'stroke-width': '1.4', opacity: '0.45' }))
      break
    case 'cruces':
      pat.setAttribute('width', '11')
      pat.setAttribute('height', '11')
      pat.appendChild(elemento('path', { d: 'M0 11 L11 0 M0 0 L11 11', stroke: o, 'stroke-width': '1.3', opacity: '0.4' }))
      break
    case 'puntos':
      pat.setAttribute('width', '8')
      pat.setAttribute('height', '8')
      pat.appendChild(elemento('path', { d: 'M2.4 4 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0', fill: o, opacity: '0.5' }))
      break
    default:
      if (capa.id === 'area-interes') {
        pat.setAttribute('width', '10')
        pat.setAttribute('height', '10')
        pat.appendChild(elemento('path', { d: 'M0 0 H10 V10', stroke: capa.color, 'stroke-width': '1.3', opacity: '0.3' }))
      } else {
        pat.setAttribute('width', '12')
        pat.setAttribute('height', '12')
        pat.appendChild(elemento('path', { d: 'M0 12 L12 0', stroke: capa.color, 'stroke-width': '2', opacity: '0.3' }))
      }
  }
  return pat
}

/** Escribe las tramas dentro del mapa. Va como hijo de MapaBase. `prefijo`
 *  distingue los patrones de un mapa de los de otro en la misma página. Cuando
 *  el mapa reparte sus capas en planos (planos-de-capas.tsx), se dan `plano` y
 *  su `renderer`: las tramas se escriben dentro del SVG de ese plano, con sus
 *  propios ids. */
export function Tramas({ prefijo, plano, renderer }: { prefijo: string; plano?: string; renderer?: L.Renderer }) {
  const map = useMap()

  useEffect(() => {
    let svg: Element | null | undefined
    if (plano && renderer) {
      // el dibujante de un plano nace al añadirlo al mapa
      if (!map.hasLayer(renderer)) map.addLayer(renderer)
      svg = (renderer as unknown as { _container?: SVGSVGElement })._container
    } else {
      // el dibujante SVG del mapa nace con la primera capa: se pide con una línea vacía
      map.getRenderer(L.polyline([]))
      svg = map.getPane('overlayPane')?.querySelector('svg')
    }
    if (!svg) return
    const defs = elemento('defs', {})
    for (const capa of Object.values(CAPAS)) {
      if (tieneTrama(capa) || RAYADAS.includes(capa.id as IdCapa)) defs.appendChild(patronDe(capa, prefijo, plano))
    }
    svg.appendChild(defs)
    return () => {
      defs.remove()
    }
  }, [map, prefijo, plano, renderer])

  return null
}
