'use client'

import { SITIO_DOMINIO } from '@/lib/sitio'
import { BadgesDeCruce } from '@/components/concesiones/cruces'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Navigation,
  ArrowRight,
  Bus,
  Car,
  Check,
  Copy,
  Crosshair,
  Download,
  MapPin,
  PenLine,
} from 'lucide-react'
import type { LatLng } from '@/lib/mapa-data'
import { cargarPoligonos, type GeoJSONConcesiones } from '@/lib/poligonos-reales'
import { cuencaDel, ha, FUENTE, NOTA_METODOLOGICA, PUNTOS_CONOCIDOS, calcularCercania, km, textoCompartir, type ResultadoCerca } from '@/lib/cerca'

const CercaMap = dynamic(() => import('@/components/cerca/cerca-map'), {
  ssr: false,
  loading: () => <div className="grid h-80 place-items-center bg-mist text-sm text-ink-soft">Cargando mapa…</div>,
})

type Modo = 'inicio' | 'gps' | 'texto'
type EstadoGps = 'pidiendo' | 'ok' | 'error'

/**
 * Tarjeta compartible en PNG (1080×1350, formato historia de WhatsApp),
 * generada 100% en el navegador con canvas. Nada sale del dispositivo.
 */
async function generarPng(r: ResultadoCerca, nombreUbicacion: string) {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // paleta oficial
  const PAPEL = '#F8F3EA'
  const TEAL = '#366F77'
  const FOREST = '#225130'
  const EMBER = '#DF5E1D'
  const INK = '#4A5A50'

  ctx.fillStyle = PAPEL
  ctx.fillRect(0, 0, W, H)

  // banda superior teal con imagotipo (mismo origen, sin red externa)
  ctx.fillStyle = TEAL
  ctx.fillRect(0, 0, W, 210)
  try {
    const resp = await fetch('/identidad/imagotipo-blanco.png')
    const bitmap = await createImageBitmap(await resp.blob())
    ctx.drawImage(bitmap, 48, 32, 146, 146)
  } catch {
    /* sin logo sigue la tarjeta */
  }
  ctx.fillStyle = '#FFFDF8'
  ctx.font = 'bold 44px sans-serif'
  ctx.fillText('Guardianes y Guardianas del Río', 220, 92)
  ctx.font = '28px sans-serif'
  ctx.fillStyle = 'rgba(255,253,248,0.85)'
  ctx.fillText('Veeduría ciudadana · Popayán', 220, 138)
  ctx.font = '24px sans-serif'
  ctx.fillText('A CUÁNTO ESTÁ LA MINERÍA', 220, 182)

  // distancia protagonista
  ctx.fillStyle = FOREST
  ctx.font = 'bold 190px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(r.dentro ? 'DENTRO' : `${km(r.distanciaKm)} km`, W / 2, 520)
  ctx.font = 'bold 52px sans-serif'
  ctx.fillStyle = INK
  ctx.fillText(r.dentro ? 'del área de la solicitud' : 'a la solicitud minera más cercana', W / 2, 600)
  if (!r.dentro) {
    ctx.font = 'bold 40px sans-serif'
    ctx.fillStyle = TEAL
    ctx.fillText(`hacia el ${r.cardinal} ↑`, W / 2, 652)
  }

  // tarjeta del expediente
  ctx.fillStyle = '#FFFDF8'
  roundRect(ctx, 90, 670, W - 180, 330, 28)
  ctx.fill()
  ctx.strokeStyle = '#E6DCCB'
  ctx.lineWidth = 2
  roundRect(ctx, 90, 670, W - 180, 330, 28)
  ctx.stroke()
  ctx.textAlign = 'left'
  ctx.fillStyle = EMBER
  ctx.font = 'bold 26px sans-serif'
  ctx.fillText(r.estado.toUpperCase(), 130, 726)
  ctx.fillStyle = FOREST
  ctx.font = 'bold 58px sans-serif'
  ctx.fillText(r.nombre, 130, 800)
  ctx.font = '34px sans-serif'
  ctx.fillStyle = INK
  ctx.fillText(`${cuencaDel(r.cuenca)} · ${ha(r.hectareas)} ha`, 130, 858)
  ctx.font = '34px sans-serif'
  ctx.fillText(`🚗 ~${r.minCarro} min en carro   🚌 ~${r.minBus} min en bus`, 130, 930)

  // mensaje central
  ctx.textAlign = 'center'
  ctx.fillStyle = TEAL
  ctx.font = 'bold 46px sans-serif'
  ctx.fillText('El agua de esta zona', W / 2, 1095)
  ctx.fillText('nace en esta cuenca.', W / 2, 1155)

  // CTA + fuentes
  ctx.fillStyle = FOREST
  ctx.font = 'bold 36px sans-serif'
  ctx.fillText(`La distancia de cada casa 👇 ${SITIO_DOMINIO}/cerca`, W / 2, 1235)
  ctx.font = '22px sans-serif'
  ctx.fillStyle = INK
  ctx.fillText('Polígonos de la ANM · Mapa © OpenStreetMap', W / 2, 1295)
  if (nombreUbicacion) {
    ctx.fillText(`Ubicación: ${nombreUbicacion}`, W / 2, 1328)
  }

  return canvas.toDataURL('image/png')
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function pedirGps(
  alOk: (pos: LatLng) => void,
  alError: () => void,
) {
  if (!('geolocation' in navigator)) return alError()
  navigator.geolocation.getCurrentPosition(
    (p) => alOk([p.coords.latitude, p.coords.longitude]),
    alError,
    { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
  )
}

export function CercaApp() {
  const [modo, setModo] = useState<Modo>('inicio')
  const [estadoGps, setEstadoGps] = useState<EstadoGps>('pidiendo')
  const [usuario, setUsuario] = useState<LatLng | null>(null)
  const [nombreUbicacion, setNombreUbicacion] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [generandoPng, setGenerandoPng] = useState(false)
  const [poligonosReales, setPoligonosReales] = useState<GeoJSONConcesiones | null>(null)

  // Polígonos REALES del shapefile ANM (una descarga por visita, solo al servidor propio)
  useEffect(() => {
    cargarPoligonos().then(setPoligonosReales)
  }, [])

  const resultados = useMemo(
    () => (usuario ? calcularCercania(usuario, poligonosReales) : []),
    [usuario, poligonosReales],
  )
  const masCercana = resultados[0]

  function usarTexto(nombre: string) {
    const p = PUNTOS_CONOCIDOS.find((x) => x.nombre === nombre)
    if (!p) return
    setUsuario(p.center)
    setNombreUbicacion(p.nombre)
    setModo('texto')
  }

  async function copiar() {
    if (!masCercana) return
    await navigator.clipboard.writeText(textoCompartir(masCercana))
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  async function descargarPng() {
    if (!masCercana || generandoPng) return
    setGenerandoPng(true)
    try {
      const dataUrl = await generarPng(masCercana, nombreUbicacion)
      const a = document.createElement('a')
      if (dataUrl) a.href = dataUrl
      a.download = `a-cuanto-esta-la-mineria-${masCercana.id}.png`
      a.click()
    } finally {
      setGenerandoPng(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[900px] px-6 md:px-10">
      {/* ── Entrada ── */}
      {!usuario && (
        <div className="rounded-2xl border border-line bg-surface p-8">
          <h2 className="text-2xl">Empezar por la ubicación</h2>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setModo('gps')
                setEstadoGps('pidiendo')
                pedirGps(
                  (pos) => {
                    setUsuario(pos)
                    setNombreUbicacion('posición actual por GPS')
                  },
                  () => setEstadoGps('error'),
                )
              }}
              className="inline-flex h-14 flex-1 items-center justify-center gap-3 rounded-full bg-ember px-6 text-lg font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
            >
              <Crosshair className="size-6" aria-hidden="true" />
              Usar la ubicación actual
            </button>
            <label className="inline-flex h-14 flex-1 items-center gap-3 rounded-full border-2 border-teal px-6 font-semibold text-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal">
              <PenLine className="size-5" aria-hidden="true" />
              <span className="sr-only">Elegir un punto conocido: </span>
              <select
                onChange={(e) => e.target.value && usarTexto(e.target.value)}
                defaultValue=""
                className="w-full bg-transparent text-base font-semibold text-teal outline-none"
              >
                <option value="" disabled>
                  Elegir un punto conocido…
                </option>
                {(['Urbano', 'Vereda / corregimiento'] as const).map((g) => (
                  <optgroup key={g} label={g}>
                    {PUNTOS_CONOCIDOS.filter((p) => p.grupo === g).map((p) => (
                      <option key={p.nombre} value={p.nombre}>
                        {p.nombre}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
          {modo === 'gps' && estadoGps === 'pidiendo' && (
            <p className="mt-4 text-sm text-ink-soft">Pidiendo permiso de ubicación… (funciona mejor en el celular)</p>
          )}
          {modo === 'gps' && estadoGps === 'error' && (
            <p className="mt-4 rounded-xl bg-peach/30 px-4 py-3 text-sm font-medium text-forest">
              El GPS no se pudo usar (permiso denegado o no disponible). La alternativa es elegir un punto conocido.
            </p>
          )}
          <p className="mt-4 text-sm text-ink-soft">
            En el celular, el aviso pide el permiso («Permitir»). La lista permite elegir el barrio
            o la vereda sin usar el GPS.
          </p>
        </div>
      )}

      {/* ── Resultado ── */}
      {usuario && masCercana && (
        <div className="flex flex-col gap-8">
          <article className="rounded-2xl border-2 border-ember/50 bg-surface p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
              Desde la ubicación elegida{nombreUbicacion ? ` · ${nombreUbicacion}` : ''}:
            </p>
            <h2 className="mt-3 font-display text-4xl text-forest md:text-5xl">
              {masCercana.dentro ? (
                <>La ubicación está DENTRO de la solicitud {masCercana.nombre}</>
              ) : (
                <>A {km(masCercana.distanciaKm)} km: solicitud {masCercana.nombre}</>
              )}
            </h2>
            <p className="mt-2 text-lg text-ink-soft">{cuencaDel(masCercana.cuenca)} · {ha(masCercana.hectareas)} ha</p>
            {/* qué hay debajo de esa solicitud, según los cruces de la veeduría */}
            <div className="mt-4">
              <BadgesDeCruce codigo={masCercana.id} />
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-lg text-forest">
              <li className="inline-flex items-center gap-2">
                <Car className="size-5 text-teal" aria-hidden="true" /> ~{masCercana.minCarro} min en carro
              </li>
              <li className="inline-flex items-center gap-2">
                <Bus className="size-5 text-teal" aria-hidden="true" /> ~{masCercana.minBus} min en bus
              </li>
            </ul>
            <p className="mt-5 font-display text-2xl text-teal">
              El agua de esta zona nace en esta cuenca.
            </p>
            {masCercana.traslape && (
              <p className="mt-3 rounded-xl bg-peach/30 px-4 py-3 text-sm font-medium text-forest">
                Se superpone {masCercana.traslape}% con predios de protección hídrica del municipio.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href="/mapa?ref=proximidad"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e]"
              >
                Ver el mapa
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sumate?ref=proximidad"
                className="inline-flex h-12 items-center rounded-full border-2 border-teal px-6 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface"
              >
                Firmar el Pacto Ciudadano
              </Link>
            </div>
          </article>

          {/* Compartir */}
          <div className="rounded-2xl bg-mist p-6">
            <h3 className="text-xl">Compartir la distancia</h3>
            <p className="mt-1 text-sm text-ink-soft">Cada persona comparte su propia cifra.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copiar}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-sm font-semibold text-forest transition-colors hover:bg-paper"
              >
                {copiado ? <Check className="size-4 text-teal" aria-hidden="true" /> : <Copy className="size-4 text-teal" aria-hidden="true" />}
                {copiado ? '¡Copiado!' : 'Copiar mensaje'}
              </button>
              <button
                type="button"
                onClick={descargarPng}
                disabled={generandoPng}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-sm font-semibold text-forest transition-colors hover:bg-paper disabled:opacity-60"
              >
                <Download className="size-4 text-teal" aria-hidden="true" />
                {generandoPng ? 'Generando…' : 'Descargar tarjeta (PNG)'}
              </button>
            </div>
            <blockquote className="mt-4 rounded-xl bg-surface p-4 text-sm italic text-forest">
              «{textoCompartir(masCercana).split('\n')[0]}»
            </blockquote>
          </div>

          {/* Mapa con anillos */}
          <div className="overflow-hidden rounded-2xl border border-line">
            <div className="h-[60vh] min-h-[380px]">
              <CercaMap usuario={usuario} resultados={resultados} />
            </div>
          </div>

          {/* Ranking completo */}
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h3 className="text-xl">Todas las solicitudes, de la más cercana a la más lejana</h3>
            <ol className="mt-4 divide-y divide-line">
              {resultados.map((r, i) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="inline-flex items-center gap-3">
                    <span className="font-display text-2xl text-teal">{i + 1}</span>
                    <Navigation
                      className="size-4 shrink-0 text-ember"
                      style={{ transform: `rotate(${r.azimut}deg)` }}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="font-semibold text-forest">{r.nombre}</span>
                      <span className="ml-2 text-sm text-ink-soft">cuenca del {r.cuenca}</span>
                    </span>
                  </span>
                  <span className="font-semibold text-forest">
                    {r.dentro
                      ? '⚠ dentro'
                      : `${km(r.distanciaKm)} km al ${r.cardinal}`}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Nota metodológica y fuente */}
          <div className="rounded-2xl border border-line bg-paper p-6 text-sm leading-relaxed text-ink-soft">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
              {NOTA_METODOLOGICA}
            </p>
            <p className="mt-2">{FUENTE}</p>
            <p className="mt-2">
              🔒 La ubicación se procesa solo en el navegador: no se guarda, no se registra,
              no se envía. Se puede comprobar en la pestaña de red del navegador.
            </p>
          </div>

          {/* Cambiar ubicación */}
          <button
            type="button"
            onClick={() => {
              setUsuario(null)
              setModo('inicio')
            }}
            className="mx-auto inline-flex h-11 items-center gap-2 rounded-full border border-line px-6 text-sm font-semibold text-teal transition-colors hover:border-teal"
          >
            <Crosshair className="size-4" aria-hidden="true" />
            Probar otra ubicación
          </button>
        </div>
      )}
    </div>
  )
}
