import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { MOCK_ATTEMPT } from '../testing/attempt-review.mock';
import { AttemptService } from './attempt.service';

describe('AttemptService', () => {
  let http: HttpTestingController;
  let service: AttemptService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AttemptService);
  });
  afterEach(() => http.verify());

  it('getById hace GET /api/attempts/{id} y devuelve el detalle', () => {
    let received: unknown;
    service.getById(501).subscribe((attempt) => (received = attempt));
    const req = http.expectOne(`${environment.apiUrl}/attempts/501`);
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_ATTEMPT);
    expect(received).toEqual(MOCK_ATTEMPT);
  });
});
