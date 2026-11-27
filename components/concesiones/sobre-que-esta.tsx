import Link from 'next/link'
import { Droplets, House, MapPin, TreePine, Trees, Waves } from 'lucide-react'
import { SimboloCapa } from '@/components/mapa/simbolo-capa'
import { CAPA_DE, CAPA_DE_FAMILIA } from '@/lib/capas'
import {
  FAMILIAS_VOCACION,
  METODO_CRUCES,
  RESERVA_CERCANA_M,
  familiasPresentes,
  fuentesNumeradas,
  familiaDeClase,
  nombreClase,
  papelDelRio,
  type ClaseVocacion,
  type FuenteId,
  type SuperposicionExpediente,
} from '@/lib/sobre-que-esta'
import type { TerritorioExpediente } from '@/lib/territorio-fichas'
import { LIMITE_CERCANO_M, drenaRapido, fraseDeCuenca } from './mapa-ficha/frases'
import { distancia, enFrase, enLista, hectareas, kmDe, listaSimple, pct, primeraMayus } from './cifras'

const TITULO_DE_BLOQUE =
  'flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft'

/**
 * «¿Sobre qué está este polígono?» — la sección de cada ficha que explica, en
 * palabras y con sus citas, qué hay debajo del expediente. Los números vienen
 * del cálculo de la veeduría (lib/sobre-que-esta) y cada afirmación lleva el
 * número del documento que la respalda.
 *
 * Va en el MISMO orden que la lista de capas del mapa (suelo → agua →
 * protección → territorio) y con los mismos símbolos, para que lo que se lee
 * aquí sea lo que se ve arriba. Las cifras y las frases se formatean con
 * las mismas funciones del mapa (cifras.ts y mapa-ficha/frases.ts).
 */

function Cita({ id, numeradas }: { id: FuenteId; numeradas: ReturnType<typeof fuentesNumeradas> }) {
  const n = numeradas.find((f) => f.id === id)
  if (!n) return null
  return (
    <sup className="ml-0.5 font-sans text-[0.68em] font-semibold text-teal">
      <a href={`#fte-${id}`} title={n.fuente.titulo} className="underline-offset-2 hover:underline">
        {n.numero}
      </a>
    </sup>
  )
}

function Zona({ zona }: { zona: string }) {
  if (zona === 'A') return <>la zona A (preservación, la más estricta)</>
  if (zona === 'B') return <>la zona B (restauración)</>
  return <>las áreas con previa decisión de ordenamiento</>
}

