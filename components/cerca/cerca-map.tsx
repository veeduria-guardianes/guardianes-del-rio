'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Circle, CircleMarker, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { ESTADO_COLOR, type EstadoConcesion, type LatLng } from '@/lib/mapa-data'
import type { ResultadoCerca } from '@/lib/cerca'

type TramoLite = { properties: { nombre: string; nivel: string }; geometry: { type: 'LineString'; coordinates: number[][] } }
type CascoLite = { geometry: { type: string; coordinates: unknown } }

type CercaMapProps = {
  usuario: LatLng
  resultados: ResultadoCerca[]
}

function AjustarVista({ usuario, resultados }: CercaMapProps) {
  const map = useMap()
  useEffect(() => {
    const lats = [usuario[0], ...resultados.slice(0, 3).map((r) => r.center[0])]
    const lons = [usuario[1], ...resultados.slice(0, 3).map((r) => r.center[1])]
    map.fitBounds(
      [
        [Math.min(...lats), Math.min(...lons)],
        [Math.max(...lats), Math.max(...lons)],
      ],
      { padding: [40, 40], maxZoom: 14 },
    )
  }, [usuario, resultados, map])
  return null
}

/** Brújula de norte fija en la esquina del mapa. */
function BrujulaNorte() {
  const map = useMap()
  useEffect(() => {
    const control = new L.Control({ position: 'topright' })
    control.onAdd = () => {
      const div = L.DomUtil.create('div', 'brujula-norte')
      div.innerHTML = `<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="#FFFDF8" stroke="#366f77" stroke-width="2"/>
        <path d="M20 5 L25 24 L20 20.5 L15 24 Z" fill="#df5e1d"/>
        <path d="M20 35 L25 24 L20 27.5 L15 24 Z" fill="#366f77" opacity="0.45"/>
        <text x="20" y="16.5" text-anchor="middle" font-size="9" font-weight="700" fill="#225130" font-family="system-ui">N</text>
      </svg>`
      return div
    }
    control.addTo(map)
    return () => {
      control.remove()
    }
  }, [map])
  return null
}

/** Anillos de 1/3/5 km alrededor de la persona. */
const ANILLOS = [
  { m: 1000, label: '1 km' },
  { m: 3000, label: '3 km' },
  { m: 5000, label: '5 km' },
]

export default function CercaMap({ usuario, resultados }: CercaMapProps) {
  const cercanos = useMemo(() => resultados.slice(0, 6), [resultados])
  const [rios, setRios] = useState<TramoLite[] | null>(null)
  const [casco, setCasco] = useState<CascoLite[] | null>(null)

  // Contexto para ubicarse: el Cauca y sus ríos + el casco urbano
  useEffect(() => {
    fetch('/data/osm/red-hidrica-osm.geo.json?v=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setRios(d.features.filter((t: TramoLite) => t.properties.nivel === 'cauca' || t.properties.nivel === 'rio')))
      .catch(() => {})
    fetch('/data/igac/casco-urbano.geo.json?v=3')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setCasco(d.features))
      .catch(() => {})
  }, [])

  const masCercana = cercanos[0]

  return (
    <MapContainer center={usuario} zoom={13} scrollWheelZoom className="z-0 size-full bg-mist">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        className="map-tiles-soft"
      />
      <AjustarVista usuario={usuario} resultados={resultados} />
      <BrujulaNorte />

      {casco?.map((s, i) => {
        const pols: number[][][][] =
          s.geometry.type === 'Polygon'
            ? [s.geometry.coordinates as number[][][]]
            : (s.geometry.coordinates as number[][][][])
        return pols.map((pol, j) => (
          <Polygon
            key={`casco-${i}-${j}`}
            positions={pol.map((anillo) => anillo.map(([lon, lat]) => [lat, lon] as [number, number]))}
            pathOptions={{ color: '#366f77', weight: 2, fillColor: '#366f77', fillOpacity: 0.08 }}
            interactive={false}
          />
        ))
      })}

      {rios?.map((t, i) => (
        <Polyline
          key={`rio-${i}`}
          positions={t.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number])}
          pathOptions={{
            color: t.properties.nivel === 'cauca' ? '#2f7fb8' : '#4f9fd4',
            weight: t.properties.nivel === 'cauca' ? 4 : 1.6,
            opacity: 0.75,
          }}
          interactive={false}
        />
      ))}

      {masCercana && !masCercana.dentro && (
        <Polyline
          positions={[usuario, masCercana.center]}
          pathOptions={{ color: '#df5e1d', weight: 2.5, dashArray: '8 6', opacity: 0.9 }}
        >
          <Tooltip sticky>
            Hacia el <b>{masCercana.cardinal}</b> · {masCercana.nombre}
          </Tooltip>
        </Polyline>
      )}

      {ANILLOS.map((a) => (
        <Circle
          key={a.m}
          center={usuario}
          radius={a.m}
          pathOptions={{ color: '#7fb9e6', weight: 1.5, dashArray: '6 6', fill: false }}
        >
          <Tooltip direction="right" offset={[6, 0]}>{a.label}</Tooltip>
        </Circle>
      ))}

      {cercanos.map((r, i) => (
        <Polygon
          key={r.id}
          positions={r.poligono}
          pathOptions={{
            // Color por estado del trámite (misma escala del mapa);
            // el más cercano (i===0) lleva borde más grueso.
            color: ESTADO_COLOR[r.estado as EstadoConcesion] ?? '#f0b429',
            weight: i === 0 ? 3 : 2,
            fillColor: ESTADO_COLOR[r.estado as EstadoConcesion] ?? '#f0b429',
            fillOpacity: 0.25,
          }}
        >
          <Tooltip sticky>
            <b>{r.nombre}</b> — {r.estado}
            <br />
            {r.hectareas.toLocaleString('es-CO')} ha en la cuenca del {r.cuenca}
            {r.traslape ? (
              <>
                <br />
                <b>Se superpone {r.traslape}% con predios de protección hídrica</b>
              </>
            ) : null}
            {r.dentro ? (
              <>
                <br />
                <b>⚠ Estás dentro de esta área</b>
              </>
            ) : (
              <>
                <br />
                A {r.distanciaKm.toFixed(1).replace('.', ',')} km de ti, hacia el <b>{r.cardinal}</b>
              </>
            )}
          </Tooltip>
        </Polygon>
      ))}

      <CircleMarker
        center={usuario}
        radius={9}
        pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#2f7fb8', fillOpacity: 1 }}
      >
        <Tooltip direction="top" offset={[0, -10]}>Tú estás aquí</Tooltip>
      </CircleMarker>
    </MapContainer>
  )
}
