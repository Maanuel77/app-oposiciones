/** Contrato de GET /api/stats/by-tag; las etiquetas y notas corresponden al usuario autenticado. */
export interface TagPerformance {
  etiquetaId: number;
  etiquetaNombre: string;
  /** Media de notaSobreDiez de los intentos (redondeada a dos decimales en el servidor). */
  notaMedia: number;
  totalIntentos: number;
}
