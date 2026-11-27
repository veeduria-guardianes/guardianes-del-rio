'use client'

/**
 * Mapa de cada ficha del territorio (río, reserva, acueducto, área hídrica):
 * el mismo MapaBase de toda la web con el elemento de la ficha como
 * protagonista, y SU NOMBRE escrito encima: es lo que dice cuál es cuál.
 * Los acueductos se muestran GENERALIZADOS (círculo amplio) — nunca puntos
 * exactos, por seguridad de las comunidades.
 *
 * El protagonista sale del registro único de capas (lib/capas.ts): mismo
 * color, misma trama y mismo trazo que en /mapa y en las fichas de concesión.
 * Va en su plano (components/mapa/planos-de-capas.tsx): el río y el círculo
 * del acueducto, por encima de todo; las áreas (reserva, interés hídrico) por
 * debajo de los ríos, como en la ficha de concesión.
 */
import { Fragment, useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import L from 'leaflet'
import { Circle, Marker, Polygon, Polyline, Tooltip } from 'react-leaflet'
import { MapaBase, aLL, anilloMayorCasco, circuloLL } from '@/components/mapa/mapa-base'
import { SimboloCapa } from '@/components/mapa/simbolo-capa'
import { crearPlanos, type Planos } from '@/components/mapa/planos-de-capas'
import { rotuloFijo } from '@/components/mapa/rotulo-fijo'
import { Tramas, idTrama } from '@/components/mapa/tramas'
import { CAPA_DE, trazoDe, type Capa, type IdCapa } from '@/lib/capas'
import { cargarCascoUrbano, cargarRiosOsm } from '@/lib/capas-igac'
import { protectedZones } from '@/lib/mapa-data'

type FichaLite = {
  id: string
  tipo: 'reserva' | 'acueducto' | 'rio' | 'area-hidrica'
  titulo: string
  center: [number, number]
}

/** Radio (en metros) del círculo con el que se generaliza cada acueducto. */
const RADIO_GENERALIZADO_M = 1200

const CAPA_DEL_PROTAGONISTA: Record<FichaLite['tipo'], IdCapa> = {
  rio: 'rios',
  reserva: 'reserva',
  acueducto: 'acueducto',
  'area-hidrica': 'area-interes',
}

/** El nombre corto de la ficha, para el rótulo del mapa: «Río Molino (Molino-Pubús)» → «Río Molino». */
const nombreCorto = (titulo: string) => titulo.split(/ — | \(/)[0]

/** ¿El tramo OSM pertenece al río de la ficha? (nombre normalizado) */
function esElRio(nombreFicha: string, nombreTramo: string | undefined): boolean {
  if (!nombreTramo) return false
  const limpio = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^r[ií]o\s+/, '')
  const f = limpio(nombreFicha.replace(' (Molino-Pubús)', ''))
  const t = limpio(nombreTramo)
  return t.includes(f.split(' ')[0])
}

/** Un área con su línea: relleno claro, rayas y el trazo de su capa. */
function AreaDeCapa({ capa, prefijo, renderer, positions, children }: { capa: Capa; prefijo: string; renderer: Planos['territorio']; positions: [number, number][]; children?: ReactNode }) {
  return (
    <>
      <Polygon positions={positions} renderer={renderer} interactive={false} pathOptions={{ stroke: false, fillColor: capa.relleno, fillOpacity: 0.7 }} />
      <Polygon
        positions={positions}
        renderer={renderer}
        interactive={false}
        pathOptions={{ stroke: false, fillColor: `url(#${idTrama(capa, prefijo, 'territorio')})`, fillOpacity: 1 }}
      />
      <Polygon positions={positions} renderer={renderer} pathOptions={{ ...trazoDe(capa), color: capa.color, fill: false, className: `capa capa-${capa.id}` }}>
        {children}
      </Polygon>
    </>
  )
}

export default function MapaFicha({ ficha }: { ficha: FichaLite }) {
  const prefijo = useId().replace(/[^a-zA-Z0-9]/g, '')
  // un dibujante por plano: es lo que fija el orden de pintado
  const planos = useMemo<Planos>(crearPlanos, [])
  const [tramos, setTramos] = useState<Awaited<ReturnType<typeof cargarRiosOsm>>>(null)
  const [casco, setCasco] = useState<[number, number][] | null>(null)
  const [reservas, setReservas] = useState<number[][] | null>(null)
  const [zonaDeReserva, setZonaDeReserva] = useState('')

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
          type DeReserva = { properties: { tipo_zonificacion?: string }; geometry: { type: string; coordinates: unknown } }
          const partes = (d.features as DeReserva[]).flatMap((f) =>
            (f.geometry.type === 'Polygon'
              ? [f.geometry.coordinates as number[][][]]
              : (f.geometry.coordinates as number[][][][])
            ).map((p) => ({ p, zona: String(f.properties.tipo_zonificacion ?? '') })),
          )
          const mayor = partes.reduce((m, x) => (x.p[0].length > m.p[0].length ? x : m))
          setReservas(mayor.p[0])
          setZonaDeReserva(mayor.zona)
        })
        .catch(() => {})
    }
    return () => {
      vivo = false
    }
  }, [ficha.tipo])

  const zonaHidrica = useMemo(() => protectedZones.find((z) => z.id === ficha.id), [ficha.id])
  const esRio = ficha.tipo === 'rio'
  const esAcueducto = ficha.tipo === 'acueducto'
  const protagonista = CAPA_DE[CAPA_DEL_PROTAGONISTA[ficha.tipo]]

  const tramosDelRio = (tramos ?? []).filter((t) => esElRio(ficha.titulo, t.properties.nombre))

  // dónde va el nombre del protagonista: en mitad del tramo más largo del río,
  // en el borde norte del círculo del acueducto (nunca en su centro), o en el
  // centro del área
  const sitioDelRotulo = useMemo<[number, number] | null>(() => {
    if (esRio) {
      const coords = [...tramosDelRio].sort((a, b) => b.geometry.coordinates.length - a.geometry.coordinates.length)[0]?.geometry.coordinates
      if (!coords?.length) return null
      const [lon, lat] = coords[Math.floor(coords.length / 2)]
      return [lat, lon]
    }
    if (esAcueducto) return circuloLL(ficha.center, RADIO_GENERALIZADO_M, 4)[1]
    const anillo = reservas ?? zonaHidrica?.area
    if (!anillo?.length) return null
    const c = L.latLngBounds(anillo as unknown as L.LatLngExpression[]).getCenter()
    return [c.lat, c.lng]
  }, [esRio, esAcueducto, ficha.center, tramosDelRio, reservas, zonaHidrica])

  // encuadre: protagonista + ciudad (para percibir distancia); la red de
  // fondo la pone MapaBase
  const principal: [number, number][] = esAcueducto
    ? circuloLL(ficha.center, RADIO_GENERALIZADO_M * 1.15)
    : esRio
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
      <MapaBase encuadre={bounds} hidro="todas" redAtenuada={esRio} className="h-[340px] w-full md:h-[400px]">
        <Tramas prefijo={prefijo} plano="territorio" renderer={planos.territorio} />

        {/* el protagonista según el tipo de ficha */}
        {esRio &&
          tramosDelRio.map((t, i) => (
            <Fragment key={`rio-prop-${i}`}>
              {/* halo debajo del cauce, para que resalte sobre cualquier fondo */}
              <Polyline
                positions={aLL(t.geometry.coordinates as unknown as number[][])}
                renderer={planos.poligono}
                interactive={false}
                pathOptions={{ color: '#FFFDF8', weight: 10, opacity: 0.9 }}
              />
              <Polyline
                positions={aLL(t.geometry.coordinates as unknown as number[][])}
                renderer={planos.poligono}
                pathOptions={{ color: protagonista.color, weight: 6.5, opacity: 1, className: 'capa capa-rios' }}
              >
                <Tooltip sticky>{t.properties.nombre}</Tooltip>
              </Polyline>
            </Fragment>
          ))}

        {reservas && (
          <AreaDeCapa capa={CAPA_DE.reserva} prefijo={prefijo} renderer={planos.territorio} positions={aLL(reservas)}>
            <Tooltip sticky>Reserva Forestal Central (Ley 2ª de 1959) — zona {zonaDeReserva}</Tooltip>
          </AreaDeCapa>
        )}

        {zonaHidrica && (
          <AreaDeCapa capa={CAPA_DE['area-interes']} prefijo={prefijo} renderer={planos.territorio} positions={zonaHidrica.area}>
            <Tooltip sticky>{zonaHidrica.name}</Tooltip>
          </AreaDeCapa>
        )}

        {/* acueducto: SOLO el círculo amplio. Sin banderita ni marca en el
            centro: la regla es no publicar ningún punto de bocatoma. */}
        {esAcueducto && (
          <Circle
            center={ficha.center}
            radius={RADIO_GENERALIZADO_M}
            renderer={planos.poligono}
            pathOptions={{ ...trazoDe(protagonista), color: protagonista.oscuro, fillColor: protagonista.color, fillOpacity: 0.22, className: 'capa capa-acueducto' }}
          >
            <Tooltip sticky>{ficha.titulo} — zona generalizada por seguridad (±1,2 km)</Tooltip>
          </Circle>
        )}

        {/* el nombre del protagonista, escrito sobre el mapa */}
        {sitioDelRotulo && (
          <Marker position={sitioDelRotulo} icon={rotuloFijo(nombreCorto(ficha.titulo), protagonista.oscuro)} interactive={false} keyboard={false} zIndexOffset={880} />
        )}
      </MapaBase>
      <LeyendaDeLaFicha ficha={ficha} protagonista={protagonista} />
    </div>
  )
}

