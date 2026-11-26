/**
 * UNA FRASE POR CAPA — lo que dice cada capa de la ficha, con su cifra.
 *
 * La lista de capas del mapa ES la leyenda: cada fila lleva el símbolo exacto
 * de su capa, su nombre y una frase que dice cómo se relaciona con el
 * polígono. Las frases salen de los datos que ya calculó la veeduría
 * (lib/sobre-que-esta y lib/territorio-fichas) y usan el mismo formato y las
 * mismas palabras del texto de la ficha (sobre-que-esta.tsx), que importa de
 * aquí las frases de cuenca para no escribirlas dos veces.
 */
import { CAPA_DE, CAPA_DE_FAMILIA, type Capa, type TemaCapa } from '@/lib/capas'
import {
  FAMILIAS_VOCACION,
  RESERVA_CERCANA_M,
  familiasPresentes,
  familiaDeClase,
  nombreCauce,
  nombreClase,
  type FamiliaVocacion,
  type SuperposicionExpediente,
} from '@/lib/sobre-que-esta'
import type { TerritorioExpediente } from '@/lib/territorio-fichas'
import { aCauce, distancia, enFrase, enPalabras, kmDe, listaSimple, pct, primeraMayus } from '../cifras'

export type FilaDeCapa = {
  /** El id de la capa en el registro (en el suelo, el de su familia): es también el `data-capa`
   *  de su fila y su clase `capa-<id>` en el mapa. */
  id: string
  capa: Capa
  familia?: FamiliaVocacion
  tema: TemaCapa
  titulo: string
  /** La cifra, corta. */
  dato: string
  /** Lo que hay que entender de esta capa en este polígono. */
  frase: string
}

/** El límite municipal se muestra si el polígono lo cruza o queda a esta distancia o menos. */
export const LIMITE_CERCANO_M = 2000

export const idDeFamilia = (familia: FamiliaVocacion): string => CAPA_DE_FAMILIA[familia]

/** «Río Molino» → «Cuenca del río Molino»; «Quebrada El Pambazo» → «Cuenca de la quebrada El Pambazo». */
export function nombreCuenca(nombre: string): string {
  const n = nombreCauce(nombre)
  if (/^r[ií]o\s/i.test(n)) return `Cuenca del ${n[0].toLowerCase()}${n.slice(1)}`
  if (/^quebrada\s/i.test(n)) {
    const resto = n.slice(n.indexOf(' ') + 1)
    return `Cuenca de la quebrada ${resto[0].toUpperCase()}${resto.slice(1)}`
  }
  return `Cuenca de ${n}`
}

const existe = <T,>(f: T | null | undefined): f is T => !!f

// ── cuenca a la que drena (la lee también el texto de la ficha) ──

/** Cuencas con nombre que realmente tocan el polígono (≥ 1 %): las que apenas
 *  lo rozan se suman al resto, para no enumerar ríos marginales. */
function cuencasConNombre(territorio: TerritorioExpediente) {
  const todas = territorio.cuencas
  const rios = todas.filter((c) => c.tipo !== 'sin-nombre' && c.pct >= 1)
  const anonimas = todas.filter((c) => c.tipo === 'sin-nombre')
  const pctAnonimas =
    anonimas.reduce((suma, c) => suma + c.pct, 0) +
    todas.filter((c) => c.tipo !== 'sin-nombre' && c.pct < 1).reduce((suma, c) => suma + c.pct, 0)
  return { rios, anonimas, pctAnonimas, directo: territorio.directo_cauca.pct, pctRios: rios.reduce((suma, c) => suma + c.pct, 0) }
}

