import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Nombre de los errores del grupo, para que la plantilla y las pruebas no dependan de cadenas sueltas. */
export const HISTORY_FILTER_ERRORS = {
  dateRange: 'fechaRango',
  noteRange: 'notaRango',
} as const;

/**
 * Validador cruzado del formulario de filtros (issue #19): `fechaDesde <= fechaHasta` y
 * `notaMinima <= notaMaxima`. Un extremo vacío no se valida. Las fechas son `yyyy-MM-dd`, que ordenan igual
 * como texto que como fechas, así que no hay conversiones de zona horaria.
 */
export const historyFiltersValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const errors: ValidationErrors = {};

  const desde = group.get('fechaDesde')?.value as string | null;
  const hasta = group.get('fechaHasta')?.value as string | null;
  if (desde && hasta && desde > hasta) errors[HISTORY_FILTER_ERRORS.dateRange] = true;

  const min = toNumber(group.get('notaMinima')?.value);
  const max = toNumber(group.get('notaMaxima')?.value);
  if (min !== null && max !== null && min > max) errors[HISTORY_FILTER_ERRORS.noteRange] = true;

  return Object.keys(errors).length ? errors : null;
};

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
