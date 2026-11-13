'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import {
  MAP_CENTER,
  MAP_ZOOM,
  aqueducts,
  concessions,
  expedientesPorRio,
  ESTADO_COLOR,
  layerColors,
  protectedZones,
  rivers,
  type EstadoConcesion,
  type LatLng,
  type LayerId,
} from '@/lib/mapa-data'
import { aLeaflet, cargarPoligonos, centroidePoligono, type GeoJSONConcesiones } from '@/lib/poligonos-reales'
import { fichasTerritorio } from '@/lib/territorio-data'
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
  cargarDrenajesIgac,
  cargarLimiteMunicipal,
  cargarReservasForestales,
  type DrenajeIgac as DrenajeIgacProps,
  type LimiteMunicipal as LimiteMunicipalProps,
  type ReservaForestal as ReservaForestalProps,
} from '@/lib/capas-igac'

type LeafletMapProps = {
  activeLayers: Record<LayerId, boolean>
  selectedId: string | null
  focus: { center: LatLng; zoom: number; key: number } | null
  onSelect: (id: string) => void
}

function pinIcon(color: string, { selected = false, small = false } = {}) {
  const size = small ? 16 : selected ? 34 : 26
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #fffdf8;box-shadow:0 0 0 ${selected ? 3 : 1}px ${selected ? '#225130' : 'rgba(34,81,48,.35)'},0 2px 6px rgba(31,58,42,.3);transition:all .15s"></span>`,
  })
}

/** Etiqueta permanente de un río: nombre + expedientes mineros sobre su cuenca. */
function rioEtiqueta(nombre: string, expedientes: number) {
  const ancho = Math.max(nombre.length, 16) * 7.2 + (expedientes ? 52 : 8)
  return L.divIcon({
    className: '',
    iconSize: [ancho, 22],
    iconAnchor: [ancho / 2, 11],
    html: `<span class="rio-etiqueta">${nombre}${expedientes ? ` <b>${expedientes}</b> <span aria-hidden="true">⛏</span>` : ''}</span>`,
  })
}

/** Punto medio de un cauce para ubicar su etiqueta. */
function puntoMedio(path: LatLng[]): LatLng {
  return path[Math.floor(path.length / 2)]
}

/** Banderita al centroide de cada polígono real: asta verde bosque con
 *  banderín del color del estado de la solicitud. */
function centroPoligono(geom: { type: string; coordinates: number[][][] | number[][][][] }): [number, number] {
  const pols = geom.type === 'Polygon' ? [geom.coordinates as number[][][]] : (geom.coordinates as number[][][][])
  let sLat = 0
  let sLon = 0
  let n = 0
  const mayor = pols.reduce((mejor, pol) =>
    pol[0].length > mejor[0].length ? pol : mejor,
  )
  for (const [lon, lat] of mayor[0]) {
    sLat += lat
    sLon += lon
    n += 1
  }
  return [sLat / n, sLon / n]
}

type EstadoForma = 'titulo' | 'viabilizada' | 'tramite' | 'espera'

/** Forma del banderín según el estado del trámite. */
function formaDeEstado(status?: string): EstadoForma {
  if (status === 'Título vigente') return 'titulo'
  if (status === 'Viabilizada') return 'viabilizada'
  if (status === 'En espera') return 'espera'
  return 'tramite'
}

/** Banderita al centroide de cada polígono real: asta verde bosque con
 *  banderín del COLOR y FORMA del estado — cada categoría minera se
 *  distingue por tono Y por silueta (útil también para daltonismo). */
