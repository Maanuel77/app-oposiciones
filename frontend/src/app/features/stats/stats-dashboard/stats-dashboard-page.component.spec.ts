import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AccuracyBreakdown } from '../models/accuracy-stats.model';
import { ScoreEvolution } from '../models/score-evolution.model';
import { StatsDashboardPageComponent } from './stats-dashboard-page.component';

const URL = `${environment.apiUrl}/stats/evolution`;
const ACC_URL = `${environment.apiUrl}/stats/accuracy`;
const TAG_URL = `${environment.apiUrl}/stats/by-tag`;
const ACTIVITY_URL = `${environment.apiUrl}/stats/activity?dias=7`;

const CON_DATOS: ScoreEvolution = {
  serie: [
    { intentoId: 1, testId: 7, testNombre: 'Constitución', fecha: '2026-12-01T10:00:00Z', notaSobreDiez: 4 },
    { intentoId: 2, testId: 7, testNombre: 'Constitución', fecha: '2026-12-05T10:00:00Z', notaSobreDiez: 9.5 },
  ],
  notaMedia: 6.75,
  totalTestsCompletados: 2,
  mejorNota: 9.5,
};
const PRECISION: AccuracyBreakdown = {
  total: 4, aciertos: 2, fallos: 1, blancos: 1,
  porcentajeAciertos: 50, porcentajeFallos: 25, porcentajeBlancos: 25,
  simples: { total: 2, aciertos: 1, precision: 50 },
  multiples: { total: 2, aciertos: 1, precision: 50 },
};
const PRECISION_VACIA: AccuracyBreakdown = {
  total: 0, aciertos: 0, fallos: 0, blancos: 0,
  porcentajeAciertos: 0, porcentajeFallos: 0, porcentajeBlancos: 0,
  simples: { total: 0, aciertos: 0, precision: 0 },
  multiples: { total: 0, aciertos: 0, precision: 0 },
};
const VACIO: ScoreEvolution = { serie: [], notaMedia: null, totalTestsCompletados: 0, mejorNota: null };
const ACTIVIDAD = {
  serie: [{ fecha: '2026-12-20', total: 2 }, { fecha: '2026-12-21', total: 1 }],
  racha: { dias: 2 },
};

