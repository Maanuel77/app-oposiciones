export type EtiquetaPregunta = 'FACIL' | 'MEDIO' | 'DIFICIL' | 'SIMULACRO';
export interface AnswerDraft {
  texto: string;
  esCorrecta: boolean;
}
export interface QuestionDraft {
  enunciado: string;
  etiqueta: EtiquetaPregunta;
  explicacion: string;
  respuestas: AnswerDraft[];
}
