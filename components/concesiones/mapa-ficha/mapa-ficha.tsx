'use client'

/**
 * EL MAPA DE CADA FICHA — el polígono del expediente y TODO lo que toca, con
 * cada capa en su color y completa (sin recortarla al polígono).
 *
 * Decisión del equipo (25-nov-2026): esta es la parte más importante del
 * proyecto —que se entienda cuál capa es cuál—. Por eso:
 *  · hay UN mapa y una LISTA DE CAPAS que es la leyenda: al pasar el cursor
 *    por una fila esa capa se enciende y las demás se atenúan; al tocarla
 *    queda fija y el mapa la encuadra entera, con el polígono dentro;
 *  · cada capa se puede quitar y volver a poner (botón del ojo);
 *  · se pueden ver por tema (Suelo · Agua · Protección · Territorio);
 *  · el mapa base se puede apagar para que solo queden las capas;
 *  · de entrada se ve todo junto, con Popayán como referencia.
 *
 * Lo que se pinta sale del cálculo de la veeduría (lib/sobre-que-esta y
 * lib/territorio-fichas): el mapa nunca contradice al texto de la ficha. Los
 * colores, las tramas y los trazos salen del registro único (lib/capas.ts).
 */
import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import L from 'leaflet'
import { MapaBase, aLL, anilloMayorCasco, circuloLL } from '@/components/mapa/mapa-base'
import { ProveedorDePlanos } from '@/components/mapa/planos-de-capas'
import {
  aLeafletReservas,
  cargarCascoUrbano,
  cargarReservasForestales,
  cargarRiosOsm,
  type TramoAgua,
} from '@/lib/capas-igac'
import { CAPA_DE, CAPA_DE_FAMILIA, TEMAS, type TemaCapa } from '@/lib/capas'
import { ESTADO_COLOR, type EstadoConcesion } from '@/lib/mapa-data'
import {
  RESERVA_CERCANA_M,
  familiaDeClase,
  nombreCauce,
  nombreClase,
  normalizaCauce,
  type SuperposicionExpediente,
} from '@/lib/sobre-que-esta'
import type { TerritorioExpediente } from '@/lib/territorio-fichas'
import { CapasDeLaFicha, type EstadoCapa, type PiezaDeSuelo, type SueloPreparado } from './capas'
import { Etiquetas, type Rotulo } from './etiquetas'
import {
  anillosDe,
  cajaCerca,
  cajaDe,
  puntosDe,
  puntosDentro,
  puntosFuera,
  puntoMasAlto,
  unirAnillos,
  verticesCerca,
  type Anillos,
  type CapaGeo,
  type CajaGeo,
  type Punto,
} from './geometria'
import { ListaDeCapas } from './lista-capas'
import { filasDeCapa, idDeFamilia, nombreCuenca, type FilaDeCapa } from './frases'

type MapaFichaProps = {
  codigo: string
  nombre: string
  hectareas: number
  estado: EstadoConcesion
  center: [number, number]
  analisis: SuperposicionExpediente | null
  territorio: TerritorioExpediente | null
}

type Vista = 'todo' | TemaCapa
type CapasDeTerritorio = { cuencas: CapaGeo[]; subzonas: CapaGeo[]; veredas: CapaGeo[] }

/** Radio (en metros) alrededor del polígono hasta donde se encuadra cada capa enorme. */
const RADIO_DE_ENCUADRE: Record<string, number> = { rios: 3000, suelo: 5000, reserva: 6000, limite: 6000, subzona: 12000 }
/** La reserva solo se dibuja en los anillos que quedan a esta distancia del polígono. */
const RESERVA_CERCA_GRADOS = 0.05

const FICHA_BOTON =
  'inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal sm:h-11 sm:px-4 sm:text-sm'
const FICHA_BOTON_ACTIVO = 'border-forest bg-forest text-surface'
const FICHA_BOTON_INACTIVO = 'border-line bg-surface text-forest hover:border-teal'

function amplia(b: L.LatLngBounds, caja: CajaGeo | null) {
  if (caja) b.extend([
    [caja.s, caja.w],
    [caja.n, caja.e],
  ])
}