describe('StatsDashboardPageComponent', () => {
  let fixture: ComponentFixture<StatsDashboardPageComponent>;
  let http: HttpTestingController;

  const el = () => fixture.nativeElement as HTMLElement;
  const text = (testId: string) => el().querySelector(`[data-testid=${testId}]`)?.textContent?.replace(/\s+/g, ' ').trim();

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      imports: [StatsDashboardPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(StatsDashboardPageComponent);
    fixture.detectChanges();
  });

  /** Responde a las dos peticiones del dashboard; `null` en un argumento significa «error 500». */
  function respond(ev: ScoreEvolution | null, acc: AccuracyBreakdown | null = PRECISION) {
    const fail = { status: 500, statusText: 'Server Error' };
    const evReq = http.expectOne(URL);
    ev ? evReq.flush(ev) : evReq.flush({ title: 'Error' }, fail);
    const accReq = http.expectOne(ACC_URL);
    acc ? accReq.flush(acc) : accReq.flush({ title: 'Error' }, fail);
    http.expectOne(TAG_URL).flush([{ etiquetaId: 1, etiquetaNombre: 'Constitución', notaMedia: 7.5, totalIntentos: 2 }]);
    http.expectOne(ACTIVITY_URL).flush(ACTIVIDAD);
    fixture.detectChanges();
  }

  afterEach(() => http.verify());

  const slot = (id: string) => el().querySelector(`#${id}`)!;

  it('muestra el estado de carga mientras espera y ya pinta los cuatro espacios', () => {
    expect(el().textContent).toContain('Cargando estadísticas');
    expect(el().querySelectorAll('section.slot')).toHaveLength(4);
    respond(CON_DATOS);
  });

  it('con datos muestra las tarjetas, el gráfico de líneas y el de precisión, cada uno en su espacio', () => {
    respond(CON_DATOS);

    expect(text('kpi-media')).toContain('6,75');
    expect(text('kpi-mejor')).toContain('9,5');
    expect(text('kpi-total')).toContain('2');
    expect(slot('slot-evolution').querySelector('app-score-evolution-line-chart canvas')).not.toBeNull();
    expect(slot('slot-accuracy').querySelector('app-accuracy-doughnut-chart canvas')).not.toBeNull();
    expect(el().querySelector('[data-testid=evolution-empty]')).toBeNull();
  });

  it('sin intentos muestra el estado vacío con enlace al catálogo y sin gráfico de líneas', () => {
    respond(VACIO, PRECISION_VACIA);

    expect(text('evolution-empty')).toContain('Aún no has completado ningún test');
    expect(el().querySelector('[data-testid=evolution-empty] a')?.getAttribute('href')).toBe('/tests');
    expect(el().querySelector('app-score-evolution-line-chart')).toBeNull();
    expect(text('kpi-media')).toContain('—');
    expect(text('kpi-mejor')).toContain('—');
    expect(text('kpi-total')).toContain('0');
  });

  it('si el servidor omite notaMedia y mejorNota también muestra «—», no un hueco', () => {
    http.expectOne(URL).flush({ serie: [], totalTestsCompletados: 0 });
    http.expectOne(ACC_URL).flush(PRECISION_VACIA);
    http.expectOne(TAG_URL).flush([]);
    http.expectOne(ACTIVITY_URL).flush(ACTIVIDAD);
    fixture.detectChanges();

    expect(text('kpi-media')).toContain('—');
    expect(text('kpi-mejor')).toContain('—');
  });

  it('integra actividad sin una tarjeta ni un título duplicados y conserva las demás gráficas', () => {
    respond(CON_DATOS);

    expect(slot('slot-activity').querySelector('app-activity-bar-chart canvas')).not.toBeNull();
    expect(slot('slot-activity').querySelector('.activity-card')).toBeNull();
    expect(slot('slot-activity').querySelectorAll('h2, h5, .card-title')).toHaveLength(1);
    expect(slot('slot-tags').querySelector('app-tag-performance-radar-chart canvas')).not.toBeNull();
    expect(slot('slot-accuracy').querySelector('[data-testid=slot-pending]')).toBeNull();
    expect(el().querySelectorAll('canvas')).toHaveLength(4);
  });

  it('un error en la evolución no oculta la gráfica de precisión y permite reintentar', () => {
    respond(null, PRECISION);

    expect(slot('slot-evolution').querySelector('[role=alert]')?.textContent).toContain('No se pudieron cargar');
    expect(el().querySelector('.kpis')).toBeNull();
    expect(slot('slot-accuracy').querySelector('canvas')).not.toBeNull();
    expect(slot('slot-accuracy').querySelector('[role=alert]')).toBeNull();
    expect(el().querySelectorAll('section.slot')).toHaveLength(4);

    slot('slot-evolution').querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();
    http.expectOne(URL).flush(CON_DATOS);
    fixture.detectChanges();

    expect(slot('slot-evolution').querySelector('[role=alert]')).toBeNull();
    expect(text('kpi-total')).toContain('2');
  });

  it('un error en la precisión no oculta la gráfica de evolución ni las tarjetas', () => {
    respond(CON_DATOS, null);

    expect(slot('slot-accuracy').querySelector('[role=alert]')?.textContent).toContain('No se pudieron cargar');
    expect(slot('slot-evolution').querySelector('canvas')).not.toBeNull();
    expect(slot('slot-evolution').querySelector('[role=alert]')).toBeNull();
    expect(text('kpi-total')).toContain('2');
  });

  it('el estado vacío de una gráfica no afecta a la otra', () => {
    // Sin respuestas registradas pero con intentos en la serie, y al revés.
    respond(CON_DATOS, PRECISION_VACIA);
    expect(slot('slot-accuracy').textContent).toContain('Aún no hay respuestas registradas');
    expect(slot('slot-accuracy').querySelector('canvas')).toBeNull();
    expect(slot('slot-evolution').querySelector('canvas')).not.toBeNull();
  });

  it('la precisión con datos se mantiene aunque la evolución esté vacía', () => {
    respond(VACIO, PRECISION);
    expect(text('evolution-empty')).toContain('Aún no has completado ningún test');
    expect(slot('slot-accuracy').querySelector('canvas')).not.toBeNull();
  });
});
