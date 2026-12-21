// Contrato de la issue #17. QuestionExamDto/AnswerExamDto reflejan el contrato de Miguel (#13, ya en develop):
// el examen NUNCA trae `esCorrecta` (D-03).

export interface AnswerExam {
  id: number;
  texto: string;
}

export interface QuestionExam {
  id: number;
  enunciado: string;
  puntuacion: number;
  multirrespuesta: boolean;
  respuestas: AnswerExam[];
}

export interface SelectedAnswers {
  preguntaId: number;
  respuestaIds: number[];
}

export interface SubmitAttemptRequest {
  tiempoEmpleadoSegundos: number;
  selecciones: SelectedAnswers[];
}

// Contrato de AttemptResultDetailDto (backend, #17 y #18). Solo se recibe DESPUÉS de entregar el examen: por eso
// incluye `esCorrecta`. Los BigDecimal del backend llegan como `number` en JSON y el Instant como cadena ISO-8601.
// POST /api/tests/{id}/attempts y GET /api/attempts/{id} devuelven este mismo contrato.

export interface AnswerResult {
  id: number;
  texto: string;
  esCorrecta: boolean;
  seleccionada: boolean;
}

export interface QuestionResult {
  preguntaId: number;
  enunciado: string;
  /** Puede ser null, vacía u omitida (el backend no serializa los null): la pregunta no está obligada a tener explicación. */
  explicacion?: string | null;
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
