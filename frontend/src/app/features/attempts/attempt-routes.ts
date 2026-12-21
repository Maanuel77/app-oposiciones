/**
 * Ruta del detalle/corrección de un intento (issue #18). Registrada en app.routes.ts, detrás de `authGuard`;
 * la API decide quién puede verla (dueño o ADMIN). El historial (#19) construye con `attemptDetailLink` su enlace
 * «Ver corrección».
 */
export const ATTEMPT_DETAIL_PATH = 'attempts/:id';

/** Destino para `routerLink` del detalle de un intento: `['/attempts', 501]` → `/attempts/501`. */
export function attemptDetailLink(attemptId: number): (string | number)[] {
  return ['/attempts', attemptId];
}
