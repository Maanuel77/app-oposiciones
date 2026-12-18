import { Router, provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ATTEMPT_DETAIL_PATH, attemptDetailLink } from './attempt-routes';

describe('attempt-routes', () => {
  it('la ruta prevista del detalle es attempts/:id', () => {
    expect(ATTEMPT_DETAIL_PATH).toBe('attempts/:id');
  });

  it('construye el enlace del detalle a partir del id del intento', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const router = TestBed.inject(Router);
    expect(attemptDetailLink(501)).toEqual(['/attempts', 501]);
    expect(router.serializeUrl(router.createUrlTree(attemptDetailLink(501)))).toBe('/attempts/501');
  });
});
