import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttemptResultDetail } from '../models/attempt-review.model';
import { MOCK_ATTEMPT, attemptWithQuestions } from '../testing/attempt-review.mock';
import { AttemptReviewPageComponent, REVIEW_PAGE_SIZE } from './attempt-review-page.component';

// Todas las pruebas usan DATOS SIMULADOS (testing/attempt-review.mock.ts): no hay llamada al backend.
describe('AttemptReviewPageComponent (datos simulados)', () => {
  let fixture: ComponentFixture<AttemptReviewPageComponent>;
  let root: HTMLElement;

  function render(result: AttemptResultDetail): void {
    fixture = TestBed.createComponent(AttemptReviewPageComponent);
    fixture.componentRef.setInput('result', result);
    fixture.detectChanges();
    root = fixture.nativeElement;
  }
  const text = (selector: string) => root.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const cards = () => Array.from(root.querySelectorAll<HTMLElement>('.question'));
  const click = (label: string) => {
    Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.includes(label))!.click();
    fixture.detectChanges();
  };

  beforeEach(() => TestBed.configureTestingModule({ imports: [AttemptReviewPageComponent], providers: [provideRouter([])] }));

  it('muestra nota sobre 10, puntos obtenidos y máximos, tiempo y número de preguntas', () => {
    render(MOCK_ATTEMPT);
    expect(text('.score')).toBe('5,63 / 10');
    expect(root.querySelector('.score')?.getAttribute('aria-label')).toBe('Nota 5,63 sobre 10');
    expect(text('.points')).toBe('4,5 / 8');
    expect(text('.time')).toBe('24:18');
    expect(text('.total')).toBe('6');
    expect(text('.score-test')).toBe('Constitución y Régimen Local');
    expect(text('.score-date')).toMatch(/^Entregado el \d{2}\/\d{2}\/\d{4} · \d{2}:\d{2}$/);
  });

  it('cuenta aciertos, fallos y preguntas en blanco', () => {
    render(MOCK_ATTEMPT);
    expect(Array.from(root.querySelectorAll('.legend li')).map((li) => li.textContent?.replace(/\s+/g, ' ').trim()))
      .toEqual(['✓ 3 aciertos', '✕ 2 fallos', '— 1 en blanco']);
    expect(root.querySelector('.bar')?.getAttribute('aria-label')).toBe('3 aciertos, 2 fallos y 1 en blanco');
    expect(Array.from(root.querySelectorAll('.filters button')).map((b) => b.textContent?.replace(/\s+/g, ' ').trim()))
      .toEqual(['Todas 6', 'Aciertos 3', 'Fallos 2', 'En blanco 1']);
  });

  it('distingue acierto, fallo y en blanco con texto, no solo con color', () => {
    render(MOCK_ATTEMPT);
    const badges = cards().map((card) => card.querySelector('.badge')?.textContent?.replace(/\s+/g, ' ').trim());
    expect(badges).toEqual(['✓ Acierto', '✕ Fallo', '— En blanco', '✓ Acierto', '✕ Fallo', '✓ Acierto']);
    expect(cards()[0].querySelector('.pts')?.textContent?.trim()).toBe('+1 / 1 pt');
    expect(cards()[1].querySelector('.pts')?.textContent?.trim()).toBe('0 / 1,5 pts');
    expect(cards()[3].querySelector('.pts')?.textContent?.trim()).toBe('+1,5 / 1,5 pts');
  });

  it('etiqueta cada opción: tu respuesta, no marcada, correcta e incorrecta', () => {
    render(MOCK_ATTEMPT);
    const answers = Array.from(cards()[1].querySelectorAll<HTMLElement>('.answer'))
      .map((a) => [a.querySelector('.text')?.textContent, Array.from(a.querySelectorAll('.tag')).map((t) => t.textContent)]);
    expect(answers).toEqual([
      ['El Alcalde', ['Tu respuesta', 'Correcta']],
      ['Los Tenientes de Alcalde', ['No marcada', 'Correcta']],
      ['El Pleno', ['Tu respuesta', 'Correcta']],
      ['La Junta de Gobierno Local', ['Tu respuesta', 'Incorrecta']],
    ]);
    // Opción incorrecta y no marcada: sin etiquetas.
    expect(cards()[0].querySelectorAll('.answer')[1].querySelectorAll('.tag').length).toBe(0);
  });

  it('en una pregunta en blanco avisa de que no se marcó nada', () => {
    render(MOCK_ATTEMPT);
    expect(cards()[2].querySelector('.blank-note')?.textContent).toContain('No marcaste ninguna opción');
    expect(cards()[0].querySelector('.blank-note')).toBeNull();
  });

  it('muestra la explicación solo cuando hay datos', () => {
    render(MOCK_ATTEMPT);
    expect(cards()[0].querySelector('.explanation')?.textContent).toContain('Art. 137 CE');
    expect(cards()[3].querySelector('.explanation')).toBeNull(); // explicacion = null
    expect(cards()[5].querySelector('.explanation')).toBeNull(); // explicacion = '   '
  });

  it('filtra por aciertos, fallos y en blanco y vuelve a todas', () => {
    render(MOCK_ATTEMPT);
    click('Fallos');
    expect(cards().map((c) => c.querySelector('.number')?.textContent)).toEqual(['Pregunta 2', 'Pregunta 5']);
    expect(root.querySelector('.filters .active')?.getAttribute('aria-pressed')).toBe('true');
    click('En blanco');
    expect(cards().length).toBe(1);
    expect(text('.list-foot')).toContain('Mostrando 1 de 1 preguntas');
    click('Aciertos');
    expect(cards().length).toBe(3);
    click('Todas');
    expect(cards().length).toBe(6);
  });

  it('«Repetir test» apunta a la ruta de examen del test, sin llamar al backend', () => {
    render(MOCK_ATTEMPT);
    const link = root.querySelector<HTMLAnchorElement>('a.retake')!;
    expect(link.textContent).toContain('Repetir test');
    expect(link.getAttribute('href')).toBe('/tests/8/attempt');
  });

  it('no incluye enlace al historial (#19) ni al botón de entrega (#17)', () => {
    render(MOCK_ATTEMPT);
    expect(Array.from(root.querySelectorAll('a')).map((a) => a.getAttribute('href'))).toEqual(['/tests/8/attempt']);
  });

  it('pagina en cliente con «Ver más preguntas»', () => {
    render(attemptWithQuestions(REVIEW_PAGE_SIZE * 2 + 5));
    expect(cards().length).toBe(REVIEW_PAGE_SIZE);
    expect(text('.list-foot')).toContain(`Mostrando ${REVIEW_PAGE_SIZE} de ${REVIEW_PAGE_SIZE * 2 + 5} preguntas`);
    click('Ver más preguntas');
    expect(cards().length).toBe(REVIEW_PAGE_SIZE * 2);
    click('Ver más preguntas');
    expect(cards().length).toBe(REVIEW_PAGE_SIZE * 2 + 5);
    expect(root.querySelector('.more')).toBeNull();
  });

  it('cambiar de filtro vuelve a la primera tanda', () => {
    render(attemptWithQuestions(REVIEW_PAGE_SIZE + 3));
    click('Ver más preguntas');
    expect(cards().length).toBe(REVIEW_PAGE_SIZE + 3);
    click('Aciertos');
    click('Todas');
    expect(cards().length).toBe(REVIEW_PAGE_SIZE);
  });

  it('un intento sin preguntas muestra un aviso en vez de una lista vacía', () => {
    render({ ...MOCK_ATTEMPT, preguntas: [] });
    expect(text('.empty')).toBe('Este intento no tiene preguntas.');
  });

  it('un filtro sin resultados muestra un aviso', () => {
    render(attemptWithQuestions(3)); // todas acertadas
    click('Fallos');
    expect(text('.empty')).toBe('No hay preguntas en esta categoría.');
  });

  it('un test con 0 puntos máximos no rompe la pantalla', () => {
    render({ ...MOCK_ATTEMPT, puntuacionMaxima: 0, puntuacionObtenida: 0, notaSobreDiez: 0 });
    expect(text('.score')).toBe('0,00 / 10');
    expect(text('.points')).toBe('0 / 0');
    expect(text('.facts')).toContain('0 % del máximo');
  });
});
