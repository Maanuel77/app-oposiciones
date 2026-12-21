import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ActivityStatsService } from '../../services/activity-stats.service';
import { ActivityBarChartComponent } from './activity-bar-chart.component';

describe('ActivityBarChartComponent', () => {
  const getActivity = vi.fn();
  beforeEach(() => {
    getActivity.mockReset();
    TestBed.configureTestingModule({
      imports: [ActivityBarChartComponent],
      providers: [{ provide: ActivityStatsService, useValue: { getActivity } }],
    });
  });

  it('muestra el estado vacío', () => {
    getActivity.mockReturnValue(of({ serie: [], racha: { dias: 0 } }));
    const fixture = TestBed.createComponent(ActivityBarChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aún no hay tests realizados');
    expect(fixture.nativeElement.querySelector('canvas')).toBeNull();
  });

  it('carga barras con las fechas y cantidades recibidas', () => {
    getActivity.mockReturnValue(of({
      serie: [{ fecha: '2026-12-20', total: 2 }, { fecha: '2026-12-21', total: 1 }],
      racha: { dias: 2 },
    }));
    const fixture = TestBed.createComponent(ActivityBarChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('canvas')).not.toBeNull();
    expect(fixture.componentInstance.chartData().labels).toEqual(['Dom', 'Lun']);
    expect(fixture.componentInstance.chartData().datasets[0].data).toEqual([2, 1]);
  });

  it('muestra el problema y permite reintentar', () => {
    getActivity.mockReturnValueOnce(throwError(() => new HttpErrorResponse({
      status: 500, error: { detail: 'Error de actividad' },
    }))).mockReturnValueOnce(of({ serie: [], racha: { dias: 0 } }));
    const fixture = TestBed.createComponent(ActivityBarChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Error de actividad');
    fixture.componentInstance.load();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aún no hay tests realizados');
  });
});