export default function MapaFicha({ codigo, nombre, hectareas, estado, center, analisis, territorio }: MapaFichaProps) {
  const prefijo = useId().replace(/[^a-zA-Z0-9]/g, '')

  // ── estado de la interfaz ──
  const [vista, setVista] = useState<Vista>('todo')
  const [fija, setFija] = useState<string | null>(null)
  const [sobrevolada, setSobrevolada] = useState<string | null>(null)
  const [ocultas, setOcultas] = useState<Set<string>>(new Set())
  const [conMapaBase, setConMapaBase] = useState(true)

  // ── datos (llegan uno tras otro: el encuadre del mapa base está preparado para eso) ──
  const [poligono, setPoligono] = useState<number[][][] | null>(null)
  const [suelos, setSuelos] = useState<PiezaDeSuelo[]>([])
  const [rios, setRios] = useState<TramoAgua[]>([])
  const [capas, setCapas] = useState<CapasDeTerritorio | null>(null)
  const [reservasTodas, setReservasTodas] = useState<Anillos | null>(null)
  const [limite, setLimite] = useState<Anillos | null>(null)
  const [casco, setCasco] = useState<Anillos | null>(null)

  // ── las capas de esta ficha y sus datos ──
  const filas = useMemo<FilaDeCapa[]>(() => (analisis ? filasDeCapa(analisis, territorio) : []), [analisis, territorio])
  const porId = useMemo(() => new Map(filas.map((f) => [f.id, f])), [filas])
  const idsDeSuelo = useMemo(() => new Set(analisis?.vocacion_partes ?? []), [analisis])
  const indicesDeRios = useMemo(() => new Set(analisis?.tramos_dentro ?? []), [analisis])
  const hayReserva = !!analisis && (analisis.reserva.dentro.length > 0 || analisis.reserva.distancia_m <= RESERVA_CERCANA_M)
  const hayLimite = porId.has('limite')

  useEffect(() => {
    let vivo = true
    fetch('/data/concesiones-geo.json?v=3')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!vivo || !d) return
        const f = d.features.find((x: { properties: { id: string } }) => x.properties.id === codigo)
        if (f) setPoligono(f.geometry.coordinates)
      })
      .catch(() => {})
    cargarCascoUrbano().then((c) => {
      if (vivo && c && c[0]) setCasco([aLL(anilloMayorCasco(c[0]))])
    })
    return () => {
      vivo = false
    }
  }, [codigo])

  useEffect(() => {
    if (idsDeSuelo.size === 0) return
    let vivo = true
    fetch('/data/vocacion-zona-solicitudes.geojson?v=3')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!vivo || !d) return
        setSuelos(((d?.features ?? []) as PiezaDeSuelo[]).filter((x) => idsDeSuelo.has(String(x.properties.id))))
      })
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [idsDeSuelo])

  useEffect(() => {
    if (indicesDeRios.size === 0) return
    let vivo = true
    cargarRiosOsm().then((t) => vivo && t && setRios(t.filter((_, i) => indicesDeRios.has(i))))
    return () => {
      vivo = false
    }
  }, [indicesDeRios])

  // de cada capa de territorio solo los elementos que tocan este polígono
  useEffect(() => {
    if (!territorio) return
    let vivo = true
    const traer = async (url: string, clave: string, ids: Set<string>) => {
      const d = await fetch(url)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
      return ((d?.features ?? []) as CapaGeo[]).filter((f) => ids.has(String(f.properties[clave])))
    }
    Promise.all([
      traer('/data/cuencas-popayan.geojson?v=1', 'id', new Set(territorio.cuencas.map((c) => c.id))),
      traer('/data/subzonas-ideam-popayan.geojson?v=1', 'cod', new Set(territorio.subzonas.map((s) => String(s.id)))),
      traer('/data/veredas-popayan.geojson?v=1', 'codigo', new Set(territorio.veredas.map((v) => v.id))),
    ]).then(([cuencas, subzonas, veredas]) => vivo && setCapas({ cuencas, subzonas, veredas }))
    return () => {
      vivo = false
    }
  }, [territorio])

  useEffect(() => {
    if (!hayReserva) return
    let vivo = true
    cargarReservasForestales().then((r) => {
      if (vivo && r) setReservasTodas(r.flatMap((z) => aLeafletReservas(z.geometry)))
    })
    return () => {
      vivo = false
    }
  }, [hayReserva])

  useEffect(() => {
    if (!hayLimite) return
    let vivo = true
    fetch('/data/igac/limite-popayan.geo.json?v=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const geometria = d?.features?.[0]?.geometry
        if (vivo && geometria) setLimite(anillosDe(geometria))
      })
      // si el archivo no llega, el mapa sigue sin esa capa y la prueba lo avisa
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [hayLimite])

  // ── geometría lista para pintar ──
  const anillos = useMemo(() => (poligono ? poligono.map((a) => aLL(a)) : []), [poligono])
  const radioMetros = anillos.length > 0 ? 0 : Math.sqrt((hectareas * 10000) / Math.PI)
  const circulo = useMemo(() => circuloLL(center, radioMetros * 1.3), [center, radioMetros])
  const silueta = useMemo<Anillos>(() => (anillos.length > 0 ? anillos : [circulo]), [anillos, circulo])
  const cajaPoligono = useMemo(() => cajaDe(silueta), [silueta])
  const centro = useMemo<Punto>(
    () => (cajaPoligono ? [(cajaPoligono.s + cajaPoligono.n) / 2, (cajaPoligono.w + cajaPoligono.e) / 2] : center),
    [cajaPoligono, center],
  )
  // cada cauce es una lista de puntos: ya tiene la forma de «anillos» que pide el encuadre
  const anillosDeRios = useMemo<Anillos>(() => rios.map((t) => aLL(t.geometry.coordinates)), [rios])
  const suelosPreparados = useMemo<SueloPreparado[]>(() => suelos.map((pieza) => ({ pieza, anillos: anillosDe(pieza.geometry) })), [suelos])
  const anillosDeCuenca = useMemo(() => (capas?.cuencas ?? []).map((f) => anillosDe(f.geometry)), [capas])
  const anillosDeSubzona = useMemo(() => (capas?.subzonas ?? []).map((f) => anillosDe(f.geometry)), [capas])
  const anillosDeVereda = useMemo(() => (capas?.veredas ?? []).map((f) => anillosDe(f.geometry)), [capas])

  // de la reserva, solo los anillos cercanos al polígono: los lejanos no le dicen nada
  const reservas = useMemo(() => {
    if (!reservasTodas || !cajaPoligono) return []
    const s = cajaPoligono.s - RESERVA_CERCA_GRADOS
    const w = cajaPoligono.w - RESERVA_CERCA_GRADOS
    const n = cajaPoligono.n + RESERVA_CERCA_GRADOS
    const e = cajaPoligono.e + RESERVA_CERCA_GRADOS
    return reservasTodas.filter((anillo) => {
      const c = cajaDe([anillo])
      return !!c && c.e >= w && c.w <= e && c.n >= s && c.s <= n
    })
  }, [reservasTodas, cajaPoligono])

  // ── qué se ve y cuál está encendida ──
  const visibles = useMemo(
    () => new Set(filas.filter((f) => !ocultas.has(f.id) && (vista === 'todo' || vista === f.tema)).map((f) => f.id)),
    [filas, ocultas, vista],
  )
  const encendida = fija && visibles.has(fija) ? fija : sobrevolada && visibles.has(sobrevolada) ? sobrevolada : null
  // solo las capas que se ven; las demás no aparecen aquí y el mapa las pinta transparentes
  const estados = useMemo(() => {
    const out: Record<string, EstadoCapa> = {}
    for (const id of visibles) out[id] = encendida ? (id === encendida ? 'activa' : 'atenuada') : 'normal'
    return out
  }, [visibles, encendida])

  // si la capa fija deja de verse (cambio de tema, ojo), se suelta
  useEffect(() => {
    if (fija && !visibles.has(fija)) setFija(null)
  }, [fija, visibles])

  const alternar = (id: string) =>
    setOcultas((prev) => {
      const siguiente = new Set(prev)
      if (siguiente.has(id)) siguiente.delete(id)
      else siguiente.add(id)
      return siguiente
    })

  const filasEnVista = filas.filter((f) => vista === 'todo' || vista === f.tema)
  const temasConCapas = TEMAS.filter((t) => filas.some((f) => f.tema === t.id))
  const filaEncendida = encendida ? porId.get(encendida) : undefined

  // ── encuadres ──
  const encuadreTodo = useMemo(() => {
    const delPoligono = L.latLngBounds(puntosDe(silueta) as unknown as L.LatLngExpression[])
    const b = L.latLngBounds(puntosDe(silueta) as unknown as L.LatLngExpression[])
    if (casco) b.extend(L.latLngBounds(puntosDe(casco) as unknown as L.LatLngExpression[]))
    // si el polígono queda arriba, se deja sitio para su bandera y su rótulo
    const alto = b.getNorth() - b.getSouth()
    if (delPoligono.getNorth() > b.getSouth() + alto / 2) {
      b.extend([delPoligono.getNorth() + alto * 0.3, (delPoligono.getWest() + delPoligono.getEast()) / 2])
    }
    return b
  }, [silueta, casco])

  // al fijar una capa, el mapa la encuadra entera (o hasta cierto radio, si es enorme), con el polígono dentro
  const encuadreFija = useMemo(() => {
    if (!fija) return null
    const b = L.latLngBounds(puntosDe(silueta) as unknown as L.LatLngExpression[])
    // una capa enorme (una subzona, la reserva) se encuadra solo hasta cierto radio
    const cerca = (anillosDeCapa: Anillos, radio: number) => amplia(b, cajaCerca(anillosDeCapa, centro, radio))
    // una vereda o una cuenca se encuadra entera, con el polígono dentro
    const entero = (figuras: Anillos[]) => amplia(b, cajaDe(unirAnillos(figuras)))
    if (fija.startsWith('voc-')) {
      cerca(
        unirAnillos(suelosPreparados.filter((s) => idDeFamilia(familiaDeClase(s.pieza.properties.clase)) === fija).map((s) => s.anillos)),
        RADIO_DE_ENCUADRE.suelo,
      )
    } else
      switch (fija) {
        case 'rios':
          cerca(anillosDeRios, RADIO_DE_ENCUADRE.rios)
          break
        case 'cuenca':
          entero(anillosDeCuenca)
          break
        case 'subzona':
          cerca(unirAnillos(anillosDeSubzona), RADIO_DE_ENCUADRE.subzona)
          break
        case 'vereda':
          entero(anillosDeVereda)
          break
        case 'reserva':
          cerca(reservas, RADIO_DE_ENCUADRE.reserva)
          break
        case 'limite':
          if (limite) cerca(limite, RADIO_DE_ENCUADRE.limite)
          break
        case 'ciudad':
          if (casco) b.extend(L.latLngBounds(puntosDe(casco) as unknown as L.LatLngExpression[]))
          break
      }
    return b
  }, [fija, silueta, centro, suelosPreparados, anillosDeRios, anillosDeCuenca, anillosDeSubzona, anillosDeVereda, reservas, limite, casco])

  // ── rótulos: siempre el del polígono; los de las demás capas, solo cuando no hay una encendida o es la suya ──
  const puntosDeSuelo = useMemo(() => suelosPreparados.map((s) => puntosDentro(s.anillos, 7)), [suelosPreparados])
  const sitiosDeArea = useMemo(() => {
    if (!capas) return null
    const fuera = (lista: CapaGeo[]) => lista.map((f) => puntosFuera(f, silueta))
    return { cuencas: fuera(capas.cuencas), subzonas: fuera(capas.subzonas), veredas: fuera(capas.veredas) }
  }, [capas, silueta])
  const puntosDeCiudad = useMemo(() => (casco ? puntosDentro(casco) : []), [casco])
  const tramosDe = useCallback(
    (nombre: string) => {
      const clave = normalizaCauce(nombre)
      return rios.filter((t) => normalizaCauce(t.properties.nombre) === clave).map((t) => aLL(t.geometry.coordinates))
    },
    [rios],
  )

  const rotulos = useMemo<Rotulo[]>(() => {
    const lista: Rotulo[] = []
    const color = ESTADO_COLOR[estado]
    const claro = color === ESTADO_COLOR['Solicitud vigente'] || color === ESTADO_COLOR['En espera']
    const puntoAlto = puntoMasAlto(silueta)
    if (puntoAlto) lista.push({ id: 'poligono', tipo: 'poligono', texto: nombre, color, fondo: color, textoClaro: claro, ancla: puntoAlto })
    const cercanos = (anillos: Anillos, radio: number) =>
      verticesCerca(anillos, centro, radio).sort((a, b) => Math.hypot(a[0] - centro[0], a[1] - centro[1]) - Math.hypot(b[0] - centro[0], b[1] - centro[1]))
    const suelosRotulados = new Set<string>()
    for (const f of filas) {
      if (!estados[f.id]) continue
      if (encendida && f.id !== encendida) continue
      if (f.familia) {
        const capa = CAPA_DE[CAPA_DE_FAMILIA[f.familia]]
        suelosPreparados.forEach((s, i) => {
          if (familiaDeClase(s.pieza.properties.clase) !== f.familia) return
          // un mismo suelo suele venir en varias piezas: se rotula una sola vez
          if (suelosRotulados.has(s.pieza.properties.clase)) return
          suelosRotulados.add(s.pieza.properties.clase)
          lista.push({
            id: `suelo-${s.pieza.properties.id}`,
            texto: nombreClase(s.pieza.properties.clase),
            color: capa.oscuro,
            tipo: 'punto',
            puntos: puntosDeSuelo[i],
            figura: s.anillos,
            sobrePoligono: true,
          })
        })
        continue
      }
      switch (f.id) {
        case 'rios':
          for (const c of analisis?.cruza ?? []) {
            lista.push({
              id: `rio-${c.nombre}`,
              texto: nombreCauce(c.nombre),
              color: f.capa.color,
              tipo: 'rio',
              ancla: [c.etiqueta[1], c.etiqueta[0]],
              tramos: tramosDe(c.nombre),
              sobrePoligono: true,
            })
          }
          break
        case 'cuenca':
          capas?.cuencas.forEach((c, i) => {
            if (!c.properties.rio) return
            lista.push({ id: `cuenca-${i}`, texto: nombreCuenca(String(c.properties.rio)), color: f.capa.color, tipo: 'area', puntos: sitiosDeArea?.cuencas[i] ?? [], distancia: 110 })
          })
          break
        case 'subzona':
          capas?.subzonas.forEach((s, i) => {
            // solo se rotula la subzona (o la vereda) con una parte que valga la pena nombrar
            const parte = territorio?.subzonas.find((x) => String(x.id) === String(s.properties.cod))?.pct ?? 0
            if (parte < 0.5) return
            lista.push({ id: `subzona-${i}`, texto: `Subzona ${String(s.properties.nombre)}`, color: f.capa.color, borde: 'trazos', tipo: 'area', puntos: sitiosDeArea?.subzonas[i] ?? [], distancia: 110 })
          })
          break
        case 'vereda':
          capas?.veredas.forEach((v, i) => {
            const parte = territorio?.veredas.find((x) => x.id === String(v.properties.codigo))?.pct ?? 0
            if (parte < 0.5) return
            lista.push({ id: `vereda-${i}`, texto: `Vereda ${String(v.properties.nombre)}`, color: f.capa.oscuro, borde: 'puntos', tipo: 'area', puntos: sitiosDeArea?.veredas[i] ?? [], distancia: 110 })
          })
          break
        case 'limite':
          if (limite) lista.push({ id: 'limite', texto: 'Límite municipal', color: f.capa.color, borde: 'raya-punto-punto', tipo: 'punto', puntos: cercanos(limite, RADIO_DE_ENCUADRE.limite) })
          break
        case 'reserva':
          if (reservas.length > 0) lista.push({ id: 'reserva', texto: 'Reserva Forestal Central', color: f.capa.color, borde: 'trazos', tipo: 'punto', puntos: cercanos(reservas, RADIO_DE_ENCUADRE.reserva) })
          break
        case 'ciudad':
          lista.push({ id: 'ciudad', texto: 'Popayán', color: f.capa.oscuro, tipo: 'punto', puntos: puntosDeCiudad })
          break
      }
    }
    return lista
  }, [filas, estados, encendida, silueta, nombre, estado, suelosPreparados, puntosDeSuelo, capas, sitiosDeArea, centro, limite, reservas, puntosDeCiudad, analisis, territorio, tramosDe])

  const alternarMapaBase = () => setConMapaBase((v) => !v)

  return (
    <div>
      {/* cómo ver el mapa */}
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Ver en el mapa" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={vista === 'todo'} onClick={() => { setVista('todo'); setFija(null) }} className={`${FICHA_BOTON} ${vista === 'todo' ? FICHA_BOTON_ACTIVO : FICHA_BOTON_INACTIVO}`}>
            Todo
          </button>
          {temasConCapas.map((t) => (
            <button key={t.id} type="button" aria-pressed={vista === t.id} onClick={() => setVista(t.id)} className={`${FICHA_BOTON} ${vista === t.id ? FICHA_BOTON_ACTIVO : FICHA_BOTON_INACTIVO}`}>
              {t.nombre}
            </button>
          ))}
        </div>
        <button type="button" aria-pressed={conMapaBase} onClick={alternarMapaBase} className={`${FICHA_BOTON} ml-auto ${conMapaBase ? FICHA_BOTON_ACTIVO : FICHA_BOTON_INACTIVO}`}>
          Mapa base
        </button>
      </div>

      {/* el mapa: en celular queda fijo arriba mientras se recorre la lista */}
      <div className="mapa-ficha sticky top-2 z-20 -mx-2 mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_6px_18px_rgba(31,58,42,0.18)] md:static md:mx-0 md:shadow-none">
        <MapaBase
          encuadre={encuadreFija ?? encuadreTodo}
          hidro="ninguna"
          casco={false}
          base={conMapaBase ? 'mapa' : 'plano'}
          zoomMaximo={17}
          zoomFino
          className="h-[320px] w-full sm:h-[400px] md:h-[520px]"
        >
          {/* los planos fijan el orden de pintado (suelo abajo, polígono arriba) */}
          <ProveedorDePlanos>
            <CapasDeLaFicha
              silueta={silueta}
              colorEstado={ESTADO_COLOR[estado]}
              nombre={nombre}
              hectareas={hectareas}
              estado={estado}
              prefijo={prefijo}
              estados={estados}
              clases={analisis?.vocacion ?? []}
              suelos={suelosPreparados}
              rios={rios}
              cuencas={capas?.cuencas ?? []}
              subzonas={capas?.subzonas ?? []}
              veredas={capas?.veredas ?? []}
              reservas={reservas}
              limite={limite}
              casco={casco}
              etiquetas={<Etiquetas rotulos={rotulos} anillos={silueta} ciudad={casco} />}
            />
          </ProveedorDePlanos>
        </MapaBase>
      </div>

      {/* lo que dice la capa encendida */}
      <p aria-live="polite" className="mt-3 flex min-h-10 items-start gap-2.5 text-sm leading-relaxed text-forest">
        {filaEncendida ? (
          <>
            <span aria-hidden="true" className="mt-1.5 size-3 shrink-0 rounded-sm" style={{ background: filaEncendida.capa.color }} />
            <span>
              <strong style={{ color: filaEncendida.capa.oscuro }}>{filaEncendida.titulo}</strong> — {filaEncendida.frase}
            </span>
          </>
        ) : (
          <span className="text-ink-soft">
            {vista === 'todo' ? 'Todo lo que toca este polígono, cada capa con su color. Al pasar el cursor o tocar una capa en la lista se ve sola.' : `Solo las capas de ${temasConCapas.find((t) => t.id === vista)?.nombre.toLowerCase()}. Al pasar el cursor o tocar una capa se enciende.`}
          </span>
        )}
      </p>

      {/* la lista de capas: la leyenda que manda sobre el mapa */}
      <ListaDeCapas
        filas={filasEnVista}
        ocultas={ocultas}
        fija={fija}
        sobrevolada={sobrevolada}
        onFijar={setFija}
        onSobrevolar={setSobrevolada}
        onAlternar={alternar}
      />

      {/* de dónde sale cada capa */}
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Polígono: Agencia Nacional de Minería, corte del 9 de noviembre de 2026. Suelo: IGAC, Zonificación de Tierras del
        Cauca (2009); es un estudio a escala departamental y no reemplaza al Plan de Ordenamiento Territorial (POT).
        Cauces: OpenStreetMap. Cuenca:
        delimitación de la veeduría a partir de un modelo de elevación (no es la oficial de Corpocauca). Subzona
        hidrográfica: IDEAM. Veredas, Reserva Forestal, límite municipal y casco urbano: capas oficiales.
      </p>
    </div>
  )
}
