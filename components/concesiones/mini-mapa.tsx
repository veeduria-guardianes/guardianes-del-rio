'use client'

/**
 * Mini-mapa de UNA solicitud minera: el mismo MapaBase de toda la web,
 * vestido con el expediente como protagonista (polígono en su color de
 * estado + banderita). El encuadre incluye el casco urbano para que se
 * perciba de un golpe si el expediente queda lejos de la ciudad.
 */
import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { Marker, Polygon, Tooltip } from 'react-leaflet'
import { MapaBase, aLL, anilloMayorCasco, circuloLL } from '@/components/mapa/mapa-base'
import { cargarCascoUrbano } from '@/lib/capas-igac'
import { ESTADO_COLOR, type EstadoConcesion } from '@/lib/mapa-data'
import { banderaIcon, formaDeEstado } from '@/lib/bandera'

type MiniMapaProps = {
  codigo: string
  nombre: string
  hectareas: number
  estado: EstadoConcesion
  center: [number, number]
}

export default function MiniMapaConcesion({ codigo, nombre, hectareas, estado, center }: MiniMapaProps) {
  const [poligono, setPoligono] = useState<number[][] | null>(null)
  const [casco, setCasco] = useState<[number, number][] | null>(null)

  useEffect(() => {
    let vivo = true
    fetch('/data/concesiones-geo.json?v=2')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!vivo || !d) return
        const f = d.features.find((x: { properties: { id: string } }) => x.properties.id === codigo)
        if (f) setPoligono(f.geometry.coordinates[0])
      })
      .catch(() => {})
    cargarCascoUrbano().then((c) => {
      if (vivo && c && c[0]) setCasco(aLL(anilloMayorCasco(c[0])))
    })
    return () => {
      vivo = false
    }
  }, [codigo])

  const color = ESTADO_COLOR[estado]
  const radioMetros = poligono ? 0 : Math.sqrt((hectareas * 10000) / Math.PI)
  const circulo = useMemo(() => circuloLL(center, radioMetros * 1.3), [center, radioMetros])
  const centroReal: [number, number] = useMemo(() => {
    if (!poligono) return center
    let sLat = 0
    let sLon = 0
    for (const [lon, lat] of poligono) {
      sLat += lat
      sLon += lon
    }
    return [sLat / poligono.length, sLon / poligono.length]
  }, [poligono, center])

  // encuadre: el polígono Y la ciudad juntos (caché compartida con MapaBase)
  const bounds: L.LatLngBoundsExpression = L.latLngBounds([
    ...(poligono ? aLL(poligono) : circulo),
    ...(casco ?? []),
  ])

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <MapaBase encuadre={bounds} className="h-[340px] w-full md:h-[400px]">
        {poligono ? (
          <Polygon
            positions={aLL(poligono)}
            pathOptions={{ color, weight: 3, fillColor: color, fillOpacity: 0.35 }}
          >
            <Tooltip sticky>
              <b>{nombre}</b> — {hectareas.toLocaleString('es-CO')} ha · {estado}
            </Tooltip>
          </Polygon>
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
        <Marker position={centroReal} icon={banderaIcon(color, false, formaDeEstado(estado))} zIndexOffset={800}>
          <Tooltip direction="top" offset={[0, -34]}>
            <b>{nombre}</b> — {estado}
          </Tooltip>
        </Marker>
      </MapaBase>
      <p className="border-t border-line bg-paper px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
        {poligono
          ? 'Polígono oficial de la ANM (shapefile 9-nov-2026). Azul: red hídrica; contorno verde-agua: casco urbano de Popayán como referencia de distancia.'
          : 'Este expediente aún no tiene polígono publicado: se muestra el área equivalente en su ubicación aproximada.'}
      </p>
    </div>
  )
}
