/**
 * Contrato de GET /api/stats/evolution (issue #20, ScoreEvolutionDto del backend).
 * Los BigDecimal llegan como `number` en JSON y el Instant como cadena ISO-8601.
 */
export interface ScorePoint {
  intentoId: number;
  testId: number;
  testNombre: string;
  /** Instante de entrega, ISO-8601 en UTC. */
  fecha: string;
  /** Nota sobre 10 calculada por el servidor. */
  notaSobreDiez: number;
}

export interface ScoreEvolution {
  /** Un punto por intento, ya en orden cronológico ascendente. */
  serie: ScorePoint[];
  /** null si no hay intentos (el backend lo emite explícito; se tolera también que falte). */
  notaMedia?: number | null;
  /** Nº de intentos entregados: un reintento cuenta como otro. */
  totalTestsCompletados: number;
  /** null si no hay intentos (ídem). */
  mejorNota?: number | null;
}
