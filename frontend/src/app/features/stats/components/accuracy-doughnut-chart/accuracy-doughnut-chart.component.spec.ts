import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AccuracyBreakdown } from '../../models/accuracy-stats.model';
import { AccuracyStatsService } from '../../services/accuracy-stats.service';
import { AccuracyDoughnutChartComponent } from './accuracy-doughnut-chart.component';

const data: AccuracyBreakdown = {
  total: 4, aciertos: 2, fallos: 1, blancos: 1,
  porcentajeAciertos: 50, porcentajeFallos: 25, porcentajeBlancos: 25,
  simples: { total: 2, aciertos: 1, precision: 50 },
  multiples: { total: 2, aciertos: 1, precision: 50 },
};

describe('AccuracyDoughnutChartComponent', () => {
  const getAccuracy = vi.fn();

  beforeEach(() => {
    getAccuracy.mockReset();
    TestBed.configureTestingModule({
      imports: [AccuracyDoughnutChartComponent],
      providers: [{ provide: AccuracyStatsService, useValue: { getAccuracy } }],
    });
  });

  it('prepara las tres proporciones y la comparación', () => {
    getAccuracy.mockReturnValue(of(data));
    const fixture = TestBed.createComponent(AccuracyDoughnutChartComponent);
    fixture.componentInstance.ngOnInit();
    expect(fixture.componentInstance.chartData().datasets[0].data).toEqual([2, 1, 1]);
    expect(fixture.componentInstance.stats()?.multiples.precision).toBe(50);
  });

  it('muestra el estado vacío', () => {
    getAccuracy.mockReturnValue(of({ ...data, total: 0 }));
    const fixture = TestBed.createComponent(AccuracyDoughnutChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aún no hay respuestas');
  });

  it('permite reintentar tras un error', () => {
    getAccuracy.mockReturnValueOnce(throwError(() => new Error('Error'))).mockReturnValueOnce(of(data));
    const fixture = TestBed.createComponent(AccuracyDoughnutChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se pudieron cargar');
    fixture.componentInstance.load();
    expect(fixture.componentInstance.stats()).toEqual(data);
    expect(fixture.componentInstance.error()).toBe(false);
  });
});
