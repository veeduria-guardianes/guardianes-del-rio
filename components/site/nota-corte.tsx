/**
 * NOTA DE CORTE — la línea estándar al pie de los bloques con cifras
 * (asesoría jurídica preventiva, rec. 3): corte de los datos, quién hizo
 * el cálculo y carácter aproximado de las medidas. Una sola línea y
 * siempre con la misma fórmula, para que nadie discuta redondeos ni
 * cortes distintos. La fuente específica va aparte, en el bloque.
 */
export function NotaCorte({
  corte,
  calculo = 'Cálculo propio de la veeduría, noviembre de 2026',
  cierre = 'Las hectáreas, porcentajes y distancias son cifras aproximadas y redondeadas.',
}: {
  corte: string
  calculo?: string
  /** La última frase. Solo se cambia cuando el bloque no mide hectáreas, porcentajes
   *  ni distancias (p. ej. un recuento exacto), para no prometer redondeos que no hubo. */
  cierre?: string
}) {
  return (
    <p className="text-xs leading-relaxed text-ink-soft">
      Corte de datos: {corte} · {calculo} · {cierre}
    </p>
  )
}