/** A dónde va el agua del polígono. */
export function fraseDeCuenca(territorio: TerritorioExpediente): string {
  const { rios, anonimas, pctAnonimas, directo, pctRios } = cuencasConNombre(territorio)
  const restoBajo: string[] = []
  if (pctAnonimas >= 0.5)
    restoBajo.push(
      anonimas.length === 1
        ? `por una quebrada sin nombre (${pct(pctAnonimas)} %)`
        : `por quebradas sin nombre (${pct(pctAnonimas)} % en ${anonimas.length} cuencas pequeñas)`,
    )
  if (directo >= 0.5) restoBajo.push(`directo, por laderas y quebradas cortas (${pct(directo)} %)`)
  if (rios.length > 0) {
    const frase =
      pctRios >= 50
        ? `El agua del polígono llega primero ${listaSimple(rios.map((c) => `${aCauce(c.nombre ?? '')} (${pct(c.pct)} % del polígono${c.truncada ? '' : `; cuenca de unos ${Math.round(c.area_km2)} km²`})`))} y de ahí al Cauca.`
        : `Parte del polígono (${pct(pctRios)} %) drena ${listaSimple(rios.map((c) => `${aCauce(c.nombre ?? '')}${c.truncada ? '' : ` (cuenca de unos ${Math.round(c.area_km2)} km²)`}`))}, y de ahí al Cauca.`
    return restoBajo.length > 0 ? `${frase} El resto baja al Cauca ${restoBajo.join(' y ')}.` : frase
  }
  if (restoBajo.length > 0) return `El agua del polígono no forma una cuenca con nombre: llega al Cauca ${restoBajo.join(' y ')}.`
  return 'El agua del polígono cae directo al río Cauca.'
}

/** La ficha rápida dice a dónde va la MAYOR PARTE del polígono: nunca un río marginal. */
export function drenaRapido(territorio: TerritorioExpediente): string {
  const { rios, pctAnonimas, pctRios, directo } = cuencasConNombre(territorio)
  if (rios.length > 0 && pctRios >= pctAnonimas && pctRios >= directo) {
    return `Drena a: ${rios.filter((c) => c.pct >= 10).map((c) => nombreCauce(c.nombre ?? '')).join(' · ')}`
  }
  if (pctAnonimas >= directo) return 'Drena por quebradas sin nombre'
  return 'Drena directo al río Cauca'
}

// ── una fila por capa ──

function filasDeSuelo(analisis: SuperposicionExpediente): FilaDeCapa[] {
  return familiasPresentes(analisis.vocacion)
    .map((familia) => {
      const clases = analisis.vocacion.filter((c) => familiaDeClase(c.clase) === familia)
      const total = clases.reduce((suma, c) => suma + c.pct, 0)
      const grupo = FAMILIAS_VOCACION[familia]
      const solas = clases.filter((c) => c.pct >= 0.5)
      let frase: string
      if (solas.length === 1) {
        frase =
          total >= 99.9
            ? `Todo el polígono es suelo de ${nombreClase(solas[0].clase).toLowerCase()}.`
            : `El ${pct(total)} % del polígono es suelo de ${nombreClase(solas[0].clase).toLowerCase()}.`
      } else {
        frase = `El ${pct(total)} % del polígono es suelo de ${grupo.nombre.toLowerCase()}: ${listaSimple(solas.map((c) => `${nombreClase(c.clase).toLowerCase()} (${pct(c.pct)} %)`))}.`
      }
      // una familia que apenas asoma (menos del 0,5 %) no se ofrece como capa
      return total >= 0.5
        ? ({
            id: idDeFamilia(familia),
            capa: CAPA_DE[CAPA_DE_FAMILIA[familia]],
            familia,
            tema: 'suelo',
            titulo: solas.length === 1 ? nombreClase(solas[0].clase) : grupo.nombre,
            dato: `${pct(total)} %`,
            frase,
          } satisfies FilaDeCapa)
        : null
    }).filter(existe)
}

