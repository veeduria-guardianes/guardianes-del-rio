/**
 * Datos editables de campaña — los actualiza el equipo de la veeduría
 * directamente en este archivo y hacen push (el sitio se refresca solo).
 */

/** Derechos de petición radicados por la comunidad (actualización manual).
 *  Solo el número agregado: nunca nombres ni datos individuales. */
export const peticionesRadicadas = 0

/** Fecha de la última actualización de este contador (visible en la web). */
export const peticionesActualizadas = 'noviembre de 2026'

/** Indicador para el tablero «El agua en cifras» de /datos (cuando exista).
 *  Verificado contra el GeoJSON de zonificación. */
export const indicadorVocacion = {
  cifra: '0 hectáreas',
  etiqueta:
    'de vocación minera en todo el Cauca según la zonificación oficial de tierras — frente al 61 % con vocación de protección',
  fuente: 'IGAC, Zonificación de Tierras, 2009',
  estado: 'verificado' as const,
}
