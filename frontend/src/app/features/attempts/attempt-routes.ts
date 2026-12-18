/**
 * Ruta PREVISTA del detalle/corrección de un intento (issue #18). Todavía NO está registrada en app.routes.ts:
 * la registrará la fase 2 junto con el GET /api/attempts/{id}. Existe ya para que el historial (#19) construya
 * el enlace «Ver corrección» sin esperar al endpoint. Hasta la fase 2, seguir ese enlace no encuentra ruta.
 */
export const ATTEMPT_DETAIL_PATH = 'attempts/:id';

/** Destino para `routerLink` del detalle de un intento: `['/attempts', 501]` → `/attempts/501`. */
export function attemptDetailLink(attemptId: number): (string | number)[] {
  return ['/attempts', attemptId];
}
