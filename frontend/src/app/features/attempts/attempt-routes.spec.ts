import { Router, provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { routes } from '../../app.routes';
import { ATTEMPT_DETAIL_PATH, attemptDetailLink } from './attempt-routes';
import { AttemptDetailPageComponent } from './pages/attempt-detail-page.component';

describe('attempt-routes', () => {
  it('la ruta del detalle es attempts/:id', () => {
    expect(ATTEMPT_DETAIL_PATH).toBe('attempts/:id');
  });

  // Los hijos del layout (todos tras authGuard) son los que llevan el menú; la corrección debe estar entre ellos.
  const layoutChildren = () => routes.find((route) => route.path === '')!.children!;

  it('/attempts/:id está registrada detrás del authGuard del layout, con carga diferida', () => {
    const layout = routes.find((route) => route.path === '')!;
    expect(layout.canActivate?.length).toBeGreaterThan(0);
    const detail = layoutChildren().find((route) => route.path === ATTEMPT_DETAIL_PATH);
    expect(detail?.loadComponent).toBeDefined();
  });

  it('ya no existe la ruta de vista previa con datos simulados', () => {
    expect(layoutChildren().some((route) => route.path?.startsWith('dev/'))).toBe(false);
    expect(routes.some((route) => route.path?.startsWith('dev/'))).toBe(false);
  });

  it('/attempts/501 casa con la ruta y carga AttemptDetailPageComponent', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    const tree = router.parseUrl('/attempts/501');
    expect(router.serializeUrl(tree)).toBe('/attempts/501');
    const detail = layoutChildren().find((route) => route.path === ATTEMPT_DETAIL_PATH)!;
    expect(await (detail.loadComponent as () => Promise<unknown>)()).toBe(AttemptDetailPageComponent);
  });
});