function filaDeRios(analisis: SuperposicionExpediente): FilaDeCapa | null {
  const { cruza, cauces_sin_nombre } = analisis
  if (cruza.length === 0 && cauces_sin_nombre === 0) return null
  const capa = CAPA_DE.rios
  const mas = cauces_sin_nombre > 0
  const una = cauces_sin_nombre === 1
  const sinNombre = una ? `una quebrada sin nombre ${cruza.length === 0 ? 'cruza el polígono' : 'lo cruza'}` : `${enPalabras(cauces_sin_nombre)} quebradas sin nombre ${cruza.length === 0 ? 'cruzan el polígono' : 'lo cruzan'}`
  if (cruza.length === 1) {
    const c = cruza[0]
    const nombre = nombreCauce(c.nombre)
    return {
      id: 'rios',
      capa,
      tema: 'agua',
      titulo: mas && c.km < 0.5 ? 'Ríos y quebradas' : nombre,
      dato: kmDe(c.km),
      frase:
        (c.km >= 0.5
          ? `${primeraMayus(enFrase(nombre))} atraviesa el polígono a lo largo de ${kmDe(c.km)}.`
          : `${primeraMayus(enFrase(nombre))} llega hasta el polígono: ${kmDe(c.km)} de cauce dentro.`) + (mas ? ` Además, ${sinNombre}.` : ''),
    }
  }
  if (cruza.length > 1) {
    return {
      id: 'rios',
      capa,
      tema: 'agua',
      titulo: 'Ríos y quebradas',
      dato: `${cruza.length} cauces`,
      frase:
        `${primeraMayus(enPalabras(cruza.length))} cauces con nombre atraviesan el polígono: ${listaSimple(cruza.map((c) => `${enFrase(c.nombre)} (${kmDe(c.km)})`))}.` +
        (mas ? ` Además, ${sinNombre}.` : ''),
    }
  }
  return {
    id: 'rios',
    capa,
    tema: 'agua',
    titulo: una ? 'Una quebrada sin nombre' : 'Quebradas sin nombre',
    dato: String(cauces_sin_nombre),
    frase: `${primeraMayus(sinNombre)}.`,
  }
}

function filaDeCuenca(analisis: SuperposicionExpediente, territorio: TerritorioExpediente | null): FilaDeCapa | null {
  if (!territorio || territorio.cuencas.length === 0) return null
  const { rios, pctAnonimas, pctRios, directo } = cuencasConNombre(territorio)
  const principal = rios.length === 1 && pctRios >= 50 ? rios[0] : null
  let dato: string
  if (principal) dato = `${pct(principal.pct)} %`
  else if (rios.length > 1 && pctRios >= pctAnonimas && pctRios >= directo) dato = `${pct(pctRios)} %`
  else if (pctAnonimas >= directo) dato = 'quebradas sin nombre'
  else dato = 'directo al Cauca'
  return {
    id: 'cuenca',
    capa: CAPA_DE.cuenca,
    tema: 'agua',
    titulo: principal ? nombreCuenca(principal.nombre ?? '') : 'Cuenca a la que drena',
    dato,
    frase: fraseDeCuenca(territorio),
  }
}

function filaDeSubzona(territorio: TerritorioExpediente | null): FilaDeCapa | null {
  if (!territorio || territorio.subzonas.length === 0) return null
  const [principal, ...otras] = territorio.subzonas
  const resto = otras.filter((s) => s.pct >= 0.5)
  return {
    id: 'subzona',
    capa: CAPA_DE.subzona,
    tema: 'agua',
    titulo: principal.pct >= 50 ? `Subzona ${principal.nombre}` : 'Subzona hidrográfica',
    dato: `${pct(principal.pct)} %`,
    frase:
      `El polígono queda en la subzona hidrográfica ${principal.nombre}, según la zonificación oficial del IDEAM.` +
      (resto.length > 0 ? ` El resto, en ${listaSimple(resto.map((s) => s.nombre))}.` : ''),
  }
}

function filaDeReserva(analisis: SuperposicionExpediente): FilaDeCapa | null {
  const { reserva } = analisis
  const dentro = reserva.dentro.reduce((suma, z) => suma + z.ha, 0)
  if (dentro === 0 && reserva.distancia_m > RESERVA_CERCANA_M) return null
  const primera = reserva.dentro[0]
  return {
    id: 'reserva',
    capa: CAPA_DE.reserva,
    tema: 'proteccion',
    titulo: 'Reserva Forestal Central',
    dato: primera ? `${primera.ha.toLocaleString('es-CO', { maximumFractionDigits: 1 })} ha dentro` : 'no lo toca',
    frase: primera
      ? `El polígono cae dentro de la Reserva Forestal Central: ${primera.ha.toLocaleString('es-CO', { maximumFractionDigits: 1 })} hectáreas (${pct(primera.pct)} % del área).`
      : `El polígono no cae dentro de la Reserva Forestal Central: el borde más cercano queda a ${distancia(reserva.distancia_m)}.`,
  }
}

