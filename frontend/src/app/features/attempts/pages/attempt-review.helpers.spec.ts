import { QuestionResult } from '../models/attempt-review.model';
import {
  answerState, formatDuracion, formatFechaHora, formatNota, formatPuntos, hasExplanation, percent, questionStatus,
} from './attempt-review.helpers';

const base: QuestionResult = {
  preguntaId: 1, enunciado: 'P', explicacion: null, puntuacion: 1, acertada: false, puntosObtenidos: 0,
  respuestas: [
    { id: 1, texto: 'A', esCorrecta: true, seleccionada: false },
    { id: 2, texto: 'B', esCorrecta: false, seleccionada: false },
  ],
};

describe('attempt-review.helpers', () => {
  it('distingue acierto, fallo y pregunta en blanco', () => {
    expect(questionStatus(base)).toBe('blank');
    const marcadaMal = { ...base, respuestas: [base.respuestas[0], { ...base.respuestas[1], seleccionada: true }] };
    expect(questionStatus(marcadaMal)).toBe('wrong');
    const marcadaBien = { ...base, acertada: true, respuestas: [{ ...base.respuestas[0], seleccionada: true }, base.respuestas[1]] };
    expect(questionStatus(marcadaBien)).toBe('correct');
  });

  it('una pregunta sin opciones cuenta como en blanco', () => {
    expect(questionStatus({ ...base, respuestas: [] })).toBe('blank');
  });

  it('clasifica cada opción por lo marcado y lo correcto', () => {
    expect(answerState({ id: 1, texto: '', esCorrecta: true, seleccionada: true })).toBe('hit');
    expect(answerState({ id: 1, texto: '', esCorrecta: false, seleccionada: true })).toBe('miss');
    expect(answerState({ id: 1, texto: '', esCorrecta: true, seleccionada: false })).toBe('missed');
    expect(answerState({ id: 1, texto: '', esCorrecta: false, seleccionada: false })).toBe('plain');
  });

  it('solo hay explicación si el texto no está vacío', () => {
    expect(hasExplanation({ ...base, explicacion: null })).toBe(false);
    expect(hasExplanation({ ...base, explicacion: '   ' })).toBe(false);
    expect(hasExplanation({ ...base, explicacion: 'Art. 137' })).toBe(true);
  });

  it('formatea la nota con dos decimales y coma', () => {
    expect(formatNota(7.33)).toBe('7,33');
    expect(formatNota(10)).toBe('10,00');
    expect(formatNota(0)).toBe('0,00');
  });

  it('formatea los puntos sin ceros de relleno', () => {
    expect(formatPuntos(16.5)).toBe('16,5');
    expect(formatPuntos(22)).toBe('22');
    expect(formatPuntos(3.75)).toBe('3,75');
  });

  it('formatea la duración en mm:ss o h:mm:ss', () => {
    expect(formatDuracion(1458)).toBe('24:18');
    expect(formatDuracion(59)).toBe('00:59');
    expect(formatDuracion(3725)).toBe('1:02:05');
    expect(formatDuracion(-5)).toBe('00:00');
    expect(formatDuracion(Number.NaN)).toBe('00:00');
  });

  it('formatea fecha y hora en la zona indicada y tolera fechas inválidas', () => {
    expect(formatFechaHora('2026-12-17T18:42:00Z', 'Europe/Madrid')).toBe('17/12/2026 · 19:42');
    expect(formatFechaHora('no-es-una-fecha')).toBe('');
  });

  it('calcula porcentajes sin dividir por cero', () => {
    expect(percent(5, 20)).toBe(25);
    expect(percent(5, 0)).toBe(0);
    expect(percent(30, 20)).toBe(100);
  });
});
