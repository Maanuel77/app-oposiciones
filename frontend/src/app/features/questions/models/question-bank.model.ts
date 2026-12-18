import { QuestionDraft, AnswerDraft } from './question.model';

export type QuestionType = 'UNICA' | 'MULTIPLE';

export interface AdminAnswer extends AnswerDraft {
  id: number;
}

export interface AdminQuestion extends Omit<QuestionDraft, 'explicacion'> {
  id: number;
  testId: number;
  explicacion: string | null;
  multirrespuesta: boolean;
  respuestas: AdminAnswer[];
}

export interface BankQuestion {
  id: number;
  testId: number;
  enunciado: string;
  puntuacion: number;
  multirrespuesta: boolean;
}

export interface QuestionBankPage {
  content: BankQuestion[];
  page: { number: number; size: number; totalElements: number; totalPages: number };
}
