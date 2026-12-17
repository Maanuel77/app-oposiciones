import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { problemDetailInterceptor } from './problem-detail.interceptor';
import { ToastService } from '../services/toast.service';

describe('problemDetailInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let toasts: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([problemDetailInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    toasts = TestBed.inject(ToastService);
  });

  afterEach(() => httpTesting.verify());

  it('shows API validation details in a toast and rethrows the HTTP error', () => {
    let receivedError: unknown;
    http.post('/api/tests', {}).subscribe({ error: (error) => (receivedError = error) });

    const response = httpTesting.expectOne('/api/tests');
    response.flush(
      {
        type: 'about:blank',
        title: 'Error de validación',
        status: 400,
        detail: 'La solicitud contiene errores.',
        errors: { nombre: 'El nombre es obligatorio' },
      },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(toasts.messages().length).toBe(1);
    expect(toasts.messages()[0].title).toBe('Error de validación');
    expect(toasts.messages()[0].detail).toContain('nombre: El nombre es obligatorio');
    expect(receivedError).toBeTruthy();
  });

  it('does not show a ProblemDetail toast for unrelated HTTP error bodies', () => {
    http.get('/api/tests').subscribe({ error: () => undefined });
    httpTesting.expectOne('/api/tests').flush(
      { message: 'Unexpected response' },
      { status: 500, statusText: 'Internal Server Error' },
    );

    expect(toasts.messages()).toHaveLength(0);
  });
});
