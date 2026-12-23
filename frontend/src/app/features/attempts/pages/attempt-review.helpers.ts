import { AnswerResult, QuestionResult } from '../models/attempt.model';

/** Estado de una pregunta en la corrección. El backend solo envía `acertada`; «en blanco» se deduce. */
export type QuestionStatus = 'correct' | 'wrong' | 'blank';

/** Estado de una opción según lo que marcó el alumno y lo que era correcto. */
export type AnswerState = 'hit' | 'miss' | 'missed' | 'plain';

/** Nota mínima para aprobar, sobre 10. Solo se usa para pintar «Aprobado» o «Suspenso». */
export const NOTA_APROBADO = 5;

export function esAprobado(nota: number): boolean {
  return nota >= NOTA_APROBADO;
}

export function questionStatus(question: QuestionResult): QuestionStatus {
  if (question.respuestas.every((answer) => !answer.seleccionada)) return 'blank';
  return question.acertada ? 'correct' : 'wrong';
}

/**
 * hit    = marcada y correcta
 * miss   = marcada e incorrecta
 * missed = correcta que el alumno no marcó
 * plain  = incorrecta y no marcada (sin etiqueta)
 */
export function answerState(answer: AnswerResult): AnswerState {
  if (answer.seleccionada) return answer.esCorrecta ? 'hit' : 'miss';
  return answer.esCorrecta ? 'missed' : 'plain';
}

export function hasExplanation(question: QuestionResult): boolean {
  return !!question.explicacion && question.explicacion.trim().length > 0;
}

const nota = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const puntos = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** 7.325 → «7,33» (siempre dos decimales, coma decimal). */
export function formatNota(value: number): string {
  return nota.format(value);
}

/** 16.5 → «16,5» · 22 → «22» (sin ceros de relleno). */
export function formatPuntos(value: number): string {
  return puntos.format(value);
}

/** 1458 → «24:18» · 3725 → «1:02:05». Segundos negativos o no finitos se tratan como 0. */
export function formatDuracion(totalSeconds: number): string {
  const seconds = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const two = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}

/** «17/12/2026 · 19:42» en la zona horaria indicada (por defecto, la del navegador). Vacío si la fecha no es válida. */
export function formatFechaHora(iso: string, timeZone?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('es-ES', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone,
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('day')}/${get('month')}/${get('year')} · ${get('hour')}:${get('minute')}`;
}

/** Porcentaje 0–100 de `part` sobre `total`; 0 si el total no es positivo (test con 0 puntos, P-04). */
export function percent(part: number, total: number): number {
  return total > 0 ? Math.min(100, Math.max(0, (part / total) * 100)) : 0;
}
