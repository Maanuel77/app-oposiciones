import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScorePoint } from '../../models/score-evolution.model';
import { ScoreEvolutionLineChartComponent } from './score-evolution-line-chart.component';

const SERIE: ScorePoint[] = [
  { intentoId: 1, testId: 7, testNombre: 'Constitución', fecha: '2026-12-01T10:00:00Z', notaSobreDiez: 4 },
  { intentoId: 2, testId: 7, testNombre: 'Constitución', fecha: '2026-12-05T10:00:00Z', notaSobreDiez: 8 },
];

describe('ScoreEvolutionLineChartComponent', () => {
  let fixture: ComponentFixture<ScoreEvolutionLineChartComponent>;

  beforeEach(() => {
    // jsdom no implementa <canvas>: Chart.js avisa por consola, pero el componente no debe lanzar.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    fixture = TestBed.createComponent(ScoreEvolutionLineChartComponent);
    fixture.componentRef.setInput('serie', SERIE);
    fixture.detectChanges();
  });

  it('pinta un canvas accesible con el resumen de la serie', () => {
    const canvas = (fixture.nativeElement as HTMLElement).querySelector('canvas')!;
    expect(canvas).not.toBeNull();
    expect(canvas.getAttribute('role')).toBe('img');
    expect(canvas.getAttribute('aria-label')).toBe('Evolución de notas en 2 intentos: de 4 a 8 sobre 10.');
  });

  it('actualiza el resumen cuando cambia la serie', () => {
    fixture.componentRef.setInput('serie', [SERIE[1]]);
    fixture.detectChanges();
    const canvas = (fixture.nativeElement as HTMLElement).querySelector('canvas')!;
    expect(canvas.getAttribute('aria-label')).toBe('Evolución de notas en 1 intento: de 8 a 8 sobre 10.');
  });
});