function filaDeVereda(territorio: TerritorioExpediente | null): FilaDeCapa | null {
  if (!territorio || territorio.veredas.length === 0) return null
  const veredas = territorio.veredas
  const lista = veredas.filter((v) => v.pct >= 1)
  const [principal] = lista
  let frase: string
  if (!principal) {
    frase = `Apenas roza la vereda ${veredas[0].nombre} (${pct(veredas[0].pct)} %): casi todo el polígono queda fuera de Popayán.`
  } else if (lista.length === 1 && principal.pct >= 99.9) {
    frase = `Todo el polígono queda en la vereda ${principal.nombre}.`
  } else {
    const partes = lista.map((v) => (lista.length === 1 ? `${pct(v.pct)} %` : `${pct(v.pct)} % en ${v.nombre}`))
    frase =
      lista.length === 1
        ? `El ${partes[0]} del polígono queda en la vereda ${principal.nombre}.`
        : `El polígono se reparte entre sus veredas: ${listaSimple(partes)}.`
    if (veredas.reduce((suma, v) => suma + v.pct, 0) < 95) frase += ' El resto queda en municipios vecinos.'
  }
  return {
    id: 'vereda',
    capa: CAPA_DE.vereda,
    tema: 'territorio',
    titulo: principal && (lista.length === 1 || principal.pct >= 50) ? `Vereda ${principal.nombre}` : 'Veredas',
    dato: principal ? `${pct(principal.pct)} %` : `${pct(veredas[0].pct)} %`,
    frase,
  }
}

function filaDeLimite(analisis: SuperposicionExpediente): FilaDeCapa | null {
  const { dentro_pct, distancia_m } = analisis.limite
  const fuera = 100 - dentro_pct
  if (fuera < 0.05 && distancia_m > LIMITE_CERCANO_M) return null
  const todoDentro = fuera < 0.05
  return {
    id: 'limite',
    capa: CAPA_DE.limite,
    tema: 'territorio',
    titulo: 'Límite municipal de Popayán',
    // con 99,5 % fuera no se dice «100 %»: se dice «casi todo»
    dato: todoDentro ? `a ${distancia(distancia_m)}` : fuera >= 99 ? 'casi todo fuera' : `${pct(fuera)} % fuera`,
    frase: todoDentro
      ? `Todo el polígono está dentro de Popayán; el límite municipal queda a ${distancia(distancia_m)}.`
      : fuera >= 99
        ? 'Casi todo el polígono queda por fuera del municipio de Popayán.'
        : `El ${pct(fuera)} % del polígono queda por fuera del municipio de Popayán.`,
  }
}

function filaDeCiudad(analisis: SuperposicionExpediente): FilaDeCapa {
  const m = analisis.distancia_casco_m
  const llega = m <= 10
  return {
    id: 'ciudad',
    capa: CAPA_DE.ciudad,
    tema: 'territorio',
    titulo: 'Popayán (casco urbano)',
    dato: llega ? 'lo toca' : `a ${distancia(m)}`,
    frase: llega ? 'El polígono llega hasta el casco urbano de Popayán.' : `El polígono queda a ${distancia(m)} del casco urbano de Popayán.`,
  }
}

/** Las capas de la ficha, en el orden en que se leen: suelo, agua, protección y territorio. */
export function filasDeCapa(analisis: SuperposicionExpediente, territorio: TerritorioExpediente | null): FilaDeCapa[] {
  return [
    ...filasDeSuelo(analisis),
    filaDeRios(analisis),
    filaDeCuenca(analisis, territorio),
    filaDeSubzona(territorio),
    filaDeReserva(analisis),
    filaDeVereda(territorio),
    filaDeLimite(analisis),
    filaDeCiudad(analisis),
  ].filter(existe)
}
