'use client'

/**
 * EL MAPA DE LA VOCACIÓN — página propia para la zonificación IGAC 2009.
 * Aquí cada grupo de vocación se selecciona y se explica por separado,
 * SIN saturar el mapa del agua (metodología de pequeños múltiples).
 * El dato insignia es fijo: 0 hectáreas de vocación minera en el Cauca.
 */
import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Polygon, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { BrujulaNorte } from '@/components/mapa/brujula'

type GrupoVocacion = {
  id: string
  nombre: string
  color: string
  clases: string[]
  queEs: string
  contexto: string
  recomienda: string
}

const GRUPOS: GrupoVocacion[] = [
  {
    id: 'agua',
    nombre: 'Agua y humedales',
    color: '#366f77',
    clases: ['CRH'],
    queEs:
      'Zonas de nacimiento y regulación de agua: páramos, subpáramos, humedales y ríos que el IGAC marca con vocación de conservación hídrica.',
    contexto:
      'Aquí nace el agua que baja a los acueductos. Son las áreas más sensibles del municipio: lo que se degrade arriba, se pierde abajo para todos.',
    recomienda:
      'Mantener la vegetación natural y prohibir usos que remuevan suelo o desvíen cauces.',
  },
  {
    id: 'proteccion',
    nombre: 'Bosques y parques',
    color: '#225130',
    clases: ['FPR', 'FPP', 'PNN'],
    queEs:
      'Bosques protectores y productores y áreas de parque: suelos cuya función es sostener el bosque y la vida que depende de él.',
    contexto:
      'El 61% del Cauca tiene vocación de protección. En Popayán, gran parte del oriente —donde nacen los ríos que abastecen la ciudad— entra en este grupo.',
    recomienda:
      'Solo actividades de conservación, restauración y uso forestal; sin agricultura limpia ni ganadería que requiere tala.',
  },
  {
    id: 'recuperacion',
    nombre: 'Recuperación',
    color: '#4c8a5c',
    clases: ['CRE'],
    queEs:
      'Suelos ya degradados que el IGAC manda a RECUPERAR: la prioridad legal es devolverles su cobertura y su función ecológica.',
    contexto:
      'Un suelo en recuperación no es tierra libre para intervenir: es tierra con una orden implícita de sanarse primero.',
    recomienda:
      'Restauración con especies nativas y obras de estabilización antes de cualquier uso productivo.',
  },
  {
    id: 'colectivos',
    nombre: 'Resguardos indígenas',
    color: '#df5e1d',
    clases: ['RI'],
    queEs:
      'Territorios colectivos de comunidades indígenas: la vocación oficial respeta su identidad cultural y su derecho al territorio.',
    contexto:
      'En el oriente de Popayán viven resguardos como Poblazón y Polindara. Cualquier proyecto sobre estos suelos pasa por la consulta previa.',
    recomienda:
      'Usos definidos por cada comunidad según sus planes de vida y la ley de resguardos.',
  },
  {
    id: 'agropecuaria',
    nombre: 'Cultivos y ganadería',
    color: '#9dc044',
    clases: ['SPA', 'ASP', 'AGS', 'CTI', 'CTS', 'CPS', 'PEX'],
    queEs:
      'Suelos aptos para la producción del campo: cultivos transitorios y permanentes, sistemas agroforestales, silvopastoriles y parcelas campesinas.',
    contexto:
      'La vocación agropecuaria NO incluye minería: el IGAC no asignó ni una hectárea del Cauca a vocación minera. La agricultura y la ganadería sí tienen su lugar — con prácticas que conserven el suelo.',
    recomienda:
      'Agricultura y ganadería con prácticas de conservación: curvas de nivel, coberturas, agroforestería y control de quemas.',
  },
]

type ZonFeature = {
  properties: { clase: string; uso_princi: string; recomendac?: string; caracteris?: string }
  geometry: { type: 'MultiPolygon'; coordinates: number[][][][] }
}

type TramoLite = {
  properties: { nombre: string; nivel: string }
  geometry: { type: 'LineString'; coordinates: number[][] }
}

function AjustarAMunicipio() {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(
      L.latLngBounds([2.31, -76.77], [2.57, -76.39]),
      { padding: [24, 24] },
    )
  }, [map])
  return null
}

function aLL(coords: number[][]): [number, number][] {
  return coords.map(([lon, lat]) => [lat, lon] as [number, number])
}

/** Área aproximada en ha (grados² → ha con corrección de latitud). */
function areaHa(rings: number[][][]): number {
  // shoelace sobre el anillo externo, en metros locales
  let s = 0
  const cos = Math.cos((2.45 * Math.PI) / 180)
  const p = rings[0]
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    s += (p[j][0] * cos * (p[i][1])) - (p[i][0] * cos * (p[j][1]))
  }
  return Math.abs(s) / 2 * 111320 * 111320 / 10000
}

