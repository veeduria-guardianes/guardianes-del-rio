'use client'

/**
 * ANIMACIONES DE LAS CIFRAS — contadores que suben, barras que crecen y donas
 * que se llenan cuando entran en pantalla. Solo CSS y estado de React: ninguna
 * librería. Respetan `prefers-reduced-motion` (quedan fijas) y, al imprimir,
 * muestran el valor final (un dato que nunca se vio no sale en cero).
 *
 * El HTML ya trae los valores finales: quien no ejecuta JavaScript —y los
 * buscadores— lee lo mismo que verá el visitante.
 */
import { useEffect, useRef, useState } from 'react'

/** `true` la primera vez que el elemento entra en pantalla. */
function useEnPantalla<T extends Element>() {
  const ref = useRef<T>(null)
  const [enPantalla, setEnPantalla] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setEnPantalla(true)
      return
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setEnPantalla(true)
          observador.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observador.observe(el)
    return () => observador.disconnect()
  }, [])
  return { ref, enPantalla }
}

const reduceMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Cifra que sube desde cero hasta su valor cuando entra en pantalla.
 *  `evitar`: valores por los que no vale la pena pasar (se saltan un número). */
export function Contador({
  valor,
  prefijo = '',
  sufijo = '',
  evitar,
}: {
  valor: number
  prefijo?: string
  sufijo?: string
  evitar?: number[]
}) {
  const { ref, enPantalla } = useEnPantalla<HTMLSpanElement>()
  const [n, setN] = useState(valor)
  useEffect(() => {
    if (!enPantalla || valor === 0 || reduceMovimiento()) return
    const inicio = performance.now()
    const duracion = 1500
    let fotograma = 0
    const paso = (t: number) => {
      const p = Math.min(1, (t - inicio) / duracion)
      setN(valor * (1 - Math.pow(1 - p, 3)))
      if (p < 1) fotograma = requestAnimationFrame(paso)
    }
    setN(0)
    fotograma = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(fotograma)
  }, [enPantalla, valor])
  let entero = Math.round(n)
  if (evitar?.includes(entero) && n < valor) entero += 1
  return (
    <span ref={ref}>
      {prefijo}
      {entero.toLocaleString('es-CO')}
      {sufijo}
    </span>
  )
}

/** Barra horizontal que crece hasta su porcentaje cuando entra en pantalla. */
export function BarraQueCrece({
  pct,
  className = 'bg-ember',
  opacidad = 1,
}: {
  pct: number
  className?: string
  /** Intensidad del color, de 0 a 1. */
  opacidad?: number
}) {
  const { ref, enPantalla } = useEnPantalla<HTMLSpanElement>()
  const [ancho, setAncho] = useState(pct)
  useEffect(() => {
    if (!enPantalla || reduceMovimiento()) return
    setAncho(0)
    // dos fotogramas: el navegador necesita pintar el cero antes de transicionar
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAncho(pct)))
    return () => cancelAnimationFrame(id)
  }, [enPantalla, pct])
  useEffect(() => {
    const alImprimir = () => setAncho(pct)
    window.addEventListener('beforeprint', alImprimir)
    return () => window.removeEventListener('beforeprint', alImprimir)
  }, [pct])
  return (
    <span
      ref={ref}
      className={`block h-full rounded-full transition-[width] duration-[1300ms] ease-out motion-reduce:transition-none ${className}`}
      style={{ width: `${ancho}%`, opacity: opacidad }}
    />
  )
}

/** Dona que se llena hasta su porcentaje cuando entra en pantalla. El texto del centro va aparte. */
export function Dona({ pct, color, tamaño = 180 }: { pct: number; color: string; tamaño?: number }) {
  const { ref, enPantalla } = useEnPantalla<SVGSVGElement>()
  const [lleno, setLleno] = useState(pct)
  useEffect(() => {
    if (!enPantalla || reduceMovimiento()) return
    setLleno(0)
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setLleno(pct)))
    return () => cancelAnimationFrame(id)
  }, [enPantalla, pct])
  useEffect(() => {
    const alImprimir = () => setLleno(pct)
    window.addEventListener('beforeprint', alImprimir)
    return () => window.removeEventListener('beforeprint', alImprimir)
  }, [pct])
  const radio = 70
  const circunferencia = 2 * Math.PI * radio
  return (
    <svg
      ref={ref}
      width={tamaño}
      height={tamaño}
      viewBox="0 0 180 180"
      className="shrink-0"
      role="img"
      aria-label={`${pct} %`}
    >
      <circle cx="90" cy="90" r={radio} fill="none" stroke="#E6DCCB" strokeWidth="22" />
      <circle
        cx="90"
        cy="90"
        r={radio}
        fill="none"
        stroke={color}
        strokeWidth="22"
        strokeLinecap="round"
        strokeDasharray={circunferencia}
        strokeDashoffset={circunferencia * (1 - lleno / 100)}
        transform="rotate(-90 90 90)"
        className="transition-[stroke-dashoffset] duration-[1300ms] ease-out motion-reduce:transition-none"
      />
    </svg>
  )
}
