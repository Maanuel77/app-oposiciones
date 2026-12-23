import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { QuestionBankPageComponent } from './question-bank-page.component';

describe('QuestionBankPageComponent guardar', () => {
  it('muestra errores al guardar y envía la pregunta válida al banco', async () => {
    await TestBed.configureTestingModule({
      imports: [QuestionBankPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(QuestionBankPageComponent);
    fixture.detectChanges();
    const url = environment.apiUrl + '/preguntas';
    http.expectOne(r => r.url === url && r.method === 'GET')
      .flush({ content: [], page: { number: 0, size: 10, totalElements: 0, totalPages: 0 } });
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const button = (text: string) => Array.from(root.querySelectorAll('button')).find(b => b.textContent?.includes(text))!;
    button('Nueva pregunta').click();
    fixture.detectChanges();
    button('Guardar pregunta').click();
    fixture.detectChanges();
    expect(root.textContent).toContain('Escribe un enunciado');
    http.expectNone(r => r.method === 'POST');

    const setText = (selector: string, value: string) => {
      const input = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    setText('#enunciado', '¿Qué es una pregunta?');
    setText('#answer-0', 'Primera');
    setText('#answer-1', 'Segunda');
    root.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    fixture.detectChanges();
    button('Guardar pregunta').click();
    const post = http.expectOne(r => r.url === url && r.method === 'POST');
    expect(post.request.body).toEqual({
      enunciado: '¿Qué es una pregunta?', etiqueta: 'FACIL', explicacion: '',
      respuestas: [{ texto: 'Primera', esCorrecta: true }, { texto: 'Segunda', esCorrecta: false }],
    });
    post.flush({ id: 1 });
    fixture.detectChanges();
    http.expectOne(r => r.url === url && r.method === 'GET')
      .flush({ content: [], page: { number: 0, size: 10, totalElements: 0, totalPages: 0 } });
    http.verify();
  });
});
