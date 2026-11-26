/**
 * CRUCES POR EXPEDIENTE — lo que dicen los datos oficiales cruzados.
 *
 * Generado por documentos-proyecto/herramientas/cruce_pot.py el 2026-11-26.
 * Fuentes: shapefile ANM (corte 9-nov-2026) × POT Popayán (Acuerdo 006/2002);
 * IGAC y cuenca salen de lib/sobre-que-esta.json y lib/territorio-fichas.json.
 * El nombre de igac_clase se muestra con nombreClase() de lib/sobre-que-esta.ts.
 */

export type CruceDeExpediente = {
  /** % del área sobre vocación de protección (IGAC 2009). */
  igac_pct: number
  /** Clase IGAC dominante de esa protección (código, p. ej. «FPR»). */
  igac_clase: string | null
  /** % del área sobre protección del POT (Interés Ambiental, Acuerdo 006/2002). */
  pot_pct: number
  /** Clase del POT dominante de esa protección. */
  pot_clase: string | null
  /** Río de la cuenca principal. */
  rio_cuenca: string | null
  /** Cuántos de los 17 expedientes drenan a esa misma cuenca. */
  cuenca_compartida: number
}

export const CRUCES: Record<string, CruceDeExpediente> = {
  '503648': { igac_pct: 100.0, igac_clase: 'FPR', pot_pct: 25.9, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 0 },
  '506073': { igac_pct: 0.0, igac_clase: null, pot_pct: 52.2, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 3 },
  '510254': { igac_pct: 78.7, igac_clase: 'FPR', pot_pct: 86.3, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 0 },
  '511692': { igac_pct: 100.0, igac_clase: 'FPR', pot_pct: 26.2, pot_clase: 'Recuperación', rio_cuenca: 'Río Molino', cuenca_compartida: 4 },
  '512505': { igac_pct: 75.8, igac_clase: 'FPR', pot_pct: 90.7, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 0 },
  '513245': { igac_pct: 43.6, igac_clase: 'FPR', pot_pct: 80.7, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Molino', cuenca_compartida: 4 },
  '513383': { igac_pct: 0.0, igac_clase: null, pot_pct: 100.0, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 3 },
  'jit-10451': { igac_pct: 69.4, igac_clase: 'CRE', pot_pct: 0.7, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Sucio', cuenca_compartida: 1 },
  'kjs-15061': { igac_pct: 2.4, igac_clase: 'CRE', pot_pct: 20.5, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Palacé', cuenca_compartida: 4 },
  'kjs-15091': { igac_pct: 0.0, igac_clase: null, pot_pct: 24.8, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Palacé', cuenca_compartida: 4 },
  'lbj-11441': { igac_pct: 100.0, igac_clase: 'FPR', pot_pct: 73.5, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Molino', cuenca_compartida: 4 },
  'ldl-08441': { igac_pct: 12.3, igac_clase: 'FPR', pot_pct: 55.6, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 0 },
  'nhr-11131': { igac_pct: 80.6, igac_clase: 'CRE', pot_pct: 100.0, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Las Piedras', cuenca_compartida: 1 },
  'pjv-12071': { igac_pct: 7.6, igac_clase: 'FPR', pot_pct: 19.8, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Palacé', cuenca_compartida: 4 },
  'pka-12011': { igac_pct: 0.0, igac_clase: null, pot_pct: 96.1, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Gualímbio', cuenca_compartida: 2 },
  'ti5-09401': { igac_pct: 0.0, igac_clase: null, pot_pct: 100.0, pot_clase: 'Conservación Activa', rio_cuenca: null, cuenca_compartida: 1 },
  'tls-08101': { igac_pct: 100.0, igac_clase: 'FPR', pot_pct: 60.6, pot_clase: 'Conservación Activa', rio_cuenca: 'Río Molino', cuenca_compartida: 4 },
}
