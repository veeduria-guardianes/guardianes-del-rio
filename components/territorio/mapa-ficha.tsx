'use client'

/**
 * Mapa de cada ficha del territorio (río, reserva, acueducto, área hídrica):
 * el mismo MapaBase de toda la web con el elemento de la ficha como
 * protagonista. Los acueductos se muestran GENERALIZADOS (círculo amplio) —
 * nunca puntos exactos, por seguridad de las comunidades.
 */
import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { Circle, Marker, Polygon, Polyline, Tooltip } from 'react-leaflet'
import { MapaBase, aLL, anilloMayorCasco, circuloLL } from '@/components/mapa/mapa-base'
import { cargarCascoUrbano, cargarRiosOsm } from '@/lib/capas-igac'
import { protectedZones } from '@/lib/mapa-data'
import { banderaIcon } from '@/lib/bandera'

type FichaLite = {
  id: string
  tipo: 'reserva' | 'acueducto' | 'rio' | 'area-hidrica'
  titulo: string
  center: [number, number]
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
  const [tramos, setTramos] = useState<Awaited<ReturnType<typeof cargarRiosOsm>>>(null)
  const [casco, setCasco] = useState<[number, number][] | null>(null)
  const [reservas, setReservas] = useState<number[][] | null>(null)

  useEffect(() => {
    let vivo = true
    cargarRiosOsm().then((t) => vivo && setTramos(t))
    cargarCascoUrbano().then((c) => {
      if (vivo && c && c[0]) setCasco(aLL(anilloMayorCasco(c[0])))
    })
    if (ficha.tipo === 'reserva') {
      fetch('/data/igac/reservas-forestales.geo.json?v=2')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!vivo || !d) return
          const mayor = d.features
            .flatMap((f: { geometry: { type: string; coordinates: unknown } }) =>
              f.geometry.type === 'Polygon'
                ? [f.geometry.coordinates as number[][][]]
                : (f.geometry.coordinates as number[][][][]),
            )
            .reduce((m: number[][][], p: number[][][]) => (p[0].length > m[0].length ? p : m))
          setReservas(mayor[0])
        })
        .catch(() => {})
    }
    return () => {
      vivo = false
    }
  }, [ficha.tipo])

  const zonaHidrica = useMemo(() => protectedZones.find((z) => z.id === ficha.id), [ficha.id])
  const esAcueducto = ficha.tipo === 'acueducto'
  const radioGeneralizado = 1200 // m — generalización deliberada por seguridad

  const tramosDelRio = (tramos ?? []).filter((t) => esElRio(ficha.titulo, t.properties.nombre))

  // encuadre: protagonista + ciudad (para percibir distancia); la red de
  // fondo la pone MapaBase
  const principal: [number, number][] = esAcueducto
    ? circuloLL(ficha.center, radioGeneralizado * 1.15)
    : ficha.tipo === 'rio'
      ? tramosDelRio.flatMap((t) => aLL(t.geometry.coordinates as unknown as number[][]))
      : ficha.tipo === 'reserva'
        ? reservas
          ? aLL(reservas)
          : []
        : zonaHidrica?.area ?? [ficha.center]
  const bounds: L.LatLngBoundsExpression = L.latLngBounds([
    ...(principal.length ? principal : [ficha.center]),
    ...(casco ?? []),
  ])

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <MapaBase encuadre={bounds} hidro="todas" className="h-[340px] w-full md:h-[400px]">
        {/* protagonista según el tipo de ficha */}
        {ficha.tipo === 'rio' &&
          tramosDelRio.map((t, i) => (
            <Polyline
              key={`rio-prop-${i}`}
              positions={aLL(t.geometry.coordinates as unknown as number[][])}
              pathOptions={{ color: '#2f7fb8', weight: 5, opacity: 0.95 }}
            >
              <Tooltip sticky>{t.properties.nombre}</Tooltip>
            </Polyline>
          ))}

        {reservas && (
          <Polygon
            positions={aLL(reservas)}
            pathOptions={{ color: '#6f9a1f', weight: 1, fillColor: '#9dc044', fillOpacity: 0.22 }}
          >
            <Tooltip sticky>Reserva Forestal Central (Ley 2ª) — masa principal</Tooltip>
          </Polygon>
        )}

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
      </MapaBase>
      <p className="border-t border-line bg-paper px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
        {esAcueducto
          ? 'Ubicación GENERALIZADA por seguridad (±1,2 km): nunca publicamos puntos exactos de bocatomas. Azul: red hídrica; contorno: casco urbano de Popayán.'
          : 'Azul: red hídrica (los tramos gruesos son el protagonista de esta ficha); contorno: casco urbano de Popayán como referencia de distancia.'}
      </p>
    </div>
  )
}
