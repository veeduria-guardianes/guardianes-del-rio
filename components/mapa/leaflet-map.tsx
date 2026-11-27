'use client'

import 'leaflet/dist/leaflet.css'
import { Fragment, useEffect, useId, useMemo, useState } from 'react'
import { Circle, MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import {
  MAP_CENTER,
  MAP_ZOOM,
  aqueducts,
  concessions,
  expedientesPorRio,
  ESTADO_COLOR,
  protectedZones,
  rivers,
  type EstadoConcesion,
  type LatLng,
  type LayerId,
} from '@/lib/mapa-data'
import { aLeaflet, cargarPoligonos, centroidePoligono, type GeoJSONConcesiones } from '@/lib/poligonos-reales'
import { banderaIcon, formaDeEstado } from '@/lib/bandera'
import { CAPA_DE, tieneTrama, trazoDe } from '@/lib/capas'
import { Tramas, idTrama } from '@/components/mapa/tramas'
import '@/components/mapa/clases-de-capa'
import { crearPlanos, PlanosEnElMapa, type Planos } from '@/components/mapa/planos-de-capas'
import { CapasPot, SitiosMinerosPot } from '@/components/mapa/capas-pot'
import { cargarPot, cargarSitiosMinerosPot, type PotGeoJSON, type SitiosMinerosPot as SitiosMinerosPotDatos } from '@/lib/pot-data'
import {
  cargarZonificacion,
  cargarZonificacionPopayan,
  familiaPorClase,
  aLeafletZonificacion,
  simplificarAnillo,
  type ZonificacionGeoJSON,
} from '@/lib/zonificacion-data'
import {
  aLeafletIgac,
  aLeafletReservas,
  cargarCascoUrbano,
  cargarRiosOsm,
  type SectorUrbano as SectorUrbanoProps,
  type TramoAgua as TramoAguaProps,
  cargarLimiteMunicipal,
  cargarReservasForestales,
  type DrenajeIgac as DrenajeIgacProps,
  type LimiteMunicipal as LimiteMunicipalProps,
  type ReservaForestal as ReservaForestalProps,
} from '@/lib/capas-igac'

/** Radio (en metros) del círculo con el que se generaliza cada acueducto:
 *  la ubicación de bocatomas e instalaciones nunca se publica como un punto. */
const RADIO_ACUEDUCTO_M = 1200

/** El grosor dice la jerarquía del cauce: el Cauca, luego los ríos, las quebradas… */
const PESO_POR_NIVEL: Record<string, number> = { cauca: 6, rio: 3, quebrada: 1.6, menor: 0.9 }
const OPACIDAD_POR_NIVEL: Record<string, number> = { cauca: 0.95, rio: 0.85, quebrada: 0.75, menor: 0.5 }

type LeafletMapProps = {
  activeLayers: Record<LayerId, boolean>
  selectedId: string | null
  focus: { center: LatLng; zoom: number; key: number } | null
  onSelect: (id: string) => void
}

/** Centro aproximado de una figura: para la banderita de la reserva forestal. */
function centroPoligono(geom: { type: string; coordinates: number[][][] | number[][][][] }): [number, number] {
  const pols = geom.type === 'Polygon' ? [geom.coordinates as number[][][]] : (geom.coordinates as number[][][][])
  let sLat = 0
  let sLon = 0
  let n = 0
  const mayor = pols.reduce((mejor, pol) => (pol[0].length > mejor[0].length ? pol : mejor))
  for (const [lon, lat] of mayor[0]) {
    sLat += lat
    sLon += lon
    n += 1
  }
  return [sLat / n, sLon / n]
}

/** Reporta el nivel de zoom para la generalización por escala
 *  (metodología cartográfica: más detalle solo al acercarse). */
function EscalaActual({ onZoom }: { onZoom: (z: number) => void }) {
  const map = useMap()
  useEffect(() => {
    const fn = () => onZoom(map.getZoom())
    fn()
    map.on('zoomend', fn)
    return () => {
      map.off('zoomend', fn)
    }
  }, [map, onZoom])
  return null
}

function ResizeWatcher() {
  const map = useMap()
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])
  return null
}

