'use client'

import 'leaflet/dist/leaflet.css'
import { useMemo } from 'react'
import { Circle, CircleMarker, Marker, Polygon, Polyline, Tooltip } from 'react-leaflet'
import { MapaBase } from '@/components/mapa/mapa-base'
import { ESTADO_COLOR, type EstadoConcesion, type LatLng } from '@/lib/mapa-data'
import { banderaIcon, formaDeEstado } from '@/lib/bandera'
import { CAPA_DE, trazoDe } from '@/lib/capas'
import { cuencaDel, ha, km, type ResultadoCerca } from '@/lib/cerca'


type CercaMapProps = {
  usuario: LatLng
  resultados: ResultadoCerca[]
}

/** Anillos de 1/3/5 km alrededor de la persona. */
const ANILLOS = [
  { m: 1000, label: '1 km' },
  { m: 3000, label: '3 km' },
  { m: 5000, label: '5 km' },
]

export default function CercaMap({ usuario, resultados }: CercaMapProps) {
  const cercanos = useMemo(() => resultados.slice(0, 6), [resultados])
  const masCercana = cercanos[0]

  // encuadre equivalente al AjustarVista original (usuario + 3 más cercanas)
  const lats = [usuario[0], ...cercanos.slice(0, 3).map((r) => r.center[0])]
  const lons = [usuario[1], ...cercanos.slice(0, 3).map((r) => r.center[1])]

  return (
    <MapaBase
      encuadre={[
        [Math.min(...lats), Math.min(...lons)],
        [Math.max(...lats), Math.max(...lons)],
      ]}
      rueda
      className="h-full w-full"
    >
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
          pathOptions={{ ...trazoDe(CAPA_DE.anillos), color: CAPA_DE.anillos.color, fill: false }}
        >
          <Tooltip direction="right" offset={[6, 0]}>{a.label}</Tooltip>
        </Circle>
      ))}

      {cercanos.map((r, i) => (
        <Polygon
          key={r.id}
          positions={r.poligono}
          pathOptions={{
            // el polígono del expediente, como en toda la web: contorno oscuro y
            // un velo del color de su estado (el más cercano lleva el borde más grueso)
            color: CAPA_DE.poligono.color,
            weight: i === 0 ? 4.5 : 3,
            fillColor: ESTADO_COLOR[r.estado as EstadoConcesion] ?? '#f0b429',
            fillOpacity: 0.22,
            className: 'capa-poligono',
          }}
        >
          <Tooltip sticky>
            <b>{r.nombre}</b> — {r.estado}
            <br />
            {ha(r.hectareas)} ha en la {cuencaDel(r.cuenca).toLowerCase()}
            {r.traslape ? (
              <>
                <br />
                <b>Se superpone {r.traslape}% con predios de protección hídrica</b>
              </>
            ) : null}
            {r.dentro ? (
              <>
                <br />
                <b>⚠ La ubicación elegida está dentro de esta área</b>
              </>
            ) : (
              <>
                <br />
                A {r.distanciaKm.toFixed(1).replace('.', ',')} km de la ubicación elegida, hacia el <b>{r.cardinal}</b>
              </>
            )}
          </Tooltip>
        </Polygon>
      ))}

      {cercanos.map((r) => (
        <Marker
          key={`bandera-${r.id}`}
          position={r.center}
          icon={banderaIcon(
            ESTADO_COLOR[r.estado as EstadoConcesion] ?? '#f0b429',
            false,
            formaDeEstado(r.estado),
          )}
          zIndexOffset={600}
        >
          <Tooltip direction="top" offset={[0, -34]}>
            <b>{r.nombre}</b> — {r.estado}
            <br />
            {r.dentro ? '⚠ La ubicación elegida está dentro' : `${km(r.distanciaKm)} km hacia el ${r.cardinal}`}
          </Tooltip>
        </Marker>
      ))}

      <CircleMarker
        center={usuario}
        radius={9}
        pathOptions={{ color: CAPA_DE.ubicacion.oscuro, weight: 3, fillColor: CAPA_DE.ubicacion.color, fillOpacity: 1 }}
      >
        <Tooltip direction="top" offset={[0, -10]}>Ubicación elegida</Tooltip>
      </CircleMarker>
    </MapaBase>
  )
}
