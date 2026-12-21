import { ScorePoint } from '../../models/score-evolution.model';
import { buildLineData, buildLineOptions, describeSerie } from './score-evolution-chart.helpers';

const SERIE: ScorePoint[] = [
  { intentoId: 1, testId: 7, testNombre: 'Constitución', fecha: '2026-12-01T10:00:00Z', notaSobreDiez: 2 },
  { intentoId: 2, testId: 7, testNombre: 'Constitución', fecha: '2026-12-05T10:00:00Z', notaSobreDiez: 6.5 },
  { intentoId: 3, testId: 8, testNombre: 'Régimen Local', fecha: '2026-12-10T10:00:00Z', notaSobreDiez: 9 },
];

describe('score-evolution-chart.helpers', () => {
  it('conserva el orden y los valores de la serie del servidor, sin recalcular', () => {
    const data = buildLineData(SERIE);
    expect(data.datasets).toHaveLength(1);
    expect(data.datasets[0].data).toEqual([2, 6.5, 9]);
    expect(data.labels).toHaveLength(3);
  });

  it('con la serie vacía genera un gráfico sin puntos', () => {
    const data = buildLineData([]);
    expect(data.datasets[0].data).toEqual([]);
    expect(data.labels).toEqual([]);
  });

  it('fija la escala del eje Y entre 0 y 10', () => {
    const options = buildLineOptions(SERIE)!;
    expect(options.scales!['y']!.min).toBe(0);
    expect(options.scales!['y']!.max).toBe(10);
  });

  it('el tooltip muestra el test del intento señalado', () => {
    const callbacks = buildLineOptions(SERIE)!.plugins!.tooltip!.callbacks!;
    const items = [{ dataIndex: 2, parsed: { y: 9 } }] as never;
    expect((callbacks.title as (i: never) => string)(items)).toBe('Régimen Local');
    expect((callbacks.label as (i: never) => string)(items[0] as never)).toBe('Nota: 9');
  });

  it('describe la serie para lectores de pantalla', () => {
    expect(describeSerie(SERIE)).toBe('Evolución de notas en 3 intentos: de 2 a 9 sobre 10.');
    expect(describeSerie([])).toContain('Sin intentos');
  });
});
