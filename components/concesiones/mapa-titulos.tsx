'use client'

/**
 * MAPA DE LOS TÍTULOS VIGENTES — dónde ubica Corpocauca los títulos mineros
 * de Popayán. El catastro no publica sus polígonos; la respuesta de Corpocauca
 * al derecho de petición de la veeduría (SGA-20150-2026) sí dice la vereda
 * donde operan cuatro de ellos. Aquí se pintan esas veredas sobre las 23
 * veredas oficiales del municipio.
 */
import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { Polygon, Tooltip } from 'react-leaflet'
import { MapaBase, aLL } from '@/components/mapa/mapa-base'
import { SimboloCapa } from '@/components/mapa/simbolo-capa'
import { CAPA_DE, trazoDe } from '@/lib/capas'
import { crearPlanos, type Planos } from '@/components/mapa/planos-de-capas'
import { TITULOS_VIGENTES_AMBIENTAL, type TituloVigente } from '@/lib/territorio-fichas'

type VeredaFeature = {
  properties: { codigo: string; nombre: string }
  geometry: { type: string; coordinates: unknown }
}

// colores del registro único de capas: la vereda, y la vereda con título vigente
// (óxido: el mismo color del estado «Título vigente»)
const COLOR_VEREDA = CAPA_DE.vereda.color
const COLOR_TITULO = CAPA_DE['titulo-vereda'].color

/** Todos los anillos de un polígono o multipolígono, en formato Leaflet. */
function anillos(geometry: VeredaFeature['geometry']): [number, number][][] {
  const poligonos =
    geometry.type === 'Polygon'
      ? [geometry.coordinates as number[][][]]
      : (geometry.coordinates as number[][][][])
  return poligonos.flatMap((p) => p.map((anillo) => aLL(anillo)))
}

export default function MapaTitulos() {
  const [veredas, setVeredas] = useState<VeredaFeature[]>([])
  // las veredas van en su plano: debajo de los ríos, como en las fichas
  const planos = useMemo<Planos>(crearPlanos, [])

  useEffect(() => {
    fetch('/data/veredas-popayan.geojson?v=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setVeredas(d.features))
      .catch(() => {})
  }, [])

  // títulos que Corpocauca ubica en cada vereda
  const porVereda = useMemo(() => {
    const mapa: Record<string, TituloVigente[]> = {}
    for (const t of TITULOS_VIGENTES_AMBIENTAL) {
      for (const codigo of t.veredas_mapa ?? []) (mapa[codigo] ??= []).push(t)
    }
    return mapa
  }, [])

  // encuadre: las veredas; mientras cargan, el municipio
  const encuadre = useMemo(
    () =>
      veredas.length > 0
        ? L.latLngBounds(veredas.flatMap((f) => anillos(f.geometry)).flat())
        : L.latLngBounds([2.3, -76.78], [2.58, -76.38]),
    [veredas],
  )

  const veredasConTitulo = veredas.filter((f) => porVereda[f.properties.codigo]).map((f) => f.properties.nombre)
  const lista = (nombres: string[]) =>
    nombres.length <= 1 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <MapaBase encuadre={encuadre} className="h-[380px] w-full md:h-[480px]">
        {veredas.map((f) => {
          const titulos = porVereda[f.properties.codigo]
          return (
            <Polygon
              key={f.properties.codigo}
              positions={anillos(f.geometry)}
              renderer={planos.territorio}
              pathOptions={
                titulos
                  ? {
                      color: COLOR_TITULO,
                      weight: 2,
                      fillColor: CAPA_DE['titulo-vereda'].relleno,
                      fillOpacity: 0.9,
                      dashArray: '2 4',
                      className: 'capa capa-titulo-vereda',
                    }
                  // el trazo de puntos de su capa: el mismo de la leyenda y de las fichas
                  : { ...trazoDe(CAPA_DE.vereda), color: COLOR_VEREDA, fill: false, className: 'capa capa-vereda' }
              }
            >
              {titulos && (
                <Tooltip permanent direction="top" className="font-sans text-xs font-semibold">
                  <b>{f.properties.nombre}</b>
                </Tooltip>
              )}
              <Tooltip sticky>
                <b>{f.properties.nombre}</b>
                {titulos && (
                  <>
                    {' '}
                    — título{titulos.length > 1 ? 's' : ''} según Corpocauca:
                    <ul className="ml-4 list-disc">
                      {titulos.map((t) => (
                        <li key={t.codigo}>
                          <b>{t.codigo}</b> · {t.proyecto}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </Tooltip>
            </Polygon>
          )
        })}
      </MapaBase>
      <p className="border-t border-line bg-paper px-4 py-3 text-xs leading-relaxed text-ink-soft">
        <span className="mb-2 flex flex-wrap gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-2">
            <SimboloCapa capa="vereda" />
            Las {veredas.length} veredas rurales de Popayán
          </span>
          <span className="inline-flex items-center gap-2">
            <SimboloCapa capa="titulo-vereda" />
            Las {veredasConTitulo.length} veredas donde Corpocauca ubica títulos mineros vigentes
          </span>
        </span>
        <br />
        Con título vigente según Corpocauca: {lista(veredasConTitulo)}. Los polígonos de los títulos todavía
        no son públicos en el catastro minero: la vereda es su ubicación más precisa disponible. Cada vereda se
        identifica al pasar el cursor por ella.
      </p>
    </div>
  )
}
