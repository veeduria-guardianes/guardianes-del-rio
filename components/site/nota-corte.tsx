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
}: {
  corte: string
  calculo?: string
}) {
  return (
    <p className="text-xs leading-relaxed text-ink-soft">
      Corte de datos: {corte} · {calculo} · Las hectáreas, porcentajes y distancias son
      cifras aproximadas y redondeadas.
    </p>
  )
}
