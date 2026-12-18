export interface AnswerDraft {
  texto: string;
  esCorrecta: boolean;
}

export interface QuestionDraft {
  enunciado: string;
  puntuacion: number;
  explicacion: string;
  respuestas: AnswerDraft[];
}
