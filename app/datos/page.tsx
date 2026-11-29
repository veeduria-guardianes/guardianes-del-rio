import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Map as MapIcon, Megaphone } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WhatsAppButton } from '@/components/site/whatsapp-button'
import { BarraQueCrece, Contador, Dona } from '@/components/datos/animaciones'
import { NotaCorte } from '@/components/site/nota-corte'
import {
  CIFRAS_HERO,
  CONCENTRACION,
  FUENTE_PARTICIPACION,
  INDICADORES,
  MIRADAS,
  PARTICIPACION,
  SALTO,
  TEXTO_DE_ESTADO,
  VECES_DEL_SALTO,
  type EstadoIndicador,
} from '@/lib/indicadores-datos'

export const metadata: Metadata = {
  title: 'El agua en cifras · Guardianes y Guardianas del Río',
  description:
    'Lo que dicen los datos del agua de Popayán: cuánta gente bebe de estas cuencas, cuánto se pide minar, cuánto cae sobre suelo protegido y cuántas veces habló la comunidad. Cada cifra con su fuente y su fecha.',
}

/** El estado de una cifra, dicho en corto y con su color (nunca solo color). */
const TRAJE_DEL_ESTADO: Record<EstadoIndicador, string> = {
  verificado: 'bg-mist text-teal',
  'en verificación': 'bg-amber/40 text-forest',
  derivado: 'border border-teal/40 text-teal',
}

