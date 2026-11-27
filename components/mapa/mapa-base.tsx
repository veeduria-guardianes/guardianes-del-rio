'use client'

/**
 * MAPA BASE — EL mapa de la web. Todos los mapas del sitio (fichas de
 * concesión, fichas de territorio, /cerca, /vocacion) son ESTE mapa vestido
 * con distintas capas, como pide la metodología de sesiones: un solo mapa,
 * muchas sesiones.
 *
 * Proporciona lo común: teselas OSM, red hídrica jerárquica, casco urbano,
 * brújula y encuadre. Cada página añade su capa protagonista como hijos
 * (children) y recibe una configuración. Cada trazo lleva la clase `capa-<id>`
 * de su capa, con el color del registro único (lib/capas.ts).
 *
 * El casco y los ríos de fondo van en los mismos planos que en la ficha de
 * concesión (ver planos-de-capas.tsx): el casco en «territorio» y los ríos en
 * «agua». Así cada página decide si su capa va debajo (el suelo) o encima (un
 * protagonista) sin que importe qué datos lleguen antes.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { MapContainer, Polygon, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { cargarCascoUrbano, cargarRiosOsm, type SectorUrbano, type TramoAgua } from '@/lib/capas-igac'
import { BrujulaNorte } from '@/components/mapa/brujula'
import '@/components/mapa/clases-de-capa'
import { crearPlanos, PlanosEnElMapa, type Planos } from '@/components/mapa/planos-de-capas'
import { CAPA_DE } from '@/lib/capas'

export type NivelHidroBase = 'ninguna' | 'principal' | 'todas'

type MapaBaseProps = {
  /** Encuadre inicial: se ajusta al montar y cuando cambie. */
  encuadre: L.LatLngBoundsExpression
  /** Red hídrica: principal = Cauca + ríos; todas = incluye quebradas. */
  hidro?: NivelHidroBase
  /** La red hídrica de fondo se dibuja fina y pálida: para las fichas cuyo
   *  protagonista es un río, que así se distingue de los demás. */
  redAtenuada?: boolean
  /** Casco urbano de Popayán como referencia (relleno gris claro y borde). */
  casco?: boolean
  /** La rueda del ratón hace zoom (false por defecto: no secuestra el scroll). */
  rueda?: boolean
  /** Brújula de norte (true por defecto). */
  brujula?: boolean
  /** Clases de alto del contenedor, p. ej. «h-[400px] w-full». */
  className?: string
  /** Zoom máximo del encuadre inicial (13: el polígono y la ciudad juntos). */
  zoomMaximo?: number
  /** Zoom en pasos de medio nivel en vez de niveles enteros: el encuadre
   *  inicial ajusta más justo (para primerísimos planos de un polígono). */
  zoomFino?: boolean
  /** Fondo del mapa: 'mapa' = teselas de OpenStreetMap atenuadas; 'plano' =
   *  fondo liso, para que solo se vean las capas (útil al proyectar). */
  base?: 'mapa' | 'plano'
  /** Capas protagonistas de la sesión o ficha. Van en los planos de encima (ver planos-de-capas.tsx). */
  children?: ReactNode
}

const MARGEN: [number, number] = [30, 30]

/** Lleva el mapa al encuadre pedido, al montar y cada vez que cambia.
 *
 *  Leaflet ignora una orden de encuadre que llega mientras el mapa todavía
 *  anima la anterior (datos que llegan uno tras otro: el polígono, luego el
 *  casco urbano…). Por eso cada orden queda «pendiente» hasta que el mapa, ya
 *  quieto, muestra exactamente la vista pedida; si no, se vuelve a pedir. */
function AjustarVista({ bounds, zoomMaximo }: { bounds: L.LatLngBoundsExpression; zoomMaximo: number }) {
  const map = useMap()
  const estado = useRef({ objetivo: null as L.LatLngBounds | null, pendiente: false, intentos: 0 })

  const pedir = useCallback(() => {
    const s = estado.current
    if (!s.objetivo || s.intentos >= 6) return
    s.pendiente = true
    s.intentos++
    map.fitBounds(s.objetivo, { padding: MARGEN, maxZoom: zoomMaximo })
  }, [map, zoomMaximo])

  useEffect(() => {
    const validos = L.latLngBounds(bounds as unknown as L.LatLngExpression[])
    const s = estado.current
    s.objetivo = validos.isValid() ? validos : null
    s.intentos = 0
    pedir()
  }, [bounds, pedir])

  useMapEvents({
    moveend: () => {
      const s = estado.current
      if (!s.pendiente || !s.objetivo) return
      const centro = map.latLngToContainerPoint(s.objetivo.getCenter())
      const tamaño = map.getSize()
      const zoom = Math.min(map.getBoundsZoom(s.objetivo, false, L.point(MARGEN[0] * 2, MARGEN[1] * 2)), zoomMaximo)
      const enSuSitio =
        tamaño.x > 0 &&
        tamaño.y > 0 &&
        map.getZoom() === zoom &&
        Math.abs(centro.x - tamaño.x / 2) < 2 &&
        Math.abs(centro.y - tamaño.y / 2) < 2
      if (enSuSitio) s.pendiente = false
      else setTimeout(pedir, 0)
    },
  })
  return null
}

