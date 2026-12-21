import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { TagPerformance } from '../../models/tag-performance.model';
import { TagStatsService } from '../../services/tag-stats.service';
import { TagPerformanceRadarChartComponent } from './tag-performance-radar-chart.component';

const DATA: TagPerformance[] = [
  { etiquetaId: 1, etiquetaNombre: 'Constitución', notaMedia: 7.5, totalIntentos: 2 },
  { etiquetaId: 2, etiquetaNombre: 'Procedimiento', notaMedia: 4, totalIntentos: 1 },
];

describe('TagPerformanceRadarChartComponent', () => {
  let fixture: ComponentFixture<TagPerformanceRadarChartComponent>;
  const getByTag = vi.fn();

  beforeEach(() => {
    getByTag.mockReset();
    TestBed.configureTestingModule({
      imports: [TagPerformanceRadarChartComponent],
      providers: [{ provide: TagStatsService, useValue: { getByTag } }],
    });
  });

  it('muestra la carga y luego el gráfico y los intentos por etiqueta', () => {
    const response = new Subject<TagPerformance[]>();
    getByTag.mockReturnValue(response.asObservable());
    fixture = TestBed.createComponent(TagPerformanceRadarChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cargando rendimiento por etiqueta');
    response.next(DATA);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Constitución');
    expect(fixture.nativeElement.textContent).toContain('2 intentos');
    expect(fixture.nativeElement.querySelector('canvas')).not.toBeNull();
    expect(fixture.componentInstance.chartData().datasets[0].data).toEqual([7.5, 4]);
    expect(fixture.componentInstance.chartOptions.indexAxis).toBe('y');
  });

  it('muestra estado vacío sin crear un gráfico vacío', () => {
    getByTag.mockReturnValue(of([]));
    fixture = TestBed.createComponent(TagPerformanceRadarChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aún no hay intentos');
    expect(fixture.nativeElement.querySelector('canvas')).toBeNull();
  });

  it('muestra error y permite reintentar', () => {
    getByTag.mockReturnValueOnce(throwError(() => new Error('offline'))).mockReturnValueOnce(of(DATA));
    fixture = TestBed.createComponent(TagPerformanceRadarChartComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se pudo cargar');
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('canvas')).not.toBeNull();
    expect(fixture.componentInstance.error()).toBe(false);
  });
});
