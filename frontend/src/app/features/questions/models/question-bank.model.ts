import { QuestionDraft, AnswerDraft, EtiquetaPregunta } from './question.model';
export interface AdminAnswer extends AnswerDraft { id: number }
export interface AdminQuestion extends Omit<QuestionDraft, 'explicacion'> {
  id: number;
  explicacion: string | null;
  multirrespuesta: boolean;
  respuestas: AdminAnswer[];
}
export interface BankQuestion {
  id: number;
  enunciado: string;
  etiqueta: EtiquetaPregunta;
  multirrespuesta: boolean;
}
export interface TestQuestion {
  pregunta: AdminQuestion;
  puntuacion: number;
  orden: number;
}
export interface QuestionBankPage {
  content: BankQuestion[];
  page: { number: number; size: number; totalElements: number; totalPages: number };
}
