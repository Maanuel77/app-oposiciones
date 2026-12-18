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

// Solo se recibe DESPUÉS de entregar. La pantalla de corrección detallada es la issue #18.
export interface AttemptResultDetail {
  id: number;
  testId: number;
  testNombre: string;
  fechaRealizacion: string;
  tiempoEmpleadoSegundos: number;
  puntuacionObtenida: number;
  puntuacionMaxima: number;
  notaSobreDiez: number;
  preguntas: unknown[];
}
