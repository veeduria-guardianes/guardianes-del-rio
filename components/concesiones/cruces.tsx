/**
 * LO QUE DICEN LOS CRUCES — el polígono oficial de cada solicitud cruzado con
 * la vocación del suelo (IGAC, 2009) y con la clasificación normativa de
 * Popayán (POT, Acuerdo 006 de 2002).
 *
 * La vocación orienta; el POT decide. Los porcentajes no se escriben aquí:
 * salen de lib/cruces-data.ts, que genera documentos-proyecto/herramientas/
 * cruce_pot.py con sus controles. Se usa en la ficha de cada solicitud (versión
 * completa) y en la tarjeta de resultado de /cerca (versión corta).
 *
 * No usa estado ni efectos: sirve en componentes de servidor y de cliente.
 */
import type { ReactNode } from 'react'
import { LandPlot, Trees, Waves } from 'lucide-react'
import { CRUCES } from '@/lib/cruces-data'
import { nombreClase } from '@/lib/sobre-que-esta'

/** Cuánto del expediente cae sobre protección: la mitad o más, una parte, o casi nada. */
type Nivel = 'alto' | 'medio' | 'bajo'

const nivelDe = (pct: number): Nivel => (pct >= 50 ? 'alto' : pct >= 20 ? 'medio' : 'bajo')

/** «Río Molino» dicho en minúscula dentro de una frase: «al río Molino». */
const rioEnFrase = (rio: string) => rio.replace(/^R[íi]o /, 'río ')

/** El mismo traje en las fichas y en /cerca: verde bosque, ámbar y gris. */
const TRAJE: Record<Nivel, string> = {
  alto: 'bg-forest text-surface',
  medio: 'bg-amber text-forest',
  bajo: 'bg-mist text-ink-soft',
}

export const pctEnTexto = (pct: number) => `${Math.round(pct).toLocaleString('es-CO')} %`

export function cruceDe(codigo: string) {
  return CRUCES[codigo]
}

function Insignia({ nivel, children }: { nivel: Nivel; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-1 text-sm font-bold leading-snug ${TRAJE[nivel]}`}>{children}</span>
}

/** Versión corta: tres insignias en una fila, para la tarjeta de resultado de /cerca. */
export function BadgesDeCruce({ codigo }: { codigo: string }) {
  const c = cruceDe(codigo)
  if (!c) return null
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Qué hay debajo de esta solicitud">
      <li>
        <Insignia nivel={nivelDe(c.pot_pct)}>
          <LandPlot className="mr-1.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          {pctEnTexto(c.pot_pct)} sobre protección del POT
        </Insignia>
      </li>
      <li>
        <Insignia nivel={nivelDe(c.igac_pct)}>
          <Trees className="mr-1.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          {pctEnTexto(c.igac_pct)} sobre vocación de protección (IGAC)
        </Insignia>
      </li>
      <li>
        <Insignia nivel="bajo">
          <Waves className="mr-1.5 size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          {c.rio_cuenca
            ? `Drena al ${rioEnFrase(c.rio_cuenca)}${c.cuenca_compartida > 1 ? ` — ${c.cuenca_compartida - 1} expediente${c.cuenca_compartida > 2 ? 's' : ''} más en esta cuenca` : ''}`
            : 'Llega al río Cauca'}
        </Insignia>
      </li>
    </ul>
  )
}

/** Versión completa: la sección «Lo que dicen los cruces» de la ficha. */
export function LoQueDicenLosCruces({ codigo }: { codigo: string }) {
  const c = cruceDe(codigo)
  if (!c) return null
  const claseIgac = c.igac_clase ? nombreClase(c.igac_clase) : null
  return (
    <section aria-labelledby="cruces" className="mt-10">
      <h2 id="cruces" className="text-2xl">
        Lo que dicen los cruces
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        La veeduría cruza el polígono oficial de esta solicitud con la vocación del suelo (IGAC, 2009) y con
        el Plan de Ordenamiento Territorial de Popayán (POT, Acuerdo 006 de 2002). La vocación orienta; el
        POT decide.
      </p>

      <ul className="mt-5 grid gap-4 md:grid-cols-3">
        <li className="rounded-xl border border-line p-5">
          <h3 className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
            <Trees className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            Vocación del suelo (IGAC)
          </h3>
          <p className="mt-3">
            <Insignia nivel={nivelDe(c.igac_pct)}>{pctEnTexto(c.igac_pct)} sobre protección</Insignia>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {claseIgac
              ? `La vocación dominante de esa parte es ${claseIgac.toLowerCase()}.`
              : 'Casi nada del polígono cae sobre vocación de protección.'}
          </p>
        </li>
        <li className="rounded-xl border border-line p-5">
          <h3 className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
            <LandPlot className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            POT (Acuerdo 006 de 2002)
          </h3>
          <p className="mt-3">
            <Insignia nivel={nivelDe(c.pot_pct)}>{pctEnTexto(c.pot_pct)} sobre protección</Insignia>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {c.pot_clase
              ? `Clasificación dominante: ${c.pot_clase}.`
              : 'Casi nada del polígono cae sobre la protección del POT.'}
          </p>
          {c.pot_pct >= 50 && (
            <p role="note" className="mt-3 rounded-lg bg-peach/40 px-3 py-2 text-sm font-medium leading-relaxed text-forest">
              Más de la mitad de esta solicitud cae sobre suelo que el municipio clasificó como de
              protección.
              <span
                role="img"
                aria-label={`${pctEnTexto(c.pot_pct)} del área sobre protección del POT`}
                className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-line"
              >
                <span className="block h-full rounded-full bg-ember" style={{ width: `${Math.min(100, c.pot_pct)}%` }} />
              </span>
            </p>
          )}
        </li>
        <li className="rounded-xl border border-line p-5">
          <h3 className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
            <Waves className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            Cuenca
          </h3>
          <p className="mt-3">
            <Insignia nivel="bajo">{c.rio_cuenca ? `Drena al ${rioEnFrase(c.rio_cuenca)}` : 'Llega al río Cauca'}</Insignia>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {c.rio_cuenca
              ? c.cuenca_compartida > 1
                ? `${c.cuenca_compartida} de las 17 solicitudes drenan a esta cuenca, contando esta. Lo que pasa en una llega a las demás aguas abajo.`
                : 'Es la única solicitud que drena a esta cuenca.'
              : 'Su agua llega al Cauca por quebradas sin nombre o por laderas: no forma una cuenca con nombre.'}
          </p>
        </li>
      </ul>

      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Cálculo de la veeduría: capa oficial de solicitudes de la ANM (corte 9-nov-2026) cruzada con la
        Zonificación de Tierras del Cauca (IGAC, 2009) y con la capa de Interés Ambiental del POT en el
        sistema de información geográfica municipal. Porcentajes redondeados.
      </p>
    </section>
  )
}
