// Contrato de la issue #19. Refleja AttemptHistoryDto / AttemptHistoryAdminDto del backend (paquete attempts/dto).
// Los BigDecimal llegan como `number` en JSON y el Instant como cadena ISO-8601.

export interface AttemptHistoryTag {
  id: number;
  nombre: string;
  color: string;
}

/** Fila del historial propio: GET /api/attempts/me. Es un resumen: no trae preguntas ni soluciones (D-03). */
export interface AttemptHistoryItem {
  id: number;
  testId: number;
  testNombre: string;
  etiquetas: AttemptHistoryTag[];
  fechaRealizacion: string;
  tiempoEmpleadoSegundos: number;
  puntuacionObtenida: number;
  puntuacionMaxima: number;
  notaSobreDiez: number;
}

/** Fila del historial global: GET /api/admin/attempts (solo ADMIN). Añade los datos del alumno. */
export interface AttemptHistoryAdminItem extends AttemptHistoryItem {
  usuarioId: number;
  usuarioNombre: string;
  usuarioEmail: string;
}

/** Página con el formato de `PagedModel` de Spring Data, igual que el catálogo y el banco de preguntas. */
export interface AttemptHistoryPage<T extends AttemptHistoryItem = AttemptHistoryItem> {
  content: T[];
  page: { number: number; size: number; totalElements: number; totalPages: number };
}

/** Qué historial se muestra: el propio (todos los roles) o el global (solo ADMIN, con columna Alumno). */
export type AttemptHistoryScope = 'me' | 'admin';

/**
 * Filtros ya normalizados que viajan al servidor. `null` = sin filtrar. Las fechas son días `yyyy-MM-dd`
 * (inclusivos, zona Europe/Madrid en el servidor) y las notas van de 0 a 10 (inclusivas).
 * Todos los campos se envían tal cual: el backend los aplica (decisión del equipo: `notaMaxima` incluida).
 */
export interface AttemptHistoryQuery {
  testId: number | null;
  fechaDesde: string | null;
  fechaHasta: string | null;
  notaMinima: number | null;
  notaMaxima: number | null;
}

export const EMPTY_HISTORY_QUERY: AttemptHistoryQuery = {
  testId: null,
  fechaDesde: null,
  fechaHasta: null,
  notaMinima: null,
  notaMaxima: null,
};