/** Qué es cada cosa del mapa, con su símbolo exacto. */
function LeyendaDeLaFicha({ ficha, protagonista }: { ficha: FichaLite; protagonista: Capa }) {
  return (
    <div className="border-t border-line bg-paper px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
      <ul className="flex flex-col gap-1.5">
        <li className="flex items-center gap-3">
          <span className="w-[58px] shrink-0" aria-hidden="true">
            <SimboloCapa capa={CAPA_DEL_PROTAGONISTA[ficha.tipo]} />
          </span>
          <span>
            Protagonista de esta ficha: <b className="text-forest">{ficha.titulo}</b>.
          </span>
        </li>
        <li className="flex items-center gap-3">
          <span className="w-[58px] shrink-0" aria-hidden="true">
            <SimboloCapa capa="rios" />
          </span>
          <span>
            {ficha.tipo === 'rio'
              ? 'Los demás ríos y quebradas, finos y pálidos: solo sirven de referencia.'
              : 'Ríos y quebradas (azul; más grueso el río Cauca).'}
          </span>
        </li>
        <li className="flex items-center gap-3">
          <span className="w-[58px] shrink-0" aria-hidden="true">
            <SimboloCapa capa="ciudad" />
          </span>
          <span>Casco urbano de Popayán, como referencia de distancia.</span>
        </li>
      </ul>
      {ficha.tipo === 'acueducto' && (
        <p className="mt-1.5">
          Ubicación GENERALIZADA por seguridad (±1,2 km): la veeduría nunca publica puntos exactos de bocatomas.
        </p>
      )}
      {ficha.tipo === 'area-hidrica' && <p className="mt-1.5">Ubicación de referencia: la figura se ajustará cuando el municipio haga pública la capa oficial.</p>}
    </div>
  )
}