export function SobreQueEsta({ analisis, territorio }: { analisis: SuperposicionExpediente; territorio: TerritorioExpediente | null }) {
  const { cruza, toca, mas_cercano, vocacion, reserva } = analisis
  const mencionaReserva = reserva.dentro.length > 0 || reserva.distancia_m <= RESERVA_CERCANA_M

  // documentos usados por ESTA ficha (solo esos se listan)
  const usadas: FuenteId[] = ['anm', 'osm', 'igacVocacion', 'igacCasco']
  if (territorio) usadas.push('ideamHidro', 'cuencasVeeduria', 'veredas')
  for (const nombre of [...cruza.map((c) => c.nombre), ...toca, mas_cercano?.nombre ?? '']) {
    for (const f of papelDelRio(nombre)?.fuentes ?? []) if (!usadas.includes(f)) usadas.push(f)
  }
  if (mencionaReserva) usadas.push('igacReserva')
  usadas.push('veeduria')
  const numeradas = fuentesNumeradas(usadas)

  // ── la frase que lo resume todo ──
  const cauces = cruza.map((c) => c.nombre)
  let fraseCauces: string
  if (cauces.length === 1) {
    const verbo = cruza[0].km >= 0.5 ? 'atraviesa' : 'llega hasta'
    fraseCauces = `${verbo} ${enFrase(cauces[0])}, con ${kmDe(cruza[0].km)} de cauce dentro del área`
  }
  else if (cauces.length > 1) fraseCauces = `atraviesa ${cauces.length} cauces: ${enLista(cauces)}`
  else if (toca.length > 0) fraseCauces = `toca el borde con ${enLista(toca)}`
  else fraseCauces = 'no tiene ningún río ni quebrada con nombre dentro'

  const prot = analisis.pct_proteccion
  let fraseSuelo: string
  if (prot >= 99.9) fraseSuelo = 'y la totalidad de su suelo tiene vocación de protección'
  else if (prot >= 50) fraseSuelo = `y el ${pct(prot)} % de su suelo tiene vocación de protección o recuperación`
  else if (prot > 0) fraseSuelo = `y solo el ${pct(prot)} % de su suelo tiene vocación de protección o recuperación`
  else fraseSuelo = 'y ninguna parte de su suelo tiene vocación de protección'

  let fraseReserva = ''
  if (reserva.dentro.length > 0) fraseReserva = '. Además, cae dentro de la Reserva Forestal Central'
  else if (reserva.distancia_m <= RESERVA_CERCANA_M)
    fraseReserva = `. No cae dentro de la Reserva Forestal Central, pero su borde queda a ${distancia(reserva.distancia_m)}`

  // a dónde drena el polígono: la misma frase que en la lista de capas del mapa
  const fraseDrenaje = territorio ? fraseDeCuenca(territorio) : ''
  const pctVeredas = (territorio?.veredas ?? []).reduce((suma, v) => suma + v.pct, 0)
  const veredasLista = (territorio?.veredas ?? []).filter((v) => v.pct >= 1)
  // el límite municipal solo se menciona si el polígono lo cruza o queda cerca (igual que en el mapa)
  const limite = analisis.limite
  const fueraDelMunicipio = 100 - limite.dentro_pct
  const mencionaLimite = fueraDelMunicipio >= 0.05 || limite.distancia_m <= LIMITE_CERCANO_M

  const clases: ClaseVocacion[] = vocacion
  // clases agrupadas por familia (de mayor a menor superficie): la explicación
  // de cada familia se dice una sola vez
  const porFamilia = familiasPresentes(clases).map((familia) => ({
    familia,
    clases: clases.filter((c) => familiaDeClase(c.clase) === familia),
  }))

  return (
    <section aria-labelledby="sobre-que-esta" className="mt-10">
      <h2 id="sobre-que-esta" className="text-2xl">
        Sobre qué está este polígono
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        La veeduría cruza el polígono oficial del expediente con las capas del territorio —el suelo, la
        red hídrica, la cuenca, la Reserva Forestal y las veredas— para ver qué hay debajo. El texto
        sigue el mismo orden de la lista de capas del mapa. Esto es lo que arroja el cruce.
        <Cita id="veeduria" numeradas={numeradas} />
      </p>

      {territorio && (
        <p className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-forest">Cuenca: río Cauca</span>
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-forest">
            Subzona oficial: {territorio.subzonas.map((s) => s.nombre).join(' · ')}
          </span>
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-forest">
            {territorio ? drenaRapido(territorio) : ''}
          </span>
          {territorio.veredas.length > 0 && (
            <span className="rounded-full border border-line bg-surface px-3 py-1 text-forest">
              {veredasLista.length > 0
                ? `Vereda: ${veredasLista.map((v) => v.nombre).join(' · ')}`
                : 'Casi todo el polígono queda fuera de Popayán'}
            </span>
          )}
        </p>
      )}

      <p className="mt-5 rounded-xl bg-mist px-4 py-3 font-medium leading-relaxed text-forest">
        Este polígono
        <Cita id="anm" numeradas={numeradas} /> {fraseCauces}
        {(cauces.length > 0 || toca.length > 0) && (
          <>
            <Cita id="osm" numeradas={numeradas} />,
          </>
        )}{' '}
        {fraseSuelo}
        <Cita id="igacVocacion" numeradas={numeradas} />
        {fraseReserva && (
          <>
            {fraseReserva}
            <Cita id="igacReserva" numeradas={numeradas} />
          </>
        )}
        .
      </p>

      <div className="mt-6 grid gap-5">
        {/* ── suelo · vocación del suelo ── */}
        <article className="rounded-xl border border-line p-5">
          <h3 className={TITULO_DE_BLOQUE}>
            <TreePine className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            Vocación del suelo (IGAC, 2009)
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-forest">
            {prot >= 99.9 && (
              <>
                La totalidad del polígono —{hectareas(analisis.area_ha)} hectáreas— es suelo de
                vocación de protección.
              </>
            )}
            {prot < 99.9 && prot >= 50 && (
              <>
                El <strong>{pct(prot)} %</strong> del polígono ({hectareas(analisis.ha_proteccion)}{' '}
                hectáreas) es suelo de vocación de protección o recuperación.
              </>
            )}
            {prot < 50 && prot > 0 && (
              <>
                Solo el <strong>{pct(prot)} %</strong> del polígono ({hectareas(analisis.ha_proteccion)}{' '}
                hectáreas) es suelo de vocación de protección o recuperación.
              </>
            )}
            {prot <= 0 && <>Ninguna parte del polígono tiene vocación de protección o recuperación.</>}
            <Cita id="igacVocacion" numeradas={numeradas} />
          </p>

          {/* barra apilada: reparto del polígono por clase de vocación */}
          <div
            role="img"
            aria-label={`Reparto del polígono por vocación del suelo: ${clases
              .map((c) => `${pct(c.pct)} % ${nombreClase(c.clase).toLowerCase()}`)
              .join(', ')}`}
            className="mt-4 flex h-3 w-full overflow-hidden rounded-full ring-1 ring-line"
          >
            {clases.map((c) => (
              <span
                key={c.clase}
                style={{
                  width: `${c.pct}%`,
                  background: FAMILIAS_VOCACION[familiaDeClase(c.clase)].color,
                }}
              />
            ))}
          </div>
          <ul className="mt-3 grid gap-x-6 gap-y-3 text-sm text-forest sm:grid-cols-2">
            {porFamilia.map(({ familia, clases: deLaFamilia }) => {
              const grupo = FAMILIAS_VOCACION[familia]
              return (
                <li key={familia}>
                  <span className="flex items-start gap-3">
                    <SimboloCapa capa={CAPA_DE[CAPA_DE_FAMILIA[familia]]} className="mt-0.5" />
                    <span>
                      {deLaFamilia.length === 1 ? (
                        <>
                          <strong>{nombreClase(deLaFamilia[0].clase)}</strong> —{' '}
                          {pct(deLaFamilia[0].pct)} % · {hectareas(deLaFamilia[0].ha)} ha
                        </>
                      ) : (
                        <strong>{grupo.nombre}</strong>
                      )}
                      <span className="block text-xs text-ink-soft">{grupo.queEs}</span>
                    </span>
                  </span>
                  {deLaFamilia.length > 1 && (
                    <ul className="mt-1.5 space-y-0.5 pl-[70px]">
                      {deLaFamilia.map((c) => (
                        <li key={c.clase}>
                          {nombreClase(c.clase)} — {pct(c.pct)} % · {hectareas(c.ha)} ha
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>

          {analisis.pct_resguardo > 0 && (
            <p className="mt-4 flex items-start gap-3 rounded-lg bg-peach/40 px-3 py-2.5 text-sm font-medium leading-relaxed text-forest">
              <Trees className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>
                Además, el {pct(analisis.pct_resguardo)} % del polígono cae sobre suelo que el IGAC
                clasificó como resguardo indígena. Cualquier decisión sobre estos territorios pasa
                por la consulta previa que la ley ordena tramitar con las comunidades y sus
                autoridades.
                <Cita id="igacVocacion" numeradas={numeradas} />
              </span>
            </p>
          )}

          <p className="mt-4 text-xs leading-relaxed text-ink-soft">
            La zonificación es un estudio del IGAC a escala departamental: dice para qué sirve el
            suelo y orienta la política pública. No reemplaza al POT, que es la norma que decide.
          </p>
        </article>

        {/* ── agua · fuentes hídricas ── */}
        <article className="rounded-xl border border-line p-5">
          <h3 className={TITULO_DE_BLOQUE}>
            <Waves className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            Ríos y quebradas
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-forest">
            {cruza.map((c) => {
              const papel = papelDelRio(c.nombre)
              return (
                <li key={c.nombre}>
                  <strong>{primeraMayus(enFrase(c.nombre))}</strong> recorre el polígono a lo largo de{' '}
                  <strong>{kmDe(c.km)}</strong> de cauce.
                  <Cita id="osm" numeradas={numeradas} />
                  {papel && (
                    <>
                      {' '}
                      {papel.descripcion}
                      {papel.fuentes.map((f) => (
                        <Cita key={f} id={f} numeradas={numeradas} />
                      ))}
                    </>
                  )}
                </li>
              )
            })}
            {toca.length > 0 && (
              <li>
                Toca el borde con <strong>{enLista(toca)}</strong> (menos de{' '}
                {METODO_CRUCES.umbralAtraviesaM} metros dentro del área).
                <Cita id="osm" numeradas={numeradas} />
                {toca.map((n) =>
                  (papelDelRio(n)?.fuentes ?? []).map((f) => <Cita key={`${n}-${f}`} id={f} numeradas={numeradas} />),
                )}
              </li>
            )}
            {cruza.length === 0 && toca.length === 0 && (
              <li>
                La red hídrica de OpenStreetMap no registra ningún río ni quebrada con nombre dentro
                del polígono ni en su borde.
                <Cita id="osm" numeradas={numeradas} />
              </li>
            )}
            {mas_cercano && (
              <li>
                El cauce con nombre más cercano por fuera es{' '}
                <strong>{enFrase(mas_cercano.nombre)}</strong>, a{' '}
                <strong>{distancia(mas_cercano.m)}</strong> del borde del polígono.
                <Cita id="osm" numeradas={numeradas} />
                {papelDelRio(mas_cercano.nombre) && (
                  <>
                    {' '}
                    {papelDelRio(mas_cercano.nombre)!.descripcion}
                    {papelDelRio(mas_cercano.nombre)!.fuentes.map((f) => (
                      <Cita key={f} id={f} numeradas={numeradas} />
                    ))}
                  </>
                )}
              </li>
            )}
            <li className="rounded-lg bg-paper px-3 py-2 text-xs text-ink-soft">
              Que un cauce no aparezca no significa que no exista: en zonas rurales el mapa
              colaborativo puede no tener todas las quebradas menores.
            </li>
          </ul>
        </article>

        {/* ── agua · cuenca y subcuenca ── */}
        {territorio && (
          <article className="rounded-xl border border-line p-5">
            <h3 className={TITULO_DE_BLOQUE}>
              <Droplets className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
              Cuenca y subcuenca oficial
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-forest">
              <strong>Cuenca del río Cauca.</strong> El polígono queda en la zona hidrográfica{' '}
              {territorio.subzonas[0]?.zona ?? 'Cauca'}, dentro del área hidrográfica{' '}
              {(territorio.subzonas[0]?.area ?? 'Magdalena Cauca').replace('Magdalena Cauca', 'Magdalena–Cauca')}.
              <Cita id="ideamHidro" numeradas={numeradas} />
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-forest">
              <li>
                <strong>Subzona hidrográfica oficial:</strong>{' '}
                {listaSimple(territorio.subzonas.filter((s) => s.pct >= 0.5).map((s) => `${s.nombre} (${pct(s.pct)} % del polígono)`))}
                .
                <Cita id="ideamHidro" numeradas={numeradas} />
              </li>
              <li>
                <strong>Cuenca a la que drena:</strong> {fraseDrenaje}
                <Cita id="cuencasVeeduria" numeradas={numeradas} />
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Las cuencas de los tributarios son una delimitación de la veeduría hecha a partir de un modelo de
              elevación. Sirven para ubicar el expediente; no reemplazan las delimitaciones oficiales de Corpocauca.
            </p>
          </article>
        )}

        {/* ── reserva forestal (solo si el polígono cae dentro o queda cerca) ── */}
        {mencionaReserva && (
          <article className="rounded-xl border border-line p-5">
            <h3 className={TITULO_DE_BLOQUE}>
              <MapPin className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
              Reserva Forestal Central (Ley 2ª de 1959)
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-forest">
              {reserva.dentro.length > 0 ? (
                reserva.dentro.map((z) => (
                  <li key={z.zona}>
                    El polígono cae dentro de la Reserva Forestal Central:{' '}
                    <strong>
                      {hectareas(z.ha)} hectáreas
                    </strong>{' '}
                    ({pct(z.pct)} % del área) en <Zona zona={z.zona} />.
                    <Cita id="igacReserva" numeradas={numeradas} />
                  </li>
                ))
              ) : (
                <li>
                  El polígono no cae dentro de la Reserva Forestal Central. El borde más cercano de
                  la reserva queda a <strong>{distancia(reserva.distancia_m)}</strong>.
                  <Cita id="igacReserva" numeradas={numeradas} />
                </li>
              )}
            </ul>
          </article>
        )}

        {/* ── territorio · veredas, municipio y distancia a Popayán ── */}
        <article className="rounded-xl border border-line p-5">
          <h3 className={TITULO_DE_BLOQUE}>
            <House className="size-4 text-teal" strokeWidth={1.75} aria-hidden="true" />
            Veredas, municipio y distancia a Popayán
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-forest">
            {territorio && (
              <li>
                <strong>Vereda{veredasLista.length === 1 ? '' : 's'}:</strong>{' '}
                {veredasLista.length > 0
                  ? `${listaSimple(veredasLista.map((v) => `${v.nombre} (${pct(v.pct)} %)`))}.`
                  : territorio.veredas.length > 0
                    ? `apenas roza el municipio — ${territorio.veredas[0].nombre} (${pct(territorio.veredas[0].pct)} %) —; casi todo el polígono queda en municipios vecinos.`
                    : 'ninguna vereda de Popayán.'}
                {veredasLista.length > 0 && pctVeredas < 95 && ' El resto del polígono queda en municipios vecinos.'}
                <Cita id="veredas" numeradas={numeradas} />
              </li>
            )}
            {mencionaLimite && (
              <li>
                <strong>Límite municipal de Popayán:</strong>{' '}
                {fueraDelMunicipio < 0.05
                  ? `todo el polígono está dentro del municipio; el límite queda a ${distancia(limite.distancia_m)}.`
                  : fueraDelMunicipio >= 99
                    ? 'casi todo el polígono queda por fuera del municipio.'
                    : `el ${pct(fueraDelMunicipio)} % del polígono queda por fuera del municipio.`}
                <Cita id="igacCasco" numeradas={numeradas} />
              </li>
            )}
            <li>
              <strong>Distancia a Popayán:</strong>{' '}
              {analisis.distancia_casco_m <= 10
                ? 'el polígono llega hasta el casco urbano.'
                : `el polígono queda a ${distancia(analisis.distancia_casco_m)} del casco urbano.`}
              <Cita id="anm" numeradas={numeradas} />
              <Cita id="igacCasco" numeradas={numeradas} />
            </li>
          </ul>
        </article>
      </div>

      {/* ── las citas: de qué documento sale cada cosa ── */}
      <div className="mt-8 rounded-xl bg-paper p-5">
        <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
          Fuentes de esta información
        </h3>
        <ol className="mt-3 space-y-3 text-sm leading-relaxed text-forest">
          {numeradas.map(({ id, numero, fuente }) => (
            <li key={id} id={`fte-${id}`} value={numero} className="flex gap-3">
              <span className="w-5 shrink-0 font-semibold text-teal">{numero}.</span>
              <span>
                <strong>{fuente.titulo}</strong>. {fuente.detalle}{' '}
                {fuente.url &&
                  (fuente.externa ? (
                    <a
                      href={fuente.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-teal underline-offset-4 hover:underline"
                    >
                      Ver fuente
                    </a>
                  ) : (
                    <Link
                      href={fuente.url}
                      className="font-semibold text-teal underline-offset-4 hover:underline"
                    >
                      Ver en esta web
                    </Link>
                  ))}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Cálculo del {new Date(`${METODO_CRUCES.calculado}T12:00:00`).toLocaleDateString('es-CO', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
          . Se actualiza cuando cambia alguna de las capas.
        </p>
      </div>
    </section>
  )
}

export function SinPoligonoParaEvaluar() {
  return (
    <section aria-labelledby="sin-poligono" className="mt-10">
      <h2 id="sin-poligono" className="text-2xl">
        Sobre qué está este polígono
      </h2>
      <p className="mt-3 rounded-xl bg-paper px-4 py-3 text-sm leading-relaxed text-forest">
        La capa de solicitudes de la ANM del 9 de noviembre de 2026 no trae el polígono de este
        expediente. Mientras no se publique, no es posible evaluar con rigor sobre qué ríos,
        suelos o zonas de protección estaría.
      </p>
    </section>
  )
}
