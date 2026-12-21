import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { QuestionBankService } from './question-bank.service';

describe('QuestionBankService', () => {
  let service: QuestionBankService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(QuestionBankService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('sends combined filters and pagination', () => {
    service.bank('  ley  ', 7, 'MULTIPLE', 2, 5).subscribe();
    const request = http.expectOne(r => r.url === environment.apiUrl + '/questions');
    expect(request.request.params.get('texto')).toBe('ley');
    expect(request.request.params.get('testId')).toBe('7');
    expect(request.request.params.get('tipo')).toBe('MULTIPLE');
    expect(request.request.params.get('page')).toBe('2');
    request.flush({ content: [], page: { number: 2, size: 5, totalElements: 0, totalPages: 0 } });
  });

  it('omits empty filters', () => {
    service.bank('', null, '', 0).subscribe();
    const request = http.expectOne(r => r.url === environment.apiUrl + '/questions');
    expect(request.request.params.has('testId')).toBe(false);
    expect(request.request.params.has('tipo')).toBe(false);
    request.flush({ content: [], page: { number: 0, size: 10, totalElements: 0, totalPages: 0 } });
  });
});
