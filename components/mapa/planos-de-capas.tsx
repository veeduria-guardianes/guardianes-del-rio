'use client'

/**
 * PLANOS DE LAS CAPAS — el orden de pintado, garantizado.
 *
 * Leaflet pinta cada trazo en el orden en que se AÑADE al mapa, no en el que
 * está escrito en el código. Cuando los datos llegan en momentos distintos, el
 * polígono del expediente (su archivo es pequeño) se añadía primero y quedaba
 * DEBAJO del suelo, que llega después con relleno opaco: en la vista «Todo» de
 * la ficha no se veía. Y una capa que se enciende más tarde —o se apaga y se
 * vuelve a encender— vuelve siempre por encima de las demás (en /mapa, las
 * reservas tapaban los polígonos de los expedientes).
 *
 * La solución de Leaflet son los planos (panes): cada grupo de capas va en su
 * propio plano y el orden entre planos lo fija un zIndex. Dentro de un plano el
 * orden sigue siendo el de llegada, así que en cada uno solo conviven capas que
 * no se tapan entre sí (piezas que no se superponen, o líneas finas).
 *
 * El cursor no depende del orden: Leaflet solo responde al puntero en los
 * trazos interactivos, así que contesta el interactivo más alto en ese punto.
 *
 * Dos formas de uso, según dónde estén las capas:
 *  · <ProveedorDePlanos> + usePlano(): cuando las capas son un componente hijo
 *    (la ficha de concesión);
 *  · crearPlanos() + <PlanosEnElMapa />: cuando las capas se escriben junto al
 *    MapContainer y no pueden usar el contexto (MapaBase, /mapa).
 */
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'

/** De abajo hacia arriba: `sensor` son líneas invisibles que solo responden al cursor. */
export type Plano = 'suelo' | 'territorio' | 'agua' | 'poligono' | 'sensor'

/** El zIndex de cada plano. Es el orden de pintado de la ficha de concesión:
 *  suelo, territorio (Popayán, cuenca, veredas, límite, reserva), agua y el
 *  polígono del expediente. Leaflet usa 600 para las banderas. */
const PLANOS: [Plano, number][] = [
  ['suelo', 410],
  ['territorio', 420],
  ['agua', 430],
  ['poligono', 440],
  ['sensor', 450],
]

/** El dibujo que no se asigna a un plano va en el plano propio de Leaflet, que
 *  se sube aquí: así queda encima del mapa base (territorio y agua) y debajo de
 *  los protagonistas. Una página que olvide asignar plano no queda tapada. */
const Z_SIN_PLANO = 435

export type Planos = Record<Plano, L.Renderer>

/** Nombre del plano dentro del mapa (es su clase: `capas-suelo-pane`). */
export const nombreDelPlano = (plano: Plano) => `capas-${plano}`

/** Crea los planos de un mapa si faltan, en su orden. */
function crearEnElMapa(map: L.Map) {
  for (const [plano, z] of PLANOS) {
    const nombre = nombreDelPlano(plano)
    if (!map.getPane(nombre)) map.createPane(nombre).style.zIndex = String(z)
  }
  const sinPlano = map.getPane('overlayPane')
  if (sinPlano) sinPlano.style.zIndex = String(Z_SIN_PLANO)
}

/** Un dibujante por plano. Se le pasa a cada trazo del grupo como `renderer`. */
export function crearPlanos(): Planos {
  return Object.fromEntries(PLANOS.map(([plano]) => [plano, L.svg({ pane: nombreDelPlano(plano) })])) as Planos
}

/** Crea los planos en el mapa. Va como hijo de MapContainer, antes que las capas. */
export function PlanosEnElMapa() {
  const map = useMap()
  useEffect(() => {
    crearEnElMapa(map)
  }, [map])
  return null
}

const ContextoDePlanos = createContext<Planos | null>(null)

/** Crea los planos y deja sus dibujantes a disposición de los componentes hijos (usePlano). */
export function ProveedorDePlanos({ children }: { children: ReactNode }) {
  const map = useMap()
  useMemo(() => crearEnElMapa(map), [map])
  const planos = useMemo(crearPlanos, [])
  return <ContextoDePlanos.Provider value={planos}>{children}</ContextoDePlanos.Provider>
}

export function usePlano(plano: Plano): L.Renderer {
  const planos = useContext(ContextoDePlanos)
  if (!planos) throw new Error('usePlano solo se puede usar dentro de <ProveedorDePlanos>')
  return planos[plano]
}