function banderaIcon(color: string, seleccionado: boolean, forma: EstadoForma = 'viabilizada') {
  const h = seleccionado ? 52 : 42
  // Siluetas: título = estandarte recto · viabilizada = triángulo ·
  // trámite = golondrina (muesca) · espera = círculo (nada definido aún).
  const trazos: Record<EstadoForma, string> = {
    titulo: '<path d="M7 3 H24 V14 H7 Z"',
    viabilizada: '<path d="M7 3 L24 8.5 L7 14 Z"',
    tramite: '<path d="M7 3 L24 8.5 L7 14 L16.5 8.5 Z"',
    espera: '<circle cx="14.5" cy="8.5" r="6"',
  }
  const cuerpo = `${trazos[forma]} fill="${color}" stroke="#FFFDF8" stroke-width="2"/>`
  return L.divIcon({
    className: '',
    iconSize: [h * 0.7, h],
    iconAnchor: [3, h - 2], // ancla en la base del asta
    html: `<svg width="${Math.round(h * 0.7)}" height="${h}" viewBox="0 0 26 38" style="filter:drop-shadow(0 2px 4px rgba(31,58,42,.4))"><line x1="4" y1="2" x2="4" y2="36" stroke="#225130" stroke-width="3" stroke-linecap="round"/>${cuerpo}</svg>`,
  })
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
  const [datosReales, setDatosReales] = useState<GeoJSONConcesiones | null>(null)
  const [limiteMunicipal, setLimiteMunicipal] = useState<LimiteMunicipalProps | null>(null)
  const [reservasForestales, setReservasForestales] = useState<ReservaForestalProps[] | null>(null)
  const [cascoUrbano, setCascoUrbano] = useState<SectorUrbanoProps[] | null>(null)
  const [riosOsm, setRiosOsm] = useState<TramoAguaProps[] | null>(null)
  const [zonificacion, setZonificacion] = useState<ZonificacionGeoJSON | null>(null)
  const [zonificacionPty, setZonificacionPty] = useState<ZonificacionGeoJSON | null>(null)
  const [zoomActual, setZoomActual] = useState(MAP_ZOOM)

  // Carga diferida: el GeoJSON de 2,7 MB solo se descarga al activar la capa
  useEffect(() => {
    if (activeLayers.zonificacion && !zonificacion) {
      cargarZonificacion().then(setZonificacion)
    }
  }, [activeLayers.zonificacion, zonificacion])

  useEffect(() => {
    cargarPoligonos().then(setDatosReales)
    cargarLimiteMunicipal().then(setLimiteMunicipal)
    cargarReservasForestales().then(setReservasForestales)
    cargarCascoUrbano().then(setCascoUrbano)
    cargarRiosOsm().then(setRiosOsm)
    cargarZonificacionPopayan().then(setZonificacionPty)
  }, [])

  const icons = useMemo(
    () => ({
      otorgado: pinIcon(layerColors.otorgados),
      otorgadoSel: pinIcon(layerColors.otorgados, { selected: true }),
      viabilizada: pinIcon(layerColors.viabilizadas),
      viabilizadaSel: pinIcon(layerColors.viabilizadas, { selected: true }),
      tramite: pinIcon(layerColors.tramite),
      tramiteSel: pinIcon(layerColors.tramite, { selected: true }),
      agua: pinIcon(layerColors.acueductos, { small: true }),
      protegida: pinIcon(layerColors.protegidas, { small: true }),
    }),
    [],
  )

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
              pathOptions={{
                color: '#366f77',
                weight: 3.5,
                fillColor: '#366f77',
                fillOpacity: 0.11,
              }}
            >
              <Tooltip sticky>
                <b>Casco urbano de Popayán</b>
                <br />
                {s.properties.area_km2.toLocaleString('es-CO')} km² de ciudad
                <br />
                <span style={{ fontSize: '0.85em' }}>
                  Fuente: IGAC — sectores censales urbanos disueltos. La
                  división oficial en 9 comunas se integrará cuando
                  Planeación la publique.
                </span>
              </Tooltip>
            </Polygon>
          ))
        })}

      {limiteMunicipal && (
        <Polygon
          key="igac-limite"
          positions={aLeafletIgac(limiteMunicipal.geometry.coordinates[0])}
          pathOptions={{
            color: '#225130',
            weight: 3,
            dashArray: '10 6',
            fill: false,
          }}
        >
          <Tooltip sticky>
            <b>Limite municipal de {limiteMunicipal.properties.nombre}</b>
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
          const estilo =
            nivel === 'cauca'
              ? { color: '#2f7fb8', weight: 6, opacity: 0.95 }
              : nivel === 'rio'
                ? { color: '#4f9fd4', weight: 3, opacity: 0.85 }
                : nivel === 'quebrada'
                  ? { color: '#6ab3e0', weight: 1.6, opacity: 0.75 }
                  : { color: '#8cc3e8', weight: 0.9, opacity: 0.5 }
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
              pathOptions={estilo}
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
          return f.geometry.coordinates.map((parte, j) => (
            <Polygon
              key={`zonp-${i}-${j}`}
              positions={parte.map((r) => aLeafletZonificacion(simplificarAnillo(r, 120)))}
              pathOptions={{
                color: fam.color,
                weight: 1,
                fillColor: fam.color,
                fillOpacity: 0.11,
              }}
            >
              <Tooltip sticky>
                <b>{p.uso_princi}</b>
                <br />
                <span style={{ fontSize: '0.85em', color: '#366f77' }}>{fam.titulo}</span>
                <br />
                <span style={{ fontSize: '0.8em' }}>
                  Vocación según IGAC, Zonificación 2009 · activa «Cauca completo» para el departamento
                </span>
              </Tooltip>
            </Polygon>
          ))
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
          return f.geometry.coordinates.map((parte, j) => (
            <Polygon
              key={`zon-${i}-${j}`}
              positions={parte.map((r) => aLeafletZonificacion(simplificarAnillo(r, 160)))}
              pathOptions={{
                color: fam.color,
                weight: 1.5,
                fillColor: fam.color,
                fillOpacity: fam.fillOpacity,
              }}
            >
              <Tooltip sticky>
                <b>{p.uso_princi}</b>
                <br />
                <span style={{ fontSize: '0.85em', color: '#366f77' }}>{fam.titulo}</span>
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
          ))
        })}
      {/* RESERVAS FORESTALES LEY 2ª (IGAC): UNA masa verde continua —
          136 fragmentos disueltos en 3 por tipo de zonificación (A/B/Previa
          Decisión), sin costuras internas. Resolución 1922 de 2013. */}
      {reservasForestales &&
        activeLayers.reservas &&
        reservasForestales.map((r, i) => (
          <Polygon
            key={`igac-reserva-${i}`}
            positions={aLeafletReservas(r.geometry)}
            pathOptions={{
              color: '#6f9a1f',
              weight: 0.75,
              fillColor: '#9dc044',
              fillOpacity: 0.18,
            }}
          >
            <Tooltip sticky>
              <b>Reserva Forestal Central (Ley 2ª de 1959)</b>
              <br />
              Zona {r.properties.tipo_zonificacion}
              {r.properties.explicacion ? ` — ${r.properties.explicacion}` : ''}
              <br />
              {r.properties.area_ha.toLocaleString('es-CO')} ha ·{' '}
              {r.properties.soporte}
            </Tooltip>
          </Polygon>
        ))}

      {/* ÁREAS DE INTERÉS HÍDRICO: azul agua translúcido (verde era confundible
          con reservas y vocación). Acta 001/2025: reconocidas por Alcaldía y
          Acueducto de Popayán. */}
      {activeLayers.protegidas &&
        protectedZones.map((zone) => (
          <Polygon
            key={zone.id}
            positions={zone.area}
            pathOptions={{ color: '#366f77', weight: 1.5, fillColor: '#7fb9e6', fillOpacity: 0.15, dashArray: '6 4' }}
            eventHandlers={{ click: () => { window.location.href = `/territorio/${zone.id}` } }}
          >
            <Tooltip sticky>
              {zone.name}
              <span style={{ fontSize: '0.85em', color: '#366f77' }}> · clic para su ficha</span>
            </Tooltip>
          </Polygon>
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
            <Polygon
              key={`real-${p.id}`}
              positions={ring}
              eventHandlers={{ click: () => onSelect(p.id) }}
              pathOptions={{
                color: selected ? '#225130' : colorEstado,
                weight: selected ? 3.5 : activo ? 2.5 : 1.5,
                fillColor: colorEstado,
                fillOpacity: activo ? 0.3 : 0.16,
                dashArray: activo ? undefined : '4 4',
              }}
            >
              <Tooltip sticky>
                <b>{p.codigo}</b> — {p.titulo_estado}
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

      {activeLayers.protegidas &&
        protectedZones.map((zone) => (
          <Marker key={`${zone.id}-pin`} position={zone.center} icon={icons.protegida} keyboard={false}>
            <Tooltip direction="top" offset={[0, -8]}>
              {zone.name}
            </Tooltip>
          </Marker>
        ))}

      {activeLayers.acueductos &&
        aqueducts.map((aq) => (
          <Marker
            key={aq.id}
            position={aq.position}
            icon={icons.agua}
            keyboard={false}
            eventHandlers={
              aq.fichaId
                ? { click: () => { window.location.href = `/territorio/${aq.fichaId}` } }
                : undefined
            }
          >
            <Tooltip direction="top" offset={[0, -8]}>
              {aq.name}
              {aq.families > 0 ? ` · ${aq.families} familias` : ''}
              <span style={{ fontSize: '0.85em', color: '#366f77' }}> · clic para su ficha</span>
            </Tooltip>
          </Marker>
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
              icon={banderaIcon('#6f9a1f', false)}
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
