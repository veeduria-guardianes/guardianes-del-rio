'use client'

/**
 * Mini-mapa de UNA solicitud minera: el expediente es el protagonista
 * (polígono en su color de estado); los ríos dan contexto hídrico y el
 * casco urbano orienta («¿queda cerca o lejos de la ciudad?»).
 * Sin scroll-trap: la rueda del ratón NO hace zoom (la página sigue
 * scrolleando); el zoom se hace con los botones o pellizcando en móvil.
 */
import { useEffect, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { ESTADO_COLOR, type EstadoConcesion } from '@/lib/mapa-data'
import { banderaIcon, formaDeEstado } from '@/lib/bandera'
import { BrujulaNorte } from '@/components/mapa/brujula'

type MiniMapaProps = {
  codigo: string
  nombre: string
  hectareas: number
  estado: EstadoConcesion
  center: [number, number]
}

type PoligonoFeature = {
  properties: { id: string; codigo: string }
  geometry: { type: 'Polygon'; coordinates: number[][][] }
}

type TramoLite = {
  properties: { nombre: string; nivel: string }
  geometry: { type: 'LineString'; coordinates: number[][] }
}

function AjustarAVista({ bounds }: { bounds: L.LatLngBoundsExpression }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 })
  }, [map, bounds])
  return null
}

export default function MiniMapaConcesion({ codigo, nombre, hectareas, estado, center }: MiniMapaProps) {
  const [poligono, setPoligono] = useState<number[][][] | null>(null)
  const [rios, setRios] = useState<TramoLite[] | null>(null)
  const [casco, setCasco] = useState<number[][] | null>(null) // anillo exterior del casco urbano

  useEffect(() => {
    let vivo = true
    fetch('/data/concesiones-geo.json?v=2')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { features: PoligonoFeature[] } | null) => {
        if (!vivo || !d) return
        const f = d.features.find((x) => x.properties.id === codigo)
        if (f) setPoligono(f.geometry.coordinates)
      })
      .catch(() => {})
    fetch('/data/igac/casco-urbano.geo.json?v=3')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!vivo || !d) return
        const g = d.features[0].geometry
        const mayor = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
          .reduce((m: number[][][], p: number[][][]) => (p[0].length > m[0].length ? p : m))
        setCasco(mayor[0])
      })
      .catch(() => {})
    fetch('/data/osm/red-hidrica-osm.geo.json?v=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { features: TramoLite[] } | null) => {
        if (!vivo || !d) return
        // solo el Cauca y los ríos: en un mapa pequeño las quebradas saturan
        setRios(d.features.filter((t) => t.properties.nivel === 'cauca' || t.properties.nivel === 'rio'))
      })
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [codigo])

  const color = ESTADO_COLOR[estado]
  // sin polígono publicado: círculo del área equivalente (ubicación aproximada)
  const radioMetros = poligono ? 0 : Math.sqrt((hectareas * 10000) / Math.PI)
  const [clat, clon] = center
  const circulo = (() => {
    // círculo de área equivalente en lat/lon (para expedientes sin polígono)
    const pasos = 36
    const dLat = radioMetros / 111320
    const dLon = radioMetros / (111320 * Math.cos((clat * Math.PI) / 180))
    return Array.from({ length: pasos + 1 }, (_, i) => {
      const t = (i / pasos) * 2 * Math.PI
      return [clat + dLat * Math.sin(t), clon + dLon * Math.cos(t)] as [number, number]
    })
  })()
  const centroReal: [number, number] = poligono
    ? (() => {
        const anillo = poligono[0]
        let sLat = 0
        let sLon = 0
        for (const [lon, lat] of anillo) {
          sLat += lat
          sLon += lon
        }
        return [sLat / anillo.length, sLon / anillo.length]
      })()
    : center
  // encuadre: el polígono Y la ciudad juntos — la gente ve si queda lejos
  const puntosEncuadre: [number, number][] = poligono
    ? poligono[0].map(([lon, lat]) => [lat, lon] as [number, number])
    : circulo
  const bounds: L.LatLngBoundsExpression = L.latLngBounds([
    ...puntosEncuadre,
    ...(casco ?? []).map(([lon, lat]) => [lat, lon] as [number, number]),
  ])

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <MapContainer
        center={centroReal}
        zoom={13}
        scrollWheelZoom={false}
        className="h-[340px] w-full md:h-[400px]"
        attributionControl
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          className="map-tiles-soft"
        />
        <AjustarAVista bounds={bounds} />
        <BrujulaNorte />

        {casco && (
          <Polygon
            positions={casco.map(([lon, lat]) => [lat, lon] as [number, number])}
            pathOptions={{ color: '#366f77', weight: 2, fillColor: '#366f77', fillOpacity: 0.08 }}
            interactive={false}
          />
        )}

        {rios?.map((t, i) => (
          <Polyline
            key={`rio-${i}`}
            positions={t.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number])}
            pathOptions={{
              color: t.properties.nivel === 'cauca' ? '#2f7fb8' : '#4f9fd4',
              weight: t.properties.nivel === 'cauca' ? 4 : 1.8,
              opacity: 0.8,
            }}
          >
            {t.properties.nombre && <Tooltip sticky>{t.properties.nombre}</Tooltip>}
          </Polyline>
        ))}

        {poligono ? (
          poligono.map((anillo, i) => (
            <Polygon
              key={`pol-${i}`}
              positions={anillo.map(([lon, lat]) => [lat, lon] as [number, number])}
              pathOptions={{
                color,
                weight: 3,
                fillColor: color,
                fillOpacity: 0.35,
              }}
            >
              <Tooltip sticky>
                <b>{nombre}</b> — {hectareas.toLocaleString('es-CO')} ha · {estado}
              </Tooltip>
            </Polygon>
          ))
        ) : (
          <Polygon
            positions={circulo}
            pathOptions={{ color, weight: 2, fillColor: color, fillOpacity: 0.2, dashArray: '6 4' }}
          >
            <Tooltip sticky>
              <b>{nombre}</b> — ubicación aproximada ({hectareas.toLocaleString('es-CO')} ha)
            </Tooltip>
          </Polygon>
        )}
        <Marker
          position={centroReal}
          icon={banderaIcon(color, false, formaDeEstado(estado))}
          zIndexOffset={800}
        >
          <Tooltip direction="top" offset={[0, -34]}>
            <b>{nombre}</b> — {estado}
          </Tooltip>
        </Marker>
      </MapContainer>
      <p className="border-t border-line bg-paper px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
        {poligono
          ? `Polígono oficial de la ANM (shapefile 9-nov-2026). Azul: red hídrica; línea verde-agua: casco urbano de Popayán como referencia de distancia.`
          : 'Este expediente aún no tiene polígono publicado: se muestra el área equivalente en su ubicación aproximada.'}
      </p>
    </div>
  )
}
