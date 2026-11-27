'use client'

/**
 * LAS CAPAS DEL MAPA DE FICHA — todo lo que se pinta toca el polígono y se ve
 * ENTERO: ninguna capa se recorta al polígono (decisión del equipo,
 * 25-nov-2026). Así se ve de verdad qué hay debajo y hasta dónde llega.
 *
 * Cada capa sale del registro único (lib/capas.ts): su color, su trama y su
 * estilo de línea. Cuatro estados según la lista de capas:
 *  · normal: como en la lámina;
 *  · activa: la capa encendida —trazo más grueso, color pleno, su relleno—;
 *  · atenuada: el resto, casi transparente, para que se vea solo la encendida;
 *  · oculta: no se ve (otro tema, o quitada con el ojo).
 *
 * EL ORDEN DE PINTADO lo garantizan los PLANOS (components/mapa/planos-de-capas.tsx),
 * de abajo hacia arriba: suelo → territorio (Popayán, cuenca, subzona, veredas,
 * límite, reserva) → agua → polígono. Hace falta porque Leaflet pinta en el orden
 * en que cada trazo se AÑADE, no en el que está escrito: el polígono llega
 * primero (su archivo es pequeño) y sin planos quedaba debajo del suelo.
 * Dentro de un plano, TODOS los trozos se pintan siempre y el estado solo cambia
 * colores y transparencias: si se desmontaran, al volver se añadirían encima de
 * los de su mismo plano.
 * El polígono del expediente va siempre encima, con un velo ligero del color de
 * su estado, para distinguirlo de cualquier línea sin tapar lo que tiene debajo.
 */
import { Fragment, type ReactNode } from 'react'
import type L from 'leaflet'
import { Marker, Polygon, Polyline, Tooltip } from 'react-leaflet'
import { CAPA_DE, CAPA_DE_FAMILIA, tieneTrama, trazoDe, type Capa } from '@/lib/capas'
import { familiaDeClase, nombreCauce, nombreClase, type ClaseVocacion } from '@/lib/sobre-que-esta'
import type { TramoAgua } from '@/lib/capas-igac'
import { banderaIcon, formaDeEstado } from '@/lib/bandera'
import { Tramas, idTrama } from '@/components/mapa/tramas'
import { aLL } from '@/components/mapa/mapa-base'
import { usePlano, type Planos } from '@/components/mapa/planos-de-capas'
import { anillosDe, puntoMasAlto, type Anillos, type CapaGeo } from './geometria'
import { idDeFamilia, nombreCuenca } from './frases'

/** Una pieza ENTERA de la capa de vocación de la zona. */
export type PiezaDeSuelo = CapaGeo & { properties: { id: string; clase: string } }

/** Pieza de suelo con sus anillos ya en formato Leaflet. */
export type SueloPreparado = { pieza: PiezaDeSuelo; anillos: Anillos }

const HALO = '#FFFDF8'

/** El grosor dice la jerarquía del cauce: el Cauca, luego los ríos, las quebradas… */
const PESO_POR_NIVEL: Record<string, number> = { cauca: 5.5, rio: 3.6, quebrada: 2.4, menor: 1.6 }

type CapasProps = {
  /** Anillos del polígono (o el círculo provisional si no hay geometría). */
  silueta: Anillos
  colorEstado: string
  nombre: string
  hectareas: number
  estado: string
  /** Distingue los patrones de trama de este mapa de los de otro en la misma página. */
  prefijo: string
  /** Estado de cada capa, por el id de su fila. Las que no aparecen quedan ocultas. */
  estados: Record<string, EstadoCapa>
  clases: ClaseVocacion[]
  suelos: SueloPreparado[]
  rios: TramoAgua[]
  cuencas: CapaGeo[]
  subzonas: CapaGeo[]
  veredas: CapaGeo[]
  /** Anillos de la reserva cercanos al polígono. */
  reservas: Anillos
  limite: Anillos | null
  casco: Anillos | null
  etiquetas: ReactNode
}