export function VocacionApp() {
  const [zon, setZon] = useState<ZonFeature[] | null>(null)
  const [rios, setRios] = useState<TramoLite[] | null>(null)
  const [activos, setActivos] = useState<string[]>(GRUPOS.map((g) => g.id))

  // los datos se cargan ANTES de pintar el mapa: nunca aparece a medias
  const [cargando, setCargando] = useState(true)
  useEffect(() => {
    Promise.all([
      fetch('/data/zonificacion-popayan.geojson?v=1')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d) setZon(d.features) })
        .catch(() => {}),
      fetch('/data/osm/red-hidrica-osm.geo.json?v=1')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d) setRios(d.features.filter((t: TramoLite) => t.properties.nivel === 'cauca' || t.properties.nivel === 'rio')) })
        .catch(() => {}),
    ]).finally(() => setCargando(false))
  }, [])

  const featuresPorGrupo = useMemo(() => {
    const mapa: Record<string, ZonFeature[]> = {}
    for (const g of GRUPOS) mapa[g.id] = []
    for (const f of zon ?? []) {
      const g = GRUPOS.find((x) => x.clases.includes(f.properties.clase))
      if (g) mapa[g.id].push(f)
    }
    return mapa
  }, [zon])

  const areasPorGrupo = useMemo(() => {
    const mapa: Record<string, number> = {}
    for (const g of GRUPOS) {
      mapa[g.id] = (featuresPorGrupo[g.id] ?? []).reduce(
        (acc, f) => acc + f.geometry.coordinates.reduce((a, parte) => a + areaHa(parte), 0),
        0,
      )
    }
    return mapa
  }, [featuresPorGrupo])

  function toggle(id: string) {
    setActivos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Selector de capas — arriba, antes del mapa */}
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Capas de la vocación">
        {GRUPOS.map((g) => {
          const activo = activos.includes(g.id)
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => toggle(g.id)}
              aria-pressed={activo}
              className={`inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-semibold transition-colors ${
                activo
                  ? 'border-forest bg-forest text-surface'
                  : 'border-line bg-surface text-forest hover:border-teal'
              }`}
            >
              <span
                className="size-3.5 rounded-full border border-surface/60"
                style={{ background: g.color }}
                aria-hidden="true"
              />
              {g.nombre}
              <span aria-hidden="true">{activo ? ' ✓' : ' +'}</span>
            </button>
          )
        })}
      </div>

      {/* El mapa — protagonista, parte superior. Los datos cargan primero:
          el mapa aparece COMPLETO (capas y ríos) desde el primer fotograma. */}
      {cargando ? (
        <p className="grid h-[420px] place-items-center rounded-2xl border border-line bg-surface text-sm font-medium text-ink-soft md:h-[560px]">
          Cargando la vocación del suelo…
        </p>
      ) : (
      <div className="overflow-hidden rounded-2xl border border-line">
        <MapContainer center={[2.45, -76.56]} zoom={11} scrollWheelZoom className="z-0 h-[420px] w-full bg-mist md:h-[560px]">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            className="map-tiles-soft"
          />
          <AjustarAMunicipio />
          <BrujulaNorte />

          {(rios ?? []).map((t, i) => (
            <Polyline
              key={`rio-${i}`}
              positions={aLL(t.geometry.coordinates)}
              pathOptions={{
                color: t.properties.nivel === 'cauca' ? '#2f7fb8' : '#4f9fd4',
                weight: t.properties.nivel === 'cauca' ? 4 : 1.5,
                opacity: 0.7,
              }}
            >
              {t.properties.nombre && <Tooltip sticky>{t.properties.nombre}</Tooltip>}
            </Polyline>
          ))}

          {GRUPOS.filter((g) => activos.includes(g.id)).flatMap((g) =>
            (featuresPorGrupo[g.id] ?? []).flatMap((f, fi) =>
              f.geometry.coordinates.map((parte, pi) => (
                <Polygon
                  key={`zon-${g.id}-${fi}-${pi}`}
                  positions={parte.map((anillo) => aLL(anillo))}
                  pathOptions={{ color: g.color, weight: 1.5, fillColor: g.color, fillOpacity: 0.3 }}
                >
                  <Tooltip sticky>
                    <b>{f.properties.uso_princi}</b> — {g.nombre}
                  </Tooltip>
                </Polygon>
              )),
            ),
          )}
        </MapContainer>
        <p className="border-t border-line bg-paper px-4 py-2.5 text-xs text-ink-soft">
          Toca una capa arriba para pintarla o quitarla; pasa el cursor por las zonas para ver su clase.
          Azul: red hídrica. Fuente: IGAC, Zonificación de Tierras 2009 (recorte municipal).
        </p>
      </div>
      )}

      {/* La información — abajo, por capa */}
      <div className="grid gap-5 md:grid-cols-2">
        {GRUPOS.map((g) => {
          const activo = activos.includes(g.id)
          return (
            <article
              key={g.id}
              className={`flex flex-col rounded-2xl border p-6 transition-colors ${
                activo ? 'border-teal bg-surface shadow-md' : 'border-line bg-paper'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(g.id)}
                aria-pressed={activo}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <span className="flex items-center gap-3">
                  <span
                    className="size-5 shrink-0 rounded-sm"
                    style={{ background: g.color }}
                    aria-hidden="true"
                  />
                  <span className="text-lg font-semibold text-forest">{g.nombre}</span>
                </span>
                <span className="text-sm font-semibold text-teal">{activo ? 'en el mapa ✓' : 'pintar'}</span>
              </button>
              <div className="mt-3 space-y-2 text-sm leading-relaxed text-forest">
                <p><strong>Qué es:</strong> {g.queEs}</p>
                <p><strong>Contexto:</strong> {g.contexto}</p>
                <p className="rounded-lg bg-mist px-3 py-2 text-teal">
                  <strong>El IGAC recomienda:</strong> {g.recomienda}
                </p>
                {areasPorGrupo[g.id] > 0 && (
                  <p className="text-xs text-ink-soft">
                    ≈ {Math.round(areasPorGrupo[g.id]).toLocaleString('es-CO')} ha en el municipio
                    de Popayán (estimado sobre el recorte municipal).
                  </p>
                )}
              </div>
            </article>
          )
        })}
      </div>

      <p className="rounded-xl bg-peach/40 px-4 py-3 text-sm font-medium text-forest">
        Y la categoría que NO existe: <strong>0 hectáreas de vocación minera</strong> en todo el
        Cauca. Ningún suelo payanense tiene vocación para minería según la zonificación oficial
        del IGAC.
      </p>
    </div>
  )
}
