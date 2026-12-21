import { Route } from '@angular/router';
import { roleGuard } from '../../core/auth/role.guard';
import { routes } from '../../app.routes';
import { ATTEMPT_DETAIL_PATH } from './attempt-routes';

/** Rutas hijas del layout autenticado (las que cuelgan de MainLayoutComponent). */
const children: Route[] = routes.find((r) => r.path === '' && r.children)!.children!;
const byPath = (path: string) => children.filter((r) => r.path === path);

describe('rutas del historial de intentos (#19)', () => {
  it('registra /attempts (historial propio) una sola vez y sin guarda de rol', () => {
    const found = byPath('attempts');
    expect(found).toHaveLength(1);
    expect(found[0].data).toEqual({ scope: 'me' });
    expect(found[0].canActivate).toBeUndefined();
    expect(found[0].loadComponent).toBeDefined();
  });

  it('registra /admin/attempts (historial global) solo para ADMIN con roleGuard', () => {
    const found = byPath('admin/attempts');
    expect(found).toHaveLength(1);
    expect(found[0].canActivate).toEqual([roleGuard]);
    expect(found[0].data).toEqual({ roles: ['ADMIN'], scope: 'admin' });
  });

  it('conserva attempts/:id (corrección de la #18) exactamente una vez, sin duplicarla', () => {
    expect(ATTEMPT_DETAIL_PATH).toBe('attempts/:id');
    expect(byPath(ATTEMPT_DETAIL_PATH)).toHaveLength(1);
  });

  it('las tres rutas viven bajo el layout protegido por authGuard', () => {
    const layout = routes.find((r) => r.path === '' && r.children)!;
    expect(layout.canActivate?.length).toBeGreaterThan(0);
    for (const path of ['attempts', 'admin/attempts', ATTEMPT_DETAIL_PATH]) {
      expect(routes.filter((r) => r.path === path)).toHaveLength(0); // ninguna suelta fuera del layout
      expect(byPath(path)).toHaveLength(1);
    }
  });
});
