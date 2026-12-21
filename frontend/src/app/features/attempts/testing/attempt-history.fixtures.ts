// SOLO PARA PRUEBAS (issue #19). Ningún componente ni servicio de producción debe importar este archivo:
// los datos reales llegan siempre de GET /api/attempts/me y GET /api/admin/attempts.
import {
  AttemptHistoryAdminItem,
  AttemptHistoryItem,
  AttemptHistoryPage,
} from '../models/attempt-history.model';

export function historyItem(id: number, overrides: Partial<AttemptHistoryItem> = {}): AttemptHistoryItem {
  return {
    id,
    testId: 8,
    testNombre: 'Constitución y Régimen Local',
    etiquetas: [{ id: 2, nombre: 'Derecho', color: '#006142' }, { id: 3, nombre: 'Local', color: '#123d32' }],
    fechaRealizacion: '2026-12-17T18:42:00Z',
    tiempoEmpleadoSegundos: 1458,
    puntuacionObtenida: 16.5,
    puntuacionMaxima: 22.5,
    notaSobreDiez: 7.33,
    ...overrides,
  };
}

export function adminItem(id: number, nombre: string, overrides: Partial<AttemptHistoryAdminItem> = {}): AttemptHistoryAdminItem {
  return {
    ...historyItem(id),
    usuarioId: 100 + id,
    usuarioNombre: nombre,
    usuarioEmail: `${nombre.split(' ')[0].toLowerCase()}@opos.es`,
    ...overrides,
  };
}

export function historyPage<T extends AttemptHistoryItem>(
  content: T[],
  page = { number: 0, size: 10, totalElements: content.length, totalPages: content.length ? 1 : 0 },
): AttemptHistoryPage<T> {
  return { content, page };
}
