'use client'

/**
 * MAPA BASE — EL mapa de la web. Todos los mapas del sitio (fichas de
 * concesión, fichas de territorio, /cerca, /vocacion) son ESTE mapa vestido
 * con distintas capas, como pide la metodología de sesiones: un solo mapa,
 * muchas sesiones.
 *
 * Proporciona lo común: teselas OSM, red hídrica jerárquica, casco urbano,
 * límite municipal, brújula y encuadre. Cada página añade su capa
 * protagonista como hijos (children) y recibe una configuración.
 */
import { useEffect, useState, type ReactNode } from 'react'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { MapContainer, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { cargarCascoUrbano, cargarRiosOsm, type SectorUrbano, type TramoAgua } from '@/lib/capas-igac'
import { BrujulaNorte } from '@/components/mapa/brujula'

export type NivelHidroBase = 'ninguna' | 'principal' | 'todas'

type MapaBaseProps = {
  /** Encuadre inicial: se ajusta al montar y cuando cambie. */
  encuadre: L.LatLngBoundsExpression
  /** Red hídrica: principal = Cauca + ríos; todas = incluye quebradas. */
  hidro?: NivelHidroBase
  /** Casco urbano de Popayán como referencia (contorno suave). */
  casco?: boolean
  /** Límite municipal (trazo verde discontinuo). */
  limite?: boolean
  /** La rueda del ratón hace zoom (false por defecto: no secuestra el scroll). */
  rueda?: boolean
  /** Brújula de norte (true por defecto). */
  brujula?: boolean
  /** Clases de alto del contenedor, p. ej. «h-[400px] w-full». */
  className?: string
  /** Capas protagonistas de la sesión o ficha. */
  children?: ReactNode
}

function AjustarVista({ bounds }: { bounds: L.LatLngBoundsExpression }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 })
  }, [map, bounds])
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
  casco = true,
  limite = false,
  rueda = false,
  brujula = true,
  className = 'h-[340px] w-full md:h-[400px]',
  children,
}: MapaBaseProps) {
  const [tramos, setTramos] = useState<TramoAgua[] | null>(null)
  const [cascoAnillo, setCascoAnillo] = useState<number[][] | null>(null)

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

  return (
    <MapContainer center={[2.45, -76.56]} zoom={12} scrollWheelZoom={rueda} className={`z-0 bg-mist ${className}`}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        className="map-tiles-soft"
      />
      <AjustarVista bounds={encuadre} />
      {brujula && <BrujulaNorte />}

      {cascoAnillo && (
        <Polygon
          positions={aLL(cascoAnillo)}
          pathOptions={{ color: '#366f77', weight: 2, fillColor: '#366f77', fillOpacity: 0.08 }}
          interactive={false}
        />
      )}

      {limite && (
        <Polygon
          positions={LIMITE_MUNICIPAL}
          pathOptions={{ color: '#225130', weight: 2.5, dashArray: '10 6', fill: false }}
          interactive={false}
        />
      )}

      {visibles.map((t, i) => (
        <Polyline
          key={`base-rio-${i}`}
          positions={aLL(t.geometry.coordinates as unknown as number[][])}
          pathOptions={{
            color: t.properties.nivel === 'cauca' ? '#2f7fb8' : '#4f9fd4',
            weight: t.properties.nivel === 'cauca' ? 4 : 1.6,
            opacity: 0.75,
          }}
        >
          {t.properties.nombre && <Tooltip sticky>{t.properties.nombre}</Tooltip>}
        </Polyline>
      ))}

      {children}
    </MapContainer>
  )
}

/** Límite municipal simplificado (marco de referencia). */
const LIMITE_MUNICIPAL: [number, number][] = [
  [2.31, -76.7], [2.34, -76.74], [2.38, -76.77], [2.44, -76.77], [2.5, -76.72],
  [2.55, -76.68], [2.57, -76.62], [2.56, -76.55], [2.53, -76.47], [2.47, -76.4],
  [2.41, -76.39], [2.35, -76.44], [2.31, -76.52], [2.3, -76.6], [2.31, -76.7],
]