/** Anillo exterior de la mayor mancha del casco urbano. */
export function anilloMayorCasco(s: SectorUrbano): number[][] {
  const g = s.geometry
  const pols: number[][][][] =
    g.type === 'Polygon' ? [g.coordinates as unknown as number[][][]] : (g.coordinates as unknown as number[][][][])
  const mayor = pols.reduce((m, p) => (p[0].length > m[0].length ? p : m))
  return mayor[0]
}

/** Una clase del contenedor del mapa que puede cambiar. react-leaflet fija la
 *  clase que recibe al crear el mapa y no la actualiza: por eso se pone aquí. */
function ClaseDelMapa({ nombre, puesta }: { nombre: string; puesta: boolean }) {
  const map = useMap()
  useEffect(() => {
    map.getContainer().classList.toggle(nombre, puesta)
  }, [map, nombre, puesta])
  return null
}

export function aLL(coords: number[][]): [number, number][] {
  return coords.map(([lon, lat]) => [lat, lon] as [number, number])
}

/** Círculo de radio dado alrededor de un punto, en [lat, lon]. */
export function circuloLL(centro: [number, number], radioMetros: number, pasos = 36): [number, number][] {
  const dLat = radioMetros / 111320
  const dLon = radioMetros / (111320 * Math.cos((centro[0] * Math.PI) / 180))
  return Array.from({ length: pasos + 1 }, (_, i) => {
    const t = (i / pasos) * 2 * Math.PI
    return [centro[0] + dLat * Math.sin(t), centro[1] + dLon * Math.cos(t)] as [number, number]
  })
}

export function MapaBase({
  encuadre,
  hidro = 'principal',
  redAtenuada = false,
  casco = true,
  rueda = false,
  brujula = true,
  className = 'h-[340px] w-full md:h-[400px]',
  zoomMaximo = 13,
  zoomFino = false,
  base = 'mapa',
  children,
}: MapaBaseProps) {
  const [tramos, setTramos] = useState<TramoAgua[] | null>(null)
  const [cascoAnillo, setCascoAnillo] = useState<number[][] | null>(null)
  const planos = useMemo<Planos>(crearPlanos, [])

  useEffect(() => {
    let vivo = true
    if (hidro !== 'ninguna') {
      cargarRiosOsm().then((t) => vivo && t && setTramos(t))
    }
    if (casco) {
      cargarCascoUrbano().then((c) => {
        if (vivo && c && c[0]) setCascoAnillo(anilloMayorCasco(c[0]))
      })
    }
    return () => {
      vivo = false
    }
  }, [hidro, casco])

  const visibles =
    hidro === 'todas'
      ? tramos ?? []
      : (tramos ?? []).filter((t) => t.properties.nivel === 'cauca' || t.properties.nivel === 'rio')
  const rio = CAPA_DE.rios

  return (
    <MapContainer
      center={[2.45, -76.56]}
      zoom={12}
      zoomSnap={zoomFino ? 0.5 : 1}
      scrollWheelZoom={rueda}
      className={`z-0 bg-mist ${className}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        className="map-tiles-soft"
      />
      <PlanosEnElMapa />
      <AjustarVista bounds={encuadre} zoomMaximo={zoomMaximo} />
      {brujula && <BrujulaNorte />}
      <ClaseDelMapa nombre="mapa-sin-base" puesta={base === 'plano'} />

      {cascoAnillo && (
        <Polygon
          positions={aLL(cascoAnillo)}
          renderer={planos.territorio}
          pathOptions={{
            color: CAPA_DE.ciudad.oscuro,
            weight: 2.2,
            fillColor: CAPA_DE.ciudad.relleno,
            fillOpacity: CAPA_DE.ciudad.opacidadRelleno ?? 0.6,
            className: 'capa capa-ciudad capa-con-halo',
          }}
          interactive={false}
        />
      )}

      {visibles.map((t, i) => (
        <Polyline
          key={`base-rio-${i}`}
          positions={aLL(t.geometry.coordinates as unknown as number[][])}
          renderer={planos.agua}
          pathOptions={{
            color: rio.color,
            // el grosor dice la jerarquía del cauce: el Cauca, luego los ríos, las quebradas…
            weight: (PESO_POR_NIVEL[t.properties.nivel] ?? 1.6) * (redAtenuada ? 0.6 : 1),
            opacity: redAtenuada ? 0.3 : 0.8,
            className: 'capa capa-rios',
          }}
        >
          {t.properties.nombre && <Tooltip sticky>{t.properties.nombre}</Tooltip>}
        </Polyline>
      ))}

      {children}
    </MapContainer>
  )
}

/** Grosor de cada cauce del mapa base según su jerarquía. */
const PESO_POR_NIVEL: Record<string, number> = { cauca: 4.5, rio: 1.8, quebrada: 1.4, menor: 1 }
