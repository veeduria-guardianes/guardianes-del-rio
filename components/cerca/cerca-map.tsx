'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Circle, CircleMarker, Polygon, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { ESTADO_COLOR, type EstadoConcesion, type LatLng } from '@/lib/mapa-data'
import type { ResultadoCerca } from '@/lib/cerca'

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

/** Anillos de 1/3/5 km alrededor de la persona. */
const ANILLOS = [
  { m: 1000, label: '1 km' },
  { m: 3000, label: '3 km' },
  { m: 5000, label: '5 km' },
]

export default function CercaMap({ usuario, resultados }: CercaMapProps) {
  const cercanos = useMemo(() => resultados.slice(0, 6), [resultados])

  return (
    <MapContainer center={usuario} zoom={13} scrollWheelZoom className="z-0 size-full bg-mist">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        className="map-tiles-soft"
      />
      <AjustarVista usuario={usuario} resultados={resultados} />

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
                A {r.distanciaKm.toFixed(1).replace('.', ',')} km de ti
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