/** Nombre OSM de un cauce → id de su ficha de río (si es uno de los 4 vigilados). */
function fichaRioPorNombre(nombre: string | undefined): string | null {
  if (!nombre) return null
  const n = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  if (n.includes('cauca')) return 'rio-cauca'
  if (n.includes('pisoje')) return 'rio-pisoje'
  if (n.includes('piedras')) return 'rio-las-piedras'
  if (n.includes('molino')) return 'rio-molino'
  return null
}

function FocusController({ focus }: { focus: LeafletMapProps['focus'] }) {
  const map = useMap()
  useEffect(() => {
    if (focus) map.flyTo(focus.center, focus.zoom, { duration: 0.8 })
  }, [focus, map])
  return null
}

export default function LeafletMap({ activeLayers, selectedId, focus, onSelect }: LeafletMapProps) {
  const prefijo = useId().replace(/[^a-zA-Z0-9]/g, '')
  // un dibujante por plano: es lo que fija el orden de pintado (los polígonos de
  // los expedientes, siempre encima de las capas que se enciendan o lleguen después)
  const planos = useMemo<Planos>(crearPlanos, [])
  const [datosReales, setDatosReales] = useState<GeoJSONConcesiones | null>(null)
  const [limiteMunicipal, setLimiteMunicipal] = useState<LimiteMunicipalProps | null>(null)
  const [reservasForestales, setReservasForestales] = useState<ReservaForestalProps[] | null>(null)
  const [cascoUrbano, setCascoUrbano] = useState<SectorUrbanoProps[] | null>(null)
  const [riosOsm, setRiosOsm] = useState<TramoAguaProps[] | null>(null)
  const [zonificacion, setZonificacion] = useState<ZonificacionGeoJSON | null>(null)
  const [zonificacionPty, setZonificacionPty] = useState<ZonificacionGeoJSON | null>(null)
  const [pot, setPot] = useState<PotGeoJSON | null>(null)
  const [sitiosPot, setSitiosPot] = useState<SitiosMinerosPotDatos | null>(null)
  const [zoomActual, setZoomActual] = useState(MAP_ZOOM)

  // Carga diferida: el GeoJSON de 2,7 MB solo se descarga al activar la capa
  useEffect(() => {
    if (activeLayers.zonificacion && !zonificacion) {
      cargarZonificacion().then(setZonificacion)
    }
  }, [activeLayers.zonificacion, zonificacion])

  // Igual de diferidas: las capas del POT (Acuerdo 006 de 2002) solo se descargan al encenderse
  useEffect(() => {
    if (activeLayers.pot && !pot) cargarPot().then((d) => d && setPot(d))
  }, [activeLayers.pot, pot])

  useEffect(() => {
    if (activeLayers.potMinas && !sitiosPot) cargarSitiosMinerosPot().then((d) => d && setSitiosPot(d))
  }, [activeLayers.potMinas, sitiosPot])

  useEffect(() => {
    cargarPoligonos().then(setDatosReales)
    cargarLimiteMunicipal().then(setLimiteMunicipal)
    cargarReservasForestales().then(setReservasForestales)
    cargarCascoUrbano().then(setCascoUrbano)
    cargarRiosOsm().then(setRiosOsm)
    cargarZonificacionPopayan().then(setZonificacionPty)
  }, [])

  function layerOf(status: string): LayerId {
    if (status === 'En espera') return 'tramite'
    if (status === 'Título vigente') return 'otorgados'
    if (status === 'Viabilizada') return 'viabilizadas'
    return 'tramite'
  }

  return (
    <MapContainer
      center={MAP_CENTER}
      zoom={MAP_ZOOM}
      minZoom={9}
      scrollWheelZoom
      className="size-full bg-mist"
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        className="map-tiles-soft"
      />
      <ResizeWatcher />
      <FocusController focus={focus} />
      <EscalaActual onZoom={setZoomActual} />
      <PlanosEnElMapa />
      <Tramas prefijo={prefijo} plano="suelo" renderer={planos.suelo} />
      <Tramas prefijo={prefijo} plano="territorio" renderer={planos.territorio} />

      {/* CAPAS OFICIALES IGAC: casco urbano + límite municipal.
          Fuentes: mapas.igac.gov.co (servicios ArcGIS REST). La capa IGAC de
          drenajes 500k se retiró: sus líneas rectas no coinciden con el mapa
          base — la capa OSM de arriba es fiel. */}

      {/* CASCO URBANO de Popayán: UN perímetro continuo (sectores censales
          DANE disueltos, sin bordes internos). La división oficial en 9
          comunas de Planeación la reemplazará cuando se publique. */}
      {cascoUrbano &&
        cascoUrbano.flatMap((s, i) => {
          const g = s.geometry
          const pols: number[][][][] =
            g.type === 'Polygon'
              ? [g.coordinates as unknown as number[][][]]
              : (g.coordinates as unknown as number[][][][])
          return pols.map((pol, j) => (
            <Polygon
              key={`igac-casco-${i}-${j}`}
              positions={pol.map((anillo) => aLeafletIgac(anillo))}
              renderer={planos.territorio}
              pathOptions={{
                color: CAPA_DE.ciudad.oscuro,
                weight: 2.2,
                fillColor: CAPA_DE.ciudad.relleno,
                fillOpacity: CAPA_DE.ciudad.opacidadRelleno ?? 0.6,
              }}
              className="capa-ciudad capa-con-halo"
            >
              <Tooltip sticky>
                <b>Casco urbano de Popayán</b>
                <br />
                {s.properties.area_km2.toLocaleString('es-CO')} km² de ciudad
                <br />
                <span style={{ fontSize: '0.85em' }}>
                  Fuente: IGAC — sectores censales urbanos agrupados. La
                  división oficial en 9 comunas aparecerá cuando
                  Planeación Municipal la haga pública.
                </span>
              </Tooltip>
            </Polygon>
          ))
        })}

      {limiteMunicipal && (
        <Polygon
          key="igac-limite"
          positions={aLeafletIgac(limiteMunicipal.geometry.coordinates[0])}
          renderer={planos.territorio}
          pathOptions={{ ...trazoDe(CAPA_DE.limite), color: CAPA_DE.limite.color, fill: false }}
          className="capa-limite"
        >
          <Tooltip sticky>
            <b>Límite municipal de {limiteMunicipal.properties.nombre}</b>
            <br />
            POT {limiteMunicipal.properties.pot_aprobacion} · vigencia{' '}
            {limiteMunicipal.properties.pot_vigencia}
            <br />
            <span style={{ fontSize: '0.85em' }}>Fuente: IGAC — datosnacionalespot</span>
          </Tooltip>
        </Polygon>
      )}

      {/* RED HÍDRICA JERÁRQUICA del municipio (OSM, 157 vías): el grosor
          cuenta la jerarquía — el Cauca, que recoge a todos, va grueso y
          con halo crema hasta salir del municipio; los ríos afluentes en
          medio; las quebradas nombradas finas; y las menores, muy finas,
          proporcionales a su tamaño real. Los 4 ríos vigilados abren su
          ficha al hacer clic. */}
      {riosOsm &&
        activeLayers.rios &&
        riosOsm.flatMap((d, i) => {
          const ficha = fichaRioPorNombre(d.properties.nombre)
          const nivel = d.properties.nivel ?? 'quebrada'
          // un solo azul para toda la red hídrica: la jerarquía la dice el grosor
          const estilo = {
            color: CAPA_DE.rios.color,
            weight: PESO_POR_NIVEL[nivel] ?? 1.6,
            opacity: OPACIDAD_POR_NIVEL[nivel] ?? 0.75,
          }
          // generalización por escala: quebradas desde z13, menores desde z14
          const visible =
            nivel === 'cauca' ||
            nivel === 'rio' ||
            (nivel === 'quebrada' && zoomActual >= 13) ||
            (nivel === 'menor' && zoomActual >= 14)
          if (!visible) return []
          const posiciones = aLeafletIgac(d.geometry.coordinates as unknown as number[][])
          const principal = (
            <Polyline
              key={`osm-agua-${i}`}
              positions={posiciones}
              renderer={planos.agua}
              pathOptions={{ ...estilo, className: 'capa-rios' }}
              eventHandlers={
                ficha
                  ? { click: () => { window.location.href = `/territorio/${ficha}` } }
                  : undefined
              }
            >
              {d.properties.nombre && (
                <Tooltip sticky>
                  {d.properties.nombre}
                  {ficha && (
                    <span style={{ fontSize: '0.85em', color: '#366f77' }}>
                      {' '}
                      · clic para abrir su ficha
                    </span>
                  )}
                </Tooltip>
              )}
            </Polyline>
          )
          // El Cauca lleva un halo crema que lo hace protagonista
          if (nivel === 'cauca') {
            return [
              <Polyline
                key={`osm-agua-casing-${i}`}
                positions={posiciones}
                renderer={planos.agua}
                pathOptions={{ color: '#fffdf8', weight: 9, opacity: 0.75 }}
                interactive={false}
              />,
              principal,
            ]
          }
          return [principal]
        })}

      {/* ZONIFICACIÓN MUNICIPAL (IGAC 2009, recorte de 54 KB): la vocación
          oficial del suelo se ve SIEMPRE — sin activar nada — con tonos
          suaves que no compiten con las banderitas mineras. Al activar el
          toggle se reemplaza por la capa completa del departamento. */}
      {zonificacionPty &&
        !activeLayers.zonificacion &&
        zonificacionPty.features.flatMap((f, i) => {
          const p = f.properties
          const fam = familiaPorClase(p.clase)
          const capa = CAPA_DE[fam.capa]
          return f.geometry.coordinates.map((parte, j) => {
            const posiciones = parte.map((r) => aLeafletZonificacion(simplificarAnillo(r, 120)))
            return (
              <Fragment key={`zonp-${i}-${j}`}>
                <Polygon
                  positions={posiciones}
                  renderer={planos.suelo}
                  pathOptions={{
                    color: capa.oscuro,
                    weight: 0.8,
                    opacity: 0.6,
                    fillColor: capa.relleno,
                    fillOpacity: 0.45,
                    className: `capa-${capa.id}`,
                  }}
                >
                  <Tooltip sticky>
                    <b>{p.uso_princi}</b>
                    <br />
                    <span style={{ fontSize: '0.85em', color: capa.oscuro }}>{fam.titulo}</span>
                    <br />
                    <span style={{ fontSize: '0.8em' }}>
                      Vocación según IGAC, Zonificación 2009 · con «Cauca completo» activa se ve todo el departamento
                    </span>
                  </Tooltip>
                </Polygon>
                {tieneTrama(capa) && (
                  <Polygon
                    positions={posiciones}
                    renderer={planos.suelo}
                    interactive={false}
                    pathOptions={{ stroke: false, fillColor: `url(#${idTrama(capa, prefijo, 'suelo')})`, fillOpacity: 0.35 }}
                  />
                )}
              </Fragment>
            )
          })
        })}

      {/* ZONIFICACIÓN DE TIERRAS (IGAC 2009): vocación oficial del suelo.
          Carga diferida (2,7 MB solo al activar). Polígonos semitransparentes
          agrupados en 4 familias; popup ciudadano citando al IGAC. */}
      {zonificacion &&
        activeLayers.zonificacion &&
        zonificacion.features.flatMap((f, i) => {
          const p = f.properties
          const fam = familiaPorClase(p.clase)
          // MultiPolygon: cada clase tiene varios parches; cada parte es
          // [anillo exterior, huecos…]. Leaflet acepta varios anillos por polígono.
          const capa = CAPA_DE[fam.capa]
          return f.geometry.coordinates.map((parte, j) => {
            const posiciones = parte.map((r) => aLeafletZonificacion(simplificarAnillo(r, 160)))
            return (
              <Fragment key={`zon-${i}-${j}`}>
                <Polygon
                  positions={posiciones}
                  renderer={planos.suelo}
                  pathOptions={{
                    color: capa.oscuro,
                    weight: 1.2,
                    opacity: 0.7,
                    fillColor: capa.relleno,
                    fillOpacity: 0.75,
                    className: `capa-${capa.id}`,
                  }}
                >
                  <Tooltip sticky>
                    <b>{p.uso_princi}</b>
                    <br />
                    <span style={{ fontSize: '0.85em', color: capa.oscuro }}>{fam.titulo}</span>
                    <br />
                    <span style={{ fontSize: '0.85em' }}>
                      «{p.recomendac?.slice(0, 140) || p.caracteris?.slice(0, 140)}»
                    </span>
                    <br />
                    <span style={{ fontSize: '0.8em' }}>
                      Vocación según IGAC, Zonificación 2009 · Área: {p.area_ha.toLocaleString('es-CO')} ha en el Cauca
                    </span>
                  </Tooltip>
                </Polygon>
                {tieneTrama(capa) && (
                  <Polygon
                    positions={posiciones}
                    renderer={planos.suelo}
                    interactive={false}
                    pathOptions={{ stroke: false, fillColor: `url(#${idTrama(capa, prefijo, 'suelo')})`, fillOpacity: 0.6 }}
                  />
                )}
              </Fragment>
            )
          })
        })}

      {/* POT DE POPAYÁN (Acuerdo 006 de 2002): la clasificación normativa del
          suelo. Va en el plano «suelo», debajo de los ríos y de los expedientes. */}
      {pot && activeLayers.pot && <CapasPot prefijo={prefijo} planos={planos} datos={pot} />}
      {sitiosPot && activeLayers.potMinas && <SitiosMinerosPot prefijo={prefijo} planos={planos} datos={sitiosPot} />}

      {/* RESERVAS FORESTALES LEY 2ª (IGAC): UNA masa verde continua —
          136 fragmentos disueltos en 3 por tipo de zonificación (A/B/Previa
          Decisión), sin costuras internas. Resolución 1922 de 2013. */}
      {reservasForestales &&
        activeLayers.reservas &&
        reservasForestales.map((r, i) => {
          const capa = CAPA_DE.reserva
          const posiciones = aLeafletReservas(r.geometry)
          return (
            <Fragment key={`igac-reserva-${i}`}>
              <Polygon
                positions={posiciones}
                renderer={planos.territorio}
                interactive={false}
                pathOptions={{ stroke: false, fillColor: capa.relleno, fillOpacity: 0.7 }}
              />
              <Polygon
                positions={posiciones}
                renderer={planos.territorio}
                interactive={false}
                pathOptions={{ stroke: false, fillColor: `url(#${idTrama(capa, prefijo, 'territorio')})`, fillOpacity: 1 }}
              />
              <Polygon
                positions={posiciones}
                renderer={planos.territorio}
                pathOptions={{ ...trazoDe(capa, -1), color: capa.color, fill: false, className: 'capa-reserva' }}
              >
                <Tooltip sticky>
                  <b>Reserva Forestal Central (Ley 2ª de 1959)</b>
                  <br />
                  Zona {r.properties.tipo_zonificacion}
                  {r.properties.explicacion ? ` — ${r.properties.explicacion}` : ''}
                  <br />
                  {r.properties.area_ha.toLocaleString('es-CO')} ha · {r.properties.soporte}
                </Tooltip>
              </Polygon>
            </Fragment>
          )
        })}

      {/* ÁREAS DE INTERÉS HÍDRICO: azul agua translúcido (verde era confundible
          con reservas y vocación). Acta 001/2025: reconocidas por Alcaldía y
          Acueducto de Popayán. */}
      {activeLayers.protegidas &&
        protectedZones.map((zone) => (
          <Fragment key={zone.id}>
            <Polygon
              positions={zone.area}
              renderer={planos.territorio}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: CAPA_DE['area-interes'].relleno, fillOpacity: 0.7 }}
            />
            <Polygon
              positions={zone.area}
              renderer={planos.territorio}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: `url(#${idTrama(CAPA_DE['area-interes'], prefijo, 'territorio')})`, fillOpacity: 1 }}
            />
            <Polygon
              positions={zone.area}
              renderer={planos.territorio}
              pathOptions={{ ...trazoDe(CAPA_DE['area-interes']), color: CAPA_DE['area-interes'].color, fill: false, className: 'capa-area-interes' }}
              eventHandlers={{ click: () => { window.location.href = `/territorio/${zone.id}` } }}
            >
              <Tooltip sticky>
                {zone.name}
                <span style={{ fontSize: '0.85em', color: CAPA_DE['area-interes'].oscuro }}> · clic para su ficha</span>
              </Tooltip>
            </Polygon>
          </Fragment>
        ))}

      {/* POLÍGONOS REALES + BANDERITAS: geometría oficial de la ANM
          (shapefile 9-nov-2026). El polígono ES el identificador visual;
          la banderita en su centroide abre la ficha. Los círculos
          provisionales se eliminaron. */}
      {datosReales &&
        datosReales.features.map((f) => {
          const p = f.properties
          const ring = aLeaflet(f.geometry.coordinates[0])
          const activo = p.activo
          const concession = concessions.find((c) => c.id === p.id)
          const status = concession?.status
          const capaVisible = status ? activeLayers[layerOf(status)] : true
          if (!capaVisible) return null
          const selected = p.id === selectedId
          const colorEstado = ESTADO_COLOR[(status ?? 'Solicitud vigente') as EstadoConcesion]
          const centroide = centroidePoligono(f.geometry)
          return (
            <Fragment key={`real-${p.id}`}>
              {/* halo: el polígono se lee sobre cualquier fondo */}
              <Polygon positions={ring} renderer={planos.poligono} interactive={false} pathOptions={{ color: '#FFFDF8', weight: (selected ? 4.5 : 3) + 4, opacity: 0.9, fill: false }} />
              <Polygon
                positions={ring}
                renderer={planos.poligono}
                eventHandlers={{ click: () => onSelect(p.id) }}
                pathOptions={{
                  color: selected ? CAPA_DE.poligono.color : colorEstado,
                  weight: selected ? 4.5 : activo ? 3 : 2,
                  fillColor: colorEstado,
                  fillOpacity: selected ? 0.35 : activo ? 0.22 : 0.12,
                  dashArray: activo || selected ? undefined : '4 4',
                  className: 'capa-poligono',
                }}
              >
              <Tooltip sticky>
                {/* el estado es el del catastro de la ficha: el campo del shapefile dice «en evaluación» para todos */}
                <b>{p.codigo}</b> — {concession?.status ?? p.titulo_estado}
                <br />
                {p.area_ha.toLocaleString('es-CO')} ha · {p.clasificacion}
                <br />
                {p.minerales_grupo || p.minerales}
                <br />
                <span style={{ fontSize: '0.85em' }}>Titular: {p.titular}</span>
                {p.fecha_radicacion && (
                  <>
                    <br />
                    <span style={{ fontSize: '0.85em' }}>Radicada: {p.fecha_radicacion}</span>
                  </>
                )}
              </Tooltip>
              </Polygon>
            </Fragment>
          )
        })}

      {/* El nombre de cada río aparece solo cuando el cursor pasa encima
          del cauce (tooltip sticky del polígono/fila inferior). */}
      {activeLayers.rios &&
        rivers.map((river) => {
          const n = expedientesPorRio(river.name.replace('Río ', ''))
          return (
            <Polyline
              key={`${river.id}-hover`}
              positions={river.path}
              renderer={planos.sensor}
              pathOptions={{
                color: 'transparent',
                weight: 18,
                opacity: 0,
                lineCap: 'round',
              }}
              interactive
            >
              <Tooltip sticky>
                <b>{river.name}</b>
                <br />
                {river.rol}
                {n > 0 && (
                  <>
                    <br />
                    <b>{n} expediente{n > 1 ? 's' : ''} minero{n > 1 ? 's' : ''} sobre su cuenca</b>
                  </>
                )}
              </Tooltip>
            </Polyline>
          )
        })}

      {/* ACUEDUCTOS Y CAPTACIONES: un círculo amplio, nunca un punto. Es la
          regla de seguridad del proyecto y así se dibujan en las fichas de
          territorio: la ubicación se generaliza. */}
      {activeLayers.acueductos &&
        aqueducts.map((aq) => (
          <Circle
            key={aq.id}
            center={aq.position}
            radius={RADIO_ACUEDUCTO_M}
            renderer={planos.agua}
            pathOptions={{
              ...trazoDe(CAPA_DE.acueducto),
              color: CAPA_DE.acueducto.oscuro,
              fillColor: CAPA_DE.acueducto.color,
              fillOpacity: 0.22,
              className: 'capa-acueducto',
            }}
            eventHandlers={aq.fichaId ? { click: () => { window.location.href = `/territorio/${aq.fichaId}` } } : undefined}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              {aq.name}
              {aq.families > 0 ? ` · ${aq.families} familias` : ''}
              <span style={{ fontSize: '0.85em', color: CAPA_DE.acueducto.oscuro }}> · clic para su ficha</span>
            </Tooltip>
          </Circle>
        ))}

      {/* BANDERITAS: una por polígono real, en su centroide. Clic abre la
          ficha del expediente. */}
      {datosReales &&
        datosReales.features.map((f) => {
          const p = f.properties
          const concession = concessions.find((c) => c.id === p.id)
          const status = concession?.status
          const capaVisible = status ? activeLayers[layerOf(status)] : true
          if (!capaVisible) return null
          const selected = p.id === selectedId
          const colorBandera = ESTADO_COLOR[(status ?? 'Solicitud vigente') as EstadoConcesion]
          const centroide = centroidePoligono(f.geometry)
          return (
            <Marker
              key={`bandera-${p.id}`}
              position={centroide}
              icon={banderaIcon(colorBandera, selected, formaDeEstado(status))}
              title={`${p.codigo} (${concession?.status ?? p.titulo_estado})`}
              zIndexOffset={selected ? 1000 : 500}
              eventHandlers={{ click: () => onSelect(p.id) }}
            >
              <Tooltip direction="top" offset={[0, -30]}>
                {p.codigo} · {concession?.status ?? p.titulo_estado}
              </Tooltip>
            </Marker>
          )
        })}

      {/* BANDERITA DE LA RESERVA: una sola, en la masa principal; clic abre ficha */}
      {reservasForestales &&
        activeLayers.reservas &&
        (() => {
          const mayor = [...reservasForestales].sort(
            (a, b) => b.properties.area_ha - a.properties.area_ha,
          )[0]
          if (!mayor) return null
          return (
            <Marker
              key="reserva-bandera"
              position={centroPoligono(mayor.geometry)}
              icon={banderaIcon(CAPA_DE.reserva.color, false)}
              title="Reserva Forestal Central — ficha"
              eventHandlers={{
                click: () => {
                  window.location.href = '/territorio/reserva-forestal-central'
                },
              }}
            >
              <Tooltip direction="top" offset={[0, -34]}>
                Reserva Forestal Central · clic para saber más
              </Tooltip>
            </Marker>
          )
        })()}

    </MapContainer>
  )
}
