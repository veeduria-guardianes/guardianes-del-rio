/**
 * EL POT YA LO DIJO — la sección de /vocacion que pasa de la vocación del
 * suelo (IGAC, 2009) a la clasificación normativa de Popayán (POT, Acuerdo
 * 006 de 2002). La vocación orienta; el POT decide.
 *
 * Nada de listas a mano: las solicitudes que aparecen son las que tienen la
 * mitad o más de su área sobre protección del POT según lib/cruces-data.ts,
 * ordenadas de mayor a menor.
 */
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BarraQueCrece } from '@/components/datos/animaciones'
import { CRUCES } from '@/lib/cruces-data'
import { concessions } from '@/lib/mapa-data'

export const CON_MITAD_O_MAS = Object.entries(CRUCES)
  .filter(([, c]) => c.pot_pct >= 50)
  .sort(([, a], [, b]) => b.pot_pct - a.pot_pct)
  .map(([codigo, c]) => ({
    codigo,
    pct: c.pot_pct,
    clase: c.pot_clase,
    nombre: concessions.find((x) => x.id === codigo)?.name ?? codigo.toUpperCase(),
  }))

export const pctEnTexto = (pct: number) => `${Math.round(pct).toLocaleString('es-CO')} %`

export function PotYaLoDijo() {
  if (CON_MITAD_O_MAS.length === 0) return null
  const total = Object.keys(CRUCES).length
  return (
    <section
      aria-labelledby="pot-ya-lo-dijo"
      className="mx-auto mt-12 w-full max-w-[1200px] px-6 md:px-10"
    >
      <div className="rounded-2xl border-2 border-ember/40 bg-surface p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
          La vocación orienta. El POT decide.
        </p>
        <h2 id="pot-ya-lo-dijo" className="mt-2 text-3xl">
          El POT ya lo dijo
        </h2>
        <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-3">
          <p className="font-display text-6xl leading-none text-ember md:text-7xl">
            {CON_MITAD_O_MAS.length} de {total}
          </p>
          <p className="max-w-xl pb-1 leading-relaxed text-forest">
            solicitudes mineras con <strong>la mitad o más</strong> de su área sobre suelo que
            Popayán clasificó como de protección en su Plan de Ordenamiento Territorial.
          </p>
        </div>

        <ol
          className="mt-8 grid gap-x-10 gap-y-5 md:grid-cols-2"
          aria-label="Solicitudes con la mitad o más de su área sobre protección del POT, de mayor a menor"
        >
          {CON_MITAD_O_MAS.map(({ codigo, pct, nombre }) => (
            <li key={codigo}>
              <Link href={`/concesiones/${codigo}`} className="group block">
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold text-forest group-hover:underline">{nombre}</span>
                  <span className="font-display text-xl text-ember">{pctEnTexto(pct)}</span>
                </span>
                <span
                  role="img"
                  aria-label={`${nombre}: ${pctEnTexto(pct)} sobre protección del POT`}
                  className="mt-1.5 block h-3 w-full overflow-hidden rounded-full bg-mist"
                >
                  {/* más intenso cuanto más alto el porcentaje */}
                  <BarraQueCrece pct={pct} className="bg-ember" opacidad={0.45 + (pct / 100) * 0.55} />
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <p className="mt-8 font-display text-2xl leading-snug text-forest md:text-3xl">
          La pregunta no es si hay conflicto — es por qué siguen en trámite.
        </p>
        <Link
          href="/exigimos"
          className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-ember px-6 font-semibold text-surface transition-colors hover:bg-[#a83d0e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          Lo que exige la veeduría
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <p className="mt-5 text-xs leading-relaxed text-ink-soft">
          Cálculo de la veeduría: capa oficial de solicitudes de la ANM (corte 9-nov-2026) cruzada
          con la capa de Interés Ambiental del POT en el sistema de información geográfica
          municipal (Acuerdo 006 de 2002). Se
          cuentan como protección la conservación activa, la recuperación, el páramo, la
          protección de los ríos y la cuenca de Las Piedras. Porcentajes redondeados.
        </p>
      </div>
    </section>
  )
}
