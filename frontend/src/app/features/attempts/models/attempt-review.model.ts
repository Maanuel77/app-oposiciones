// PROVISIONAL (issue #18, fase 1). Refleja AttemptResultDetailDto tal como lo propone la PR #40 (issue #17,
// aún en borrador). No es el contrato definitivo: cuando #17 llegue a develop, estos tipos se sustituyen por
// los de `attempt.model.ts` (hoy su `preguntas` es `unknown[]`) y este archivo se elimina.
// Los BigDecimal del backend llegan como `number` en JSON y el Instant como cadena ISO-8601.

export interface AnswerResult {
  id: number;
  texto: string;
  esCorrecta: boolean;
  seleccionada: boolean;
}

export interface QuestionResult {
  preguntaId: number;
  enunciado: string;
  /** Puede ser null o vacía: la pregunta no está obligada a tener explicación. */
  explicacion: string | null;
  puntuacion: number;
  acertada: boolean;
  puntosObtenidos: number;
  respuestas: AnswerResult[];
}

export interface AttemptResultDetail {
  id: number;
  testId: number;
  testNombre: string;
  fechaRealizacion: string;
  tiempoEmpleadoSegundos: number;
  puntuacionObtenida: number;
  puntuacionMaxima: number;
  notaSobreDiez: number;
  preguntas: QuestionResult[];
}
