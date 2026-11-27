'use client'

/**
 * CAPAS DEL POT EN /MAPA — la clasificación normativa del suelo de Popayán
 * (Plan de Ordenamiento Territorial, Acuerdo 006 de 2002).
 *
 * Cada clase del POT sale del registro único de capas (lib/capas.ts): su color
 * y su trama son los mismos de la leyenda. Van en el plano «suelo», debajo de
 * los ríos y de los polígonos de los expedientes (planos-de-capas.tsx), y solo
 * se pintan cuando el visitante enciende su interruptor.
 *
 * La vocación del IGAC orienta; el POT decide. Por eso cada zona de
 * protección lleva su aviso en el aviso emergente.
 */
import { Fragment } from 'react'
import { Polygon, Tooltip } from 'react-leaflet'
import { CAPA_DE, tieneTrama, type IdCapa } from '@/lib/capas'
import { aLL } from '@/components/mapa/mapa-base'
import { idTrama } from '@/components/mapa/tramas'
import type { Planos } from '@/components/mapa/planos-de-capas'
import type { PotGeoJSON, SitiosMinerosPot } from '@/lib/pot-data'

type Anillos = [number, number][][]

/** La capa del registro que pinta cada categoría del POT. */
const CAPA_DE_CATEGORIA: Record<string, IdCapa> = {
  proteccion: 'pot-proteccion',
  productivo: 'pot-productivo',
  mineros: 'pot-mineros',
  urbano: 'pot-urbano',
}

/** Lo que cuenta como protección en el cruce con las solicitudes (cruce_pot.py). */
export const CLASES_DE_PROTECCION_POT = [
  'Conservación Activa',
  'Recuperación',
  'Páramo y Sub-Páramo',
  'Protección de los Ríos',
  'Cuenca Río Las Piedras',
]

/** Cuánto se tapa lo de abajo: las zonas mineras y los sitios, más, por ser pequeños. */
const OPACIDAD: Record<string, number> = { proteccion: 0.7, productivo: 0.7, mineros: 0.9, urbano: 0.8 }

/** Cada parte de un polígono o multipolígono, con todos sus anillos, en formato Leaflet. */
function partes(geometry: { type: string; coordinates: unknown }): Anillos[] {
  const poligonos = geometry.type === 'Polygon' ? [geometry.coordinates as number[][][]] : (geometry.coordinates as number[][][][])
  return poligonos.map((p) => p.map((anillo) => aLL(anillo)))
}

type Props = { prefijo: string; planos: Pick<Planos, 'suelo'>; datos: PotGeoJSON }

export function CapasPot({ prefijo, planos, datos }: Props) {
  return (
    <>
      {datos.features.flatMap((f, i) => {
        const { clase, categoria, area_ha } = f.properties
        const id = CAPA_DE_CATEGORIA[categoria]
        const pie = (
          <span style={{ fontSize: '0.85em' }}>
            {Math.round(area_ha).toLocaleString('es-CO')} hectáreas · Plan de Ordenamiento de Popayán, Acuerdo 006 de 2002
          </span>
        )
        if (!id) {
          // la capa del SIG no les asigna uso: solo se marca el borde
          return partes(f.geometry).map((anillos, j) => (
            <Polygon
              key={`pot-otro-${i}-${j}`}
              positions={anillos}
              renderer={planos.suelo}
              pathOptions={{ color: '#3A444E', weight: 1, opacity: 0.8, fill: false }}
            >
              <Tooltip sticky>
                <b>POT — {clase}</b>
                <br />
                Sin clasificación de uso en la capa oficial del municipio.
                <br />
                {pie}
              </Tooltip>
            </Polygon>
          ))
        }
        const capa = CAPA_DE[id]
        const proteccion = CLASES_DE_PROTECCION_POT.includes(clase)
        const punteado = capa.estilo === 'punteado'
        return partes(f.geometry).map((anillos, j) => (
          <Fragment key={`pot-${i}-${j}`}>
            <Polygon
              positions={anillos}
              renderer={planos.suelo}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: capa.relleno ?? capa.color, fillOpacity: OPACIDAD[categoria] ?? 0.7 }}
            />
            {tieneTrama(capa) && (
              <Polygon
                positions={anillos}
                renderer={planos.suelo}
                interactive={false}
                pathOptions={{ stroke: false, fillColor: `url(#${idTrama(capa, prefijo, 'suelo')})`, fillOpacity: 1 }}
              />
            )}
            <Polygon
              positions={anillos}
              renderer={planos.suelo}
              pathOptions={{
                color: punteado ? capa.color : capa.oscuro,
                weight: punteado ? 1.8 : 1.2,
                dashArray: punteado ? '2 4' : undefined,
                opacity: 0.95,
                fill: false,
                className: `capa capa-${capa.id}`,
              }}
            >
              <Tooltip sticky>
                <b>POT (Acuerdo 006 de 2002) — {clase}</b>
                {proteccion && (
                  <>
                    <br />
                    Zona clasificada como de protección por el Plan de Ordenamiento Territorial de Popayán.
                  </>
                )}
                <br />
                {pie}
              </Tooltip>
            </Polygon>
          </Fragment>
        ))
      })}
    </>
  )
}

/** Los sitios de extracción que el POT ya declara: donde el municipio ya reconoció la minería. */
export function SitiosMinerosPot({ prefijo, planos, datos }: { prefijo: string; planos: Pick<Planos, 'suelo'>; datos: SitiosMinerosPot }) {
  const capa = CAPA_DE['pot-sitios']
  return (
    <>
      {datos.features.flatMap((f, i) =>
        partes(f.geometry).map((anillos, j) => (
          <Fragment key={`sitio-${i}-${j}`}>
            <Polygon positions={anillos} renderer={planos.suelo} interactive={false} pathOptions={{ stroke: false, fillColor: capa.relleno ?? capa.color, fillOpacity: 0.9 }} />
            {tieneTrama(capa) && (
              <Polygon positions={anillos} renderer={planos.suelo} interactive={false} pathOptions={{ stroke: false, fillColor: `url(#${idTrama(capa, prefijo, 'suelo')})`, fillOpacity: 1 }} />
            )}
            <Polygon positions={anillos} renderer={planos.suelo} pathOptions={{ color: capa.oscuro, weight: 1.6, opacity: 0.95, fill: false, className: 'capa capa-pot-sitios' }}>
              <Tooltip sticky>
                <b>Sitio de extracción declarado en el POT</b>
                <br />
                {f.properties.nombre} · {f.properties.material}
                <br />
                <span style={{ fontSize: '0.85em' }}>Plan de Ordenamiento de Popayán, Acuerdo 006 de 2002</span>
              </Tooltip>
            </Polygon>
          </Fragment>
        )),
      )}
    </>
  )
}
