'use client'

/**
 * Mapa de cada ficha del territorio (río, reserva, acueducto, área hídrica):
 * el elemento de la ficha es el protagonista; la red hídrica, el casco
 * urbano y la brújula dan contexto para ubicarse. Los acueductos se
 * muestran GENERALIZADOS (círculo amplio) — nunca puntos exactos.
 */
import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Circle, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { protectedZones } from '@/lib/mapa-data'
import { banderaIcon } from '@/lib/bandera'
import { BrujulaNorte } from '@/components/mapa/brujula'

type FichaLite = {
  id: string
  tipo: 'reserva' | 'acueducto' | 'rio' | 'area-hidrica'
  titulo: string
  center: [number, number]
}

type TramoLite = {
  properties: { nombre: string; nivel: string }
  geometry: { type: 'LineString'; coordinates: number[][] }
}

function AjustarVista({ bounds }: { bounds: L.LatLngBoundsExpression }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 })
  }, [map, bounds])
  return null
}

function aLL(coords: number[][]): [number, number][] {
  return coords.map(([lon, lat]) => [lat, lon] as [number, number])
}

/** ¿El tramo OSM pertenece al río de la ficha? (nombre normalizado) */
function esElRio(nombreFicha: string, nombreTramo: string | undefined): boolean {
  if (!nombreTramo) return false
  const limpio = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^r[ií]o\s+/, '')
  const f = limpio(nombreFicha.replace(' (Molino-Pubús)', ''))
  const t = limpio(nombreTramo)
  return t.includes(f.split(' ')[0])
}

export default function MapaFicha({ ficha }: { ficha: FichaLite }) {
  const [rios, setRios] = useState<TramoLite[] | null>(null)
  const [casco, setCasco] = useState<number[][] | null>(null)
  const [reservas, setReservas] = useState<number[][][][] | null>(null)

  useEffect(() => {
    let vivo = true
    fetch('/data/osm/red-hidrica-osm.geo.json?v=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => vivo && d && setRios(d.features.filter((t: TramoLite) => t.properties.nivel !== 'menor')))
      .catch(() => {})
    fetch('/data/igac/casco-urbano.geo.json?v=3')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!vivo || !d) return
        const g = d.features[0].geometry
        const mayor = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).reduce(
          (m: number[][][], p: number[][][]) => (p[0].length > m[0].length ? p : m),
        )
        setCasco(mayor[0])
      })
      .catch(() => {})
    if (ficha.tipo === 'reserva') {
      fetch('/data/igac/reservas-forestales.geo.json?v=2')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!vivo || !d) return
          setReservas(
            d.features.flatMap((f: { geometry: { type: string; coordinates: unknown } }) =>
              f.geometry.type === 'Polygon'
                ? [f.geometry.coordinates as number[][][]]
                : (f.geometry.coordinates as number[][][][]),
            ),
          )
        })
        .catch(() => {})
    }
    return () => {
      vivo = false
    }
  }, [ficha.tipo])

  const zonaHidrica = useMemo(
    () => protectedZones.find((z) => z.id === ficha.id),
    [ficha.id],
  )
  const esAcueducto = ficha.tipo === 'acueducto'
  const radioGeneralizado = 1200 // m — generalización deliberada por seguridad

  // encuadre: geometría protagonista + ciudad (para percibir distancia)
  const principal: [number, number][] =
    ficha.tipo === 'rio'
      ? (rios ?? [])
          .filter((t) => esElRio(ficha.titulo, t.properties.nombre))
          .flatMap((t) => aLL(t.geometry.coordinates))
      : ficha.tipo === 'reserva'
        ? (reservas ?? []).flatMap((pol) => aLL(pol[0]))
        : ficha.tipo === 'area-hidrica'
          ? (zonaHidrica?.area ?? [ficha.center])
          : (() => {
            const pasos = 36
            const dLat = radioGeneralizado / 111320
            const dLon = radioGeneralizado / (111320 * Math.cos((ficha.center[0] * Math.PI) / 180))
            return Array.from({ length: pasos + 1 }, (_, i) => {
              const t = (i / pasos) * 2 * Math.PI
              return [ficha.center[0] + dLat * Math.sin(t), ficha.center[1] + dLon * Math.cos(t)] as [number, number]
            })
          })()
  const bounds: L.LatLngBoundsExpression = L.latLngBounds([
    ...(principal.length ? principal : [ficha.center]),
    ...(casco ?? []).map(([lon, lat]) => [lat, lon] as [number, number]),
  ])

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <MapContainer center={ficha.center} zoom={12} scrollWheelZoom={false} className="h-[340px] w-full md:h-[400px]">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          className="map-tiles-soft"
        />
        <AjustarVista bounds={bounds} />
        <BrujulaNorte />

        {casco && (
          <Polygon
            positions={aLL(casco)}
            pathOptions={{ color: '#366f77', weight: 2, fillColor: '#366f77', fillOpacity: 0.08 }}
            interactive={false}
          />
        )}

        {(rios ?? []).map((t, i) => {
          const protagonista = ficha.tipo === 'rio' && esElRio(ficha.titulo, t.properties.nombre)
          return (
            <Polyline
              key={`rio-${i}`}
              positions={aLL(t.geometry.coordinates)}
              pathOptions={{
                color: protagonista ? '#2f7fb8' : t.properties.nivel === 'cauca' ? '#2f7fb8' : '#4f9fd4',
                weight: protagonista ? 5 : t.properties.nivel === 'cauca' ? 4 : 1.6,
                opacity: protagonista ? 0.95 : 0.6,
              }}
            >
              {t.properties.nombre && <Tooltip sticky>{t.properties.nombre}</Tooltip>}
            </Polyline>
          )
        })}

        {reservas?.map((pol, i) => (
          <Polygon
            key={`reserva-${i}`}
            positions={aLL(pol[0])}
            pathOptions={{ color: '#6f9a1f', weight: 1, fillColor: '#9dc044', fillOpacity: 0.22 }}
          >
            <Tooltip sticky>Reserva Forestal Central (Ley 2ª)</Tooltip>
          </Polygon>
        ))}

        {zonaHidrica && (
          <Polygon
            positions={zonaHidrica.area}
            pathOptions={{ color: '#366f77', weight: 2, fillColor: '#7fb9e6', fillOpacity: 0.2, dashArray: '6 4' }}
          >
            <Tooltip sticky>{zonaHidrica.name}</Tooltip>
          </Polygon>
        )}

        {esAcueducto && (
          <>
            <Circle
              center={ficha.center}
              radius={radioGeneralizado}
              pathOptions={{ color: '#7fb9e6', weight: 2, fillColor: '#7fb9e6', fillOpacity: 0.18, dashArray: '6 4' }}
            >
              <Tooltip sticky>
                {ficha.titulo} — zona generalizada por seguridad (±1,2 km)
              </Tooltip>
            </Circle>
            <Marker position={ficha.center} icon={banderaIcon('#7fb9e6', false, 'viabilizada')} zIndexOffset={700}>
              <Tooltip direction="top" offset={[0, -34]}>
                <b>{ficha.titulo}</b>
              </Tooltip>
            </Marker>
          </>
        )}
      </MapContainer>
      <p className="border-t border-line bg-paper px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
        {esAcueducto
          ? 'Ubicación GENERALIZADA por seguridad (±1,2 km): nunca publicamos puntos exactos de bocatomas. Azul: red hídrica; contorno: casco urbano de Popayán.'
          : 'Azul: red hídrica (los tramos gruesos son el protagonista de esta ficha); contorno verde-agua: casco urbano de Popayán como referencia de distancia.'}
      </p>
    </div>
  )
}