/**
 * Un trozo de capa. «oculta» = no se ve (el tema no es el suyo, o la quitaron
 * con el ojo): se pinta transparente en lugar de desmontarlo, porque Leaflet
 * dibuja encima lo que se monta de último —si una capa se apagara y se
 * encendiera de nuevo, quedaría por encima de las otras y las taparía—.
 */
export type EstadoCapa = 'normal' | 'activa' | 'atenuada' | 'oculta'

const OCULTA: EstadoCapa = 'oculta'

/** ¿Se ve este trozo? */
const visible = (estado: EstadoCapa) => estado !== OCULTA
/** Opacidad de una línea según su estado. */
const opacidadDe = (estado: EstadoCapa) => (estado === OCULTA ? 0 : estado === 'atenuada' ? 0.12 : 1)

/** Relleno claro y opaco de un área, con su borde oscuro. */
function estiloDeArea(capa: Capa, estado: EstadoCapa) {
  return {
    color: capa.oscuro,
    weight: estado === 'activa' ? 2.6 : 1.3,
    opacity: estado === OCULTA ? 0 : estado === 'atenuada' ? 0.15 : 0.95,
    fillColor: capa.relleno ?? capa.color,
    // las áreas de referencia (el casco urbano) casi no rellenan: dicen dónde están sin tapar
    fillOpacity: (estado === OCULTA ? 0 : estado === 'atenuada' ? 0.08 : 1) * (capa.opacidadRelleno ?? 1),
  }
}

/** Una capa que en el mapa es una línea (aunque su fuente sea un polígono). */
function LineaDeCapa({ anillos, capa, estado, renderer, children }: { anillos: Anillos; capa: Capa; estado: EstadoCapa; renderer: L.Renderer; children?: ReactNode }) {
  return (
    <Polygon
      positions={anillos}
      renderer={renderer}
      pathOptions={{
        ...trazoDe(capa, estado === 'activa' ? 1.4 : 0),
        color: capa.color,
        opacity: opacidadDe(estado),
        fill: false,
        className: `capa capa-${capa.id}${visible(estado) ? '' : ' capa-oculta'}`,
      }}
    >
      {children}
    </Polygon>
  )
}

