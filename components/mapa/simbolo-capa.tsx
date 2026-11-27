/**
 * SÍMBOLO DE UNA CAPA — el mismo dibujo que la capa en el mapa, para leyendas.
 *
 * Que la leyenda muestre EXACTAMENTE lo que pinta el mapa (color, trama y
 * estilo de línea) es lo que permite saber cuál es cuál sin adivinar. Lo usan
 * la lista de capas de las fichas, la leyenda de /mapa y las tarjetas de
 * /vocacion. Los colores salen del registro único (lib/capas.ts) y las tramas
 * son las mismas de components/mapa/tramas.tsx.
 *
 * No usa estado ni efectos: sirve en componentes de servidor.
 */
import { CAPA_DE, tieneTrama, trazoDe, type Capa, type IdCapa } from '@/lib/capas'

const ANCHO = 58
const ALTO = 34

function definiciones(capa: Capa) {
  const id = `simbolo-${capa.id}`
  const o = capa.oscuro
  switch (capa.estilo) {
    case 'rayas':
      return (
        <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 9 L9 0" stroke={o} strokeWidth="1.7" opacity="0.5" />
        </pattern>
      )
    case 'ondas':
      return (
        <pattern id={id} width="14" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5 Q3.5 0.5 7 4.5 T14 4.5" fill="none" stroke={o} strokeWidth="1.4" opacity="0.6" />
        </pattern>
      )
    case 'cuadricula':
      return (
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0 H10 M0 0 V10" stroke={o} strokeWidth="1" opacity="0.55" />
        </pattern>
      )
    case 'surcos':
      return (
        <pattern id={id} width="10" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 1 H10" stroke={o} strokeWidth="1.4" opacity="0.45" />
        </pattern>
      )
    case 'cruces':
      return (
        <pattern id={id} width="11" height="11" patternUnits="userSpaceOnUse">
          <path d="M0 11 L11 0 M0 0 L11 11" stroke={o} strokeWidth="1.3" opacity="0.4" />
        </pattern>
      )
    case 'puntos':
      return (
        <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M2.4 4 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0" fill={o} opacity="0.5" />
        </pattern>
      )
    default:
      return (
        <pattern id={id} width={capa.id === 'area-interes' ? 10 : 12} height={capa.id === 'area-interes' ? 10 : 12} patternUnits="userSpaceOnUse">
          <path
            d={capa.id === 'area-interes' ? 'M0 0 H10 V10' : 'M0 12 L12 0'}
            stroke={capa.color}
            strokeWidth={capa.id === 'area-interes' ? 1.3 : 2}
            opacity="0.3"
          />
        </pattern>
      )
  }
}

function dibujo(capa: Capa) {
  const { dashArray, weight, lineCap } = trazoDe(capa)
  const trazo = {
    stroke: capa.color,
    strokeWidth: weight,
    strokeDasharray: dashArray as string | undefined,
    strokeLinecap: lineCap,
  }
  switch (capa.id) {
    case 'poligono':
      return (
        <>
          <line x1="3" y1={ALTO / 2} x2={ANCHO - 3} y2={ALTO / 2} stroke="#FFFDF8" strokeWidth="9" />
          <line x1="3" y1={ALTO / 2} x2={ANCHO - 3} y2={ALTO / 2} stroke={capa.color} strokeWidth="4" />
        </>
      )
    case 'ubicacion':
      return (
        <>
          <circle cx={ANCHO / 2} cy={ALTO / 2} r="9" stroke="#FFFDF8" strokeWidth="3" fill={capa.oscuro} />
          <circle cx={ANCHO / 2} cy={ALTO / 2} r="5" fill="#FFFDF8" />
        </>
      )
    case 'acueducto':
      return (
        <circle
          cx={ANCHO / 2}
          cy={ALTO / 2}
          r="14"
          fill={capa.color}
          fillOpacity="0.22"
          stroke={capa.oscuro}
          strokeWidth="2"
          strokeDasharray="5 4"
        />
      )
    case 'anillos':
      return (
        <>
          {[7, 12].map((r) => (
            <circle
              key={r}
              cx={ANCHO / 2}
              cy={ALTO / 2}
              r={r}
              fill="none"
              stroke={capa.color}
              strokeWidth="1.8"
              strokeDasharray="0.1 5"
              strokeLinecap="round"
            />
          ))}
        </>
      )
    default:
      break
  }
  if (capa.tipo === 'linea') {
    const rayada = capa.id === 'reserva' || capa.id === 'area-interes'
    return (
      <>
        {rayada && <rect x="1" y="1" width={ANCHO - 2} height={ALTO - 2} fill={`url(#simbolo-${capa.id})`} />}
        <line x1="2" y1={ALTO / 2} x2={ANCHO - 2} y2={ALTO / 2} {...trazo} strokeWidth={capa.id === 'reserva' ? 3.4 : trazo.strokeWidth} />
      </>
    )
  }
  // áreas: relleno claro + trama + borde. Las de referencia casi no rellenan
  // (opacidadRelleno) y llevan un filete claro bajo el borde (halo), igual que
  // en el mapa; con filete el dibujo se mete hacia dentro para que no se corte.
  const m = capa.halo ? 3.4 : 0.7
  const w = ANCHO - 2 * m
  const h = ALTO - 2 * m
  const borde =
    capa.estilo === 'punteado'
      ? { stroke: capa.color, strokeWidth: 1.8, strokeDasharray: '2 4' }
      : { stroke: capa.oscuro, strokeWidth: capa.halo ? 2 : 1.4 }
  return (
    <>
      <defs>
        <clipPath id={`recorte-${capa.id}`}>
          <rect x={m} y={m} width={w} height={h} rx="2" />
        </clipPath>
      </defs>
      <g clipPath={`url(#recorte-${capa.id})`}>
        <rect x={m} y={m} width={w} height={h} fill={capa.relleno ?? capa.color} fillOpacity={capa.opacidadRelleno ?? 1} />
        {tieneTrama(capa) && <rect x={m} y={m} width={w} height={h} fill={`url(#simbolo-${capa.id})`} />}
      </g>
      {capa.halo && <rect x={m} y={m} width={w} height={h} rx="2" fill="none" stroke="#FFFDF8" strokeWidth="5" />}
      <rect x={m} y={m} width={w} height={h} rx="2" fill="none" {...borde} />
    </>
  )
}

export function SimboloCapa({ capa, className }: { capa: Capa | IdCapa; className?: string }) {
  const c = typeof capa === 'string' ? CAPA_DE[capa] : capa
  return (
    <svg
      width={ANCHO}
      height={ALTO}
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      className={`shrink-0 ${className ?? ''}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>{(tieneTrama(c) || c.id === 'reserva' || c.id === 'area-interes') && definiciones(c)}</defs>
      {dibujo(c)}
    </svg>
  )
}
