/**
 * CIFRAS Y LISTAS EN PALABRAS — el mismo formato en el texto de la ficha y en
 * las frases de la lista de capas del mapa, para que los dos digan siempre lo
 * mismo con las mismas palabras.
 */
import { nombreCauce } from '@/lib/sobre-que-esta'

// ── formato de cifras (es-CO, sin decimales de ruido) ──
export function pct(n: number): string {
  return (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString('es-CO', {
    maximumFractionDigits: 1,
  })
}
export function hectareas(n: number): string {
  return n.toLocaleString('es-CO', { maximumFractionDigits: n < 100 ? 1 : 0 })
}
/** Una distancia en metros, redondeada de a 10: «650 metros», «1,5 km». */
export function distancia(m: number): string {
  if (m < 1000) return `${Math.round(m / 10) * 10} metros`
  const km = m / 1000
  return `${(km < 10 ? Math.round(km * 10) / 10 : Math.round(km)).toLocaleString('es-CO', {
    maximumFractionDigits: 1,
  })} km`
}
/** Una longitud de cauce en kilómetros: «620 metros», «3,6 km». */
export function kmDe(km: number): string {
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} metros`
  return `${(Math.round(km * 10) / 10).toLocaleString('es-CO', { maximumFractionDigits: 1 })} km`
}

/** Un cauce dentro de una frase: «el río Cauca», «la quebrada La Chorrera». */
export function enFrase(nombre: string): string {
  const n = nombreCauce(nombre)
  if (/^r[ií]o\s/i.test(n)) return `el ${n[0].toLowerCase()}${n.slice(1)}`
  if (/^quebrada\s/i.test(n)) {
    const resto = n.slice(n.indexOf(' ') + 1)
    return `la quebrada ${resto[0].toUpperCase()}${resto.slice(1)}`
  }
  return n
}
/** La misma frase, con la inicial en mayúscula (sin tocar el resto del topónimo). */
export function primeraMayus(frase: string): string {
  return frase.charAt(0).toUpperCase() + frase.slice(1)
}
/** Un cauce tras «llega»: «al río Palacé», «a la quebrada El Pambazo». */
export function aCauce(nombre: string): string {
  const f = enFrase(nombre)
  return f.startsWith('el ') ? `al ${f.slice(3)}` : f.startsWith('la ') ? `a la ${f.slice(3)}` : `a ${f}`
}

/** Varios elementos en una frase: «a, b y c». */
export function listaSimple(partes: string[]): string {
  if (partes.length <= 1) return partes.join('')
  return `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
}

/** Varios cauces en una frase: «el río Sucio, el río Cauca y el río Palacé». */
export function enLista(nombres: string[]): string {
  const partes = nombres.map(enFrase)
  if (partes.length <= 1) return partes.join('')
  return `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
}

/** Un número en palabras, para contar: «dos quebradas», «tres cauces». */
export function enPalabras(n: number): string {
  const palabras = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez']
  return n <= 10 ? palabras[n] : String(n)
}