export function CapasDeLaFicha(p: CapasProps) {
  const de = (id: string): EstadoCapa => p.estados[id] ?? OCULTA
  const asta = puntoMasAlto(p.silueta)
  // un dibujante por plano: es lo que fija que el polígono quede siempre encima
  const planos: Pick<Planos, 'suelo' | 'territorio' | 'agua' | 'poligono'> = {
    suelo: usePlano('suelo'),
    territorio: usePlano('territorio'),
    agua: usePlano('agua'),
    poligono: usePlano('poligono'),
  }
  const estadoCiudad = de('ciudad')
  const estadoCuenca = de('cuenca')
  const estadoSubzona = de('subzona')
  const estadoVereda = de('vereda')
  const estadoLimite = de('limite')
  const estadoReserva = de('reserva')
  const estadoRios = de('rios')
  const oculto = (estado: EstadoCapa) => (visible(estado) ? '' : ' capa-oculta')

  return (
    <>
      <Tramas prefijo={p.prefijo} plano="suelo" renderer={planos.suelo} />
      <Tramas prefijo={p.prefijo} plano="territorio" renderer={planos.territorio} />

      {/* SUELO: las piezas enteras de cada familia de vocación que tocan el polígono */}
      {p.suelos.map(({ pieza, anillos }) => {
        const familia = familiaDeClase(pieza.properties.clase)
        const estado = de(idDeFamilia(familia))
        const capa = CAPA_DE[CAPA_DE_FAMILIA[familia]]
        const pct = p.clases.find((c) => c.clase === pieza.properties.clase)?.pct ?? 0
        return (
          <Fragment key={`suelo-${pieza.properties.id}`}>
            <Polygon positions={anillos} renderer={planos.suelo} pathOptions={{ ...estiloDeArea(capa, estado), className: `capa capa-${capa.id}${oculto(estado)}` }}>
              <Tooltip direction="top" offset={[0, -6]}>
                <b>{nombreClase(pieza.properties.clase)}</b> — {pct} % del polígono (IGAC, 2009)
              </Tooltip>
            </Polygon>
            {tieneTrama(capa) && (
              <Polygon
                positions={anillos}
                renderer={planos.suelo}
                interactive={false}
                pathOptions={{
                  stroke: false,
                  fillColor: `url(#${idTrama(capa, p.prefijo, 'suelo')})`,
                  fillOpacity: estado === OCULTA ? 0 : estado === 'atenuada' ? 0.08 : 1,
                }}
              />
            )}
            {/* con la capa encendida, un velo del tono pleno para que destaque */}
            <Polygon
              positions={anillos}
              renderer={planos.suelo}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: capa.color, fillOpacity: estado === 'activa' ? 0.18 : 0 }}
            />
          </Fragment>
        )
      })}

      {/* POPAYÁN: el casco urbano, como referencia de distancia */}
      {p.casco && (
        <Polygon
          positions={p.casco}
          renderer={planos.territorio}
          interactive={false}
          pathOptions={{
            ...estiloDeArea(CAPA_DE.ciudad, estadoCiudad),
            weight: 2.2,
            className: `capa capa-ciudad capa-con-halo${oculto(estadoCiudad)}`,
          }}
        />
      )}

      {/* CUENCA A LA QUE DRENA: el área que recibe el agua del polígono */}
      {p.cuencas.map((f, i) => {
        const capa = CAPA_DE.cuenca
        const anillos = anillosDe(f.geometry)
        const nombre = f.properties.rio ? nombreCuenca(String(f.properties.rio)) : 'Cuenca sin nombre'
        return (
          <Fragment key={`cuenca-${i}`}>
            {/* el relleno va DEBAJO de la línea y de los ríos: por eso se pinta siempre y solo se aclara */}
            <Polygon
              positions={anillos}
              renderer={planos.territorio}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: capa.relleno, fillOpacity: estadoCuenca === 'activa' ? 0.85 : 0 }}
            />
            <LineaDeCapa anillos={anillos} capa={capa} estado={estadoCuenca} renderer={planos.territorio}>
              <Tooltip direction="top" offset={[0, -6]}>
                <b>{nombre}</b> — cuenca de {f.properties.truncada ? 'más de' : 'unos'} {String(f.properties.area_km2)} km²
                (delimitación de la veeduría)
              </Tooltip>
            </LineaDeCapa>
          </Fragment>
        )
      })}

      {/* SUBZONA HIDROGRÁFICA OFICIAL (IDEAM) */}
      {p.subzonas.map((f, i) => (
        <LineaDeCapa key={`subzona-${i}`} anillos={anillosDe(f.geometry)} capa={CAPA_DE.subzona} estado={estadoSubzona} renderer={planos.territorio}>
          <Tooltip direction="top" offset={[0, -6]}>
            <b>{String(f.properties.nombre)}</b> — subzona hidrográfica (IDEAM)
          </Tooltip>
        </LineaDeCapa>
      ))}

      {/* VEREDAS donde queda el polígono */}
      {p.veredas.map((f, i) => (
        <LineaDeCapa key={`vereda-${i}`} anillos={anillosDe(f.geometry)} capa={CAPA_DE.vereda} estado={estadoVereda} renderer={planos.territorio} />
      ))}

      {/* LÍMITE MUNICIPAL (solo si el polígono lo cruza o queda cerca) */}
      {p.limite && (
        <LineaDeCapa anillos={p.limite} capa={CAPA_DE.limite} estado={estadoLimite} renderer={planos.territorio}>
          <Tooltip direction="top" offset={[0, -6]}>
            Límite municipal de <b>Popayán</b>
          </Tooltip>
        </LineaDeCapa>
      )}

      {/* RESERVA FORESTAL CENTRAL: solo si queda a 3 km o menos; encendida, muestra sus rayas */}
      {p.reservas.map((anillo, i) => {
        const capa = CAPA_DE.reserva
        return (
          <Fragment key={`reserva-${i}`}>
            <Polygon
              positions={anillo}
              renderer={planos.territorio}
              interactive={false}
              pathOptions={{ stroke: false, fillColor: capa.relleno, fillOpacity: estadoReserva === 'activa' ? 0.9 : 0 }}
            />
            <Polygon
              positions={anillo}
              renderer={planos.territorio}
              interactive={false}
              pathOptions={{
                stroke: false,
                fillColor: `url(#${idTrama(capa, p.prefijo, 'territorio')})`,
                fillOpacity: estadoReserva === 'activa' ? 1 : 0,
              }}
            />
            <Polygon
              positions={anillo}
              renderer={planos.territorio}
              pathOptions={{
                ...trazoDe(capa, estadoReserva === 'activa' ? 1.2 : 0),
                color: capa.color,
                opacity: opacidadDe(estadoReserva),
                fill: false,
                className: `capa capa-reserva${oculto(estadoReserva)}`,
              }}
            >
              <Tooltip direction="top" offset={[0, -6]}>
                <b>Reserva Forestal Central</b> (Ley 2ª de 1959)
              </Tooltip>
            </Polygon>
          </Fragment>
        )
      })}

      {/* FUENTES HÍDRICAS: solo los cauces que entran al polígono, con su curso completo */}
      {p.rios.map((t, i) => {
        const capa = CAPA_DE.rios
        const peso = PESO_POR_NIVEL[t.properties.nivel] ?? 1.6
        const puntos = aLL(t.geometry.coordinates)
        return (
          <Fragment key={`cauce-${i}`}>
            {/* el halo va DEBAJO del cauce: se aclara, nunca se desmonta */}
            <Polyline
              positions={puntos}
              renderer={planos.agua}
              interactive={false}
              pathOptions={{ color: HALO, weight: peso + 3, opacity: estadoRios !== OCULTA && estadoRios !== 'atenuada' ? 0.7 : 0 }}
            />
            <Polyline
              positions={puntos}
              renderer={planos.agua}
              pathOptions={{
                color: capa.color,
                weight: peso + (estadoRios === 'activa' ? 1.4 : 0),
                opacity: estadoRios === OCULTA ? 0 : estadoRios === 'atenuada' ? 0.12 : 0.95,
                className: `capa capa-rios${oculto(estadoRios)}`,
              }}
            >
              <Tooltip sticky>{t.properties.nombre ? nombreCauce(t.properties.nombre) : 'Quebrada sin nombre'}</Tooltip>
            </Polyline>
          </Fragment>
        )
      })}

      {/* EL POLÍGONO DEL EXPEDIENTE: siempre encima. Lleva un velo ligero del
          color de su estado: así se distingue de cualquier línea (el límite
          municipal, por ejemplo) sin tapar lo que tiene debajo. */}
      <Polygon positions={p.silueta} renderer={planos.poligono} interactive={false} pathOptions={{ color: HALO, weight: 10, opacity: 0.95, fill: false }} />
      <Polygon
        positions={p.silueta}
        renderer={planos.poligono}
        pathOptions={{
          color: CAPA_DE.poligono.color,
          weight: 3.6,
          fillColor: p.colorEstado,
          fillOpacity: 0.2,
          className: 'capa capa-poligono',
        }}
      >
        <Tooltip sticky>
          <b>{p.nombre}</b> — {p.hectareas.toLocaleString('es-CO')} ha · {p.estado}
        </Tooltip>
      </Polygon>

      {/* la bandera se para en el borde superior del polígono: no tapa lo que tiene debajo */}
      {asta && (
        <Marker position={asta} icon={banderaIcon(p.colorEstado, false, formaDeEstado(p.estado))} zIndexOffset={800}>
          <Tooltip direction="top" offset={[0, -34]}>
            <b>{p.nombre}</b> — {p.estado}
          </Tooltip>
        </Marker>
      )}

      {p.etiquetas}
    </>
  )
}