function Estado({ estado }: { estado: EstadoIndicador }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${TRAJE_DEL_ESTADO[estado]}`}
    >
      {estado === 'en verificación' && '◐ '}
      {TEXTO_DE_ESTADO[estado]}
    </span>
  )
}

const SECCION = 'mt-10 rounded-2xl border border-line bg-surface p-7 md:p-9'
const ANTETITULO = 'text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft'
const BOTON_PRINCIPAL =
  'inline-flex h-12 items-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember'
const BOTON_SECUNDARIO =
  'inline-flex h-12 items-center gap-2 rounded-full border-2 border-teal px-6 font-semibold text-teal transition-colors hover:bg-teal hover:text-surface'

export default function DatosPage() {
  const mayor = Math.max(SALTO.titulada.hectareas, SALTO.solicitada.hectareas)
  const miradas = [
    { ...MIRADAS.igac, id: 'igac', color: '#2F8F46' },
    { ...MIRADAS.pot, id: 'pot', color: '#C2551C' },
  ]

  return (
    <>
      <SiteHeader />
      <main id="contenido" className="datos-print bg-paper pb-20 md:pb-28">
        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
          {/* ── Encabezado: cuatro cifras ── */}
          <header className="pt-10 md:pt-14">
            <p className={ANTETITULO}>El agua en cifras</p>
            <h1 className="mt-2 text-4xl md:text-5xl">Lo que dicen los datos</h1>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-soft">
              Cuatro cifras bastan para entender de qué se trata. Cada una trae su fuente y su
              fecha: un dato que no se puede rastrear no se publica.
            </p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-seccion="cifras">
              {CIFRAS_HERO.map((c) => (
                <div key={c.etiqueta} className="datos-caja rounded-2xl border border-line bg-surface p-6">
                  <dd className="font-display text-5xl leading-none text-forest md:text-6xl">
                    <Contador valor={c.valor} prefijo={c.prefijo} evitar={c.sufijo === ' %' ? [44] : undefined} />
                    {/* unido a la cifra con un espacio de verdad: se lee «14.451 hectáreas» */}
                    {c.sufijo && <span className="font-display text-2xl text-forest md:text-3xl">{`\u00a0${c.sufijo.trim()}`}</span>}
                  </dd>
                  <dt className="mt-3 text-sm font-medium leading-snug text-forest">{c.etiqueta}</dt>
                  <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs leading-relaxed text-ink-soft">
                    <span>
                      Fuente: {c.fuente} · Corte: {c.corte}
                    </span>
                    <Estado estado={c.estado} />
                  </p>
                </div>
              ))}
            </dl>
          </header>

          {/* ── La escala del salto ── */}
          <section aria-labelledby="salto" className={SECCION} data-seccion="salto">
            <h2 id="salto" className="text-3xl">
              La escala del salto
            </h2>
            <p className="datos-intro mt-2 max-w-3xl leading-relaxed text-ink-soft">
              Lo que hoy está titulado en Popayán, frente a lo que se pide ahora.
            </p>
            <div className="mt-8 grid gap-6">
              {(
                [
                  { ...SALTO.titulada, color: 'bg-teal' },
                  { ...SALTO.solicitada, color: 'bg-ember' },
                ] as const
              ).map((barra) => (
                <div key={barra.etiqueta}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
                    <span className="font-semibold text-forest">
                      {barra.etiqueta} <span className="font-normal text-ink-soft">· {barra.detalle}</span>
                    </span>
                    <span className="font-display text-2xl text-forest">
                      {barra.hectareas.toLocaleString('es-CO')} ha
                    </span>
                  </div>
                  <div
                    role="img"
                    aria-label={`${barra.etiqueta}: ${barra.hectareas.toLocaleString('es-CO')} hectáreas`}
                    className="mt-2 h-7 w-full overflow-hidden rounded-full bg-mist"
                  >
                    <BarraQueCrece pct={(100 * barra.hectareas) / mayor} className={barra.color} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-7 font-display text-3xl text-ember md:text-4xl">
              {VECES_DEL_SALTO} veces más de lo que ya existe.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Fuentes: {SALTO.titulada.fuente} · {SALTO.solicitada.fuente}.
            </p>
          </section>

          {/* ── Qué hay debajo ── */}
          <section aria-labelledby="debajo" className={SECCION} data-seccion="debajo">
            <h2 id="debajo" className="text-3xl">
              Qué hay debajo de lo que se pide
            </h2>
            <p className="datos-intro mt-2 max-w-3xl leading-relaxed text-ink-soft">
              Dos formas de mirarlo, con dos fuentes oficiales distintas.
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {miradas.map((m) => (
                <div key={m.id} className="datos-caja flex flex-col items-center text-center">
                  <h3 className="text-xl text-forest">{m.titulo}</h3>
                  <div className="relative mt-5" role="img" aria-label={`${m.centro}: ${m.frase}`}>
                    <Dona pct={m.porcentaje} color={m.color} />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 grid place-items-center font-display text-4xl text-forest"
                    >
                      {m.centro}
                    </span>
                  </div>
                  <p className="mt-4 max-w-xs leading-relaxed text-forest">
                    <strong>{m.papel === 'orienta' ? 'La vocación orienta' : 'El POT decide'}</strong>: {m.frase}.
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">{m.detalle}</p>
                  <p className="mt-3 text-xs text-ink-soft">Fuente: {m.fuente} · cálculo de la veeduría.</p>
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-line pt-6 text-center font-display text-2xl leading-snug text-forest md:text-3xl">
              {MIRADAS.union}
            </p>
          </section>

          {/* ── Concentración ── */}
          <section aria-labelledby="concentracion" className={SECCION} data-seccion="concentracion">
            <h2 id="concentracion" className="text-3xl">
              En manos de pocos titulares
            </h2>
            <p className="datos-intro mt-2 max-w-3xl leading-relaxed text-ink-soft">
              Tres hechos del propio catastro. No son una acusación: es lo que dicen los registros.
            </p>
            <ul className="mt-8 grid gap-5 md:grid-cols-3">
              {CONCENTRACION.map((c) => (
                <li key={c.titulo} className="datos-caja flex flex-col rounded-2xl bg-paper p-6">
                  <span className="font-display text-4xl leading-none text-ember">{c.cifra}</span>
                  <h3 className="mt-2 font-sans text-lg font-semibold leading-snug text-forest">{c.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.texto}</p>
                  <p className="mt-auto pt-3 text-xs leading-relaxed text-ink-soft">Fuente: {c.fuente}.</p>
                </li>
              ))}
            </ul>
          </section>

          {/* ── El agua ya habló ── */}
          <section aria-labelledby="participacion" className={SECCION} data-seccion="participacion">
            <h2 id="participacion" className="text-3xl">
              El agua ya habló
            </h2>
            <p className="datos-intro mt-2 max-w-3xl leading-relaxed text-ink-soft">
              Antes de la audiencia, la comunidad ya se pronunció. Todo quedó en el expediente.
            </p>
            <ol className="datos-linea relative mt-9 grid gap-8 md:grid-cols-3 md:gap-6">
              {PARTICIPACION.map((p) => (
                <li key={p.unidad} className="datos-hito relative pl-8 md:pl-0 md:pt-9">
                  <span
                    aria-hidden="true"
                    className="datos-punto absolute left-0 top-1 size-4 rounded-full bg-teal ring-4 ring-paper md:left-1/2 md:-translate-x-1/2 md:top-0"
                  />
                  <p className="font-display text-5xl leading-none text-teal">
                    {p.cifra} <span className="font-sans text-base font-semibold text-forest">{p.unidad}</span>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.detalle}</p>
                  <p className="mt-2 text-xs font-semibold text-forest">{p.cuando}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs leading-relaxed text-ink-soft">Fuente: {FUENTE_PARTICIPACION}.</p>
          </section>

          {/* ── Los doce indicadores ── */}
          <section aria-labelledby="indicadores" className={`${SECCION} print:p-0`} data-seccion="indicadores">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="indicadores" className="text-3xl">
                  Los doce indicadores
                </h2>
                <p className="datos-intro mt-2 max-w-3xl leading-relaxed text-ink-soft">
                  El tablero completo, para citarlo. «En verificación» quiere decir que la veeduría sigue
                  confirmando el dato con la fuente.
                </p>
              </div>
            </div>
            <table className="tabla-indicadores mt-7 w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Indicadores del agua y la minería en Popayán, con su cifra, su fuente y su estado
              </caption>
              <thead>
                <tr className="border-b-2 border-line text-xs uppercase tracking-[0.12em] text-ink-soft">
                  <th scope="col" className="py-2 pr-4 font-semibold">Indicador</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Cifra</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Fuente</th>
                  <th scope="col" className="py-2 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {INDICADORES.map((i) => (
                  <tr key={i.indicador} className="datos-fila border-b border-line align-top">
                    <td data-etiqueta="Indicador" className="py-3 pr-4 font-medium text-forest">
                      {i.indicador}
                    </td>
                    <td data-etiqueta="Cifra" className="py-3 pr-4 font-display text-lg text-forest">
                      {i.cifra}
                    </td>
                    <td data-etiqueta="Fuente" className="py-3 pr-4 text-ink-soft">
                      {i.fuente}
                    </td>
                    <td data-etiqueta="Estado" className="py-3">
                      <Estado estado={i.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Nota de corte estándar (asesoría jurídica): cada cifra lleva su
              fuente y su corte; esta línea unifica el resto. */}
          <NotaCorte
            corte="el que indica cada cifra"
            calculo="Cálculo propio de la veeduría"
          />

          {/* ── Cierre ── */}
          <section aria-label="Qué hacer ahora" className="datos-cierre mt-10 flex flex-wrap gap-4">
            <Link href="/mapa" className={BOTON_PRINCIPAL}>
              <MapIcon className="size-5" aria-hidden="true" />
              Ver el mapa
            </Link>
            <Link href="/exigimos" className={BOTON_SECUNDARIO}>
              <Megaphone className="size-5" aria-hidden="true" />
              Lo que exige la veeduría
            </Link>
          </section>
        </div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
