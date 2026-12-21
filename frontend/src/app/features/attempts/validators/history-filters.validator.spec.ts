import { FormControl, FormGroup } from '@angular/forms';
import { HISTORY_FILTER_ERRORS, historyFiltersValidator } from './history-filters.validator';

function group(v: { d?: string | null; h?: string | null; min?: number | string | null; max?: number | string | null }) {
  return new FormGroup(
    {
      fechaDesde: new FormControl(v.d ?? null),
      fechaHasta: new FormControl(v.h ?? null),
      notaMinima: new FormControl(v.min ?? null),
      notaMaxima: new FormControl(v.max ?? null),
    },
    { validators: historyFiltersValidator },
  );
}

describe('historyFiltersValidator', () => {
  it('acepta el formulario vacío y los extremos sueltos', () => {
    expect(group({}).errors).toBeNull();
    expect(group({ d: '2026-12-01' }).errors).toBeNull();
    expect(group({ h: '2026-12-01' }).errors).toBeNull();
    expect(group({ min: 5 }).errors).toBeNull();
    expect(group({ max: 5 }).errors).toBeNull();
  });

  it('acepta rangos iguales (extremos incluidos) y ordenados', () => {
    expect(group({ d: '2026-12-01', h: '2026-12-01' }).errors).toBeNull();
    expect(group({ d: '2026-11-30', h: '2026-12-01' }).errors).toBeNull();
    expect(group({ min: 5, max: 5 }).errors).toBeNull();
    expect(group({ min: 0, max: 10 }).errors).toBeNull();
  });

  it('rechaza fechaDesde posterior a fechaHasta, también al cruzar mes o año', () => {
    expect(group({ d: '2026-12-02', h: '2026-12-01' }).errors).toEqual({ [HISTORY_FILTER_ERRORS.dateRange]: true });
    expect(group({ d: '2027-01-01', h: '2026-12-31' }).hasError(HISTORY_FILTER_ERRORS.dateRange)).toBe(true);
  });

  it('rechaza notaMinima mayor que notaMaxima, incluido el 0 (no se confunde con vacío)', () => {
    expect(group({ min: 7, max: 3 }).errors).toEqual({ [HISTORY_FILTER_ERRORS.noteRange]: true });
    expect(group({ min: 0.1, max: 0 }).hasError(HISTORY_FILTER_ERRORS.noteRange)).toBe(true);
    expect(group({ min: '8', max: '2.5' }).hasError(HISTORY_FILTER_ERRORS.noteRange)).toBe(true);
  });

  it('informa de los dos errores a la vez', () => {
    const errors = group({ d: '2026-12-02', h: '2026-12-01', min: 9, max: 1 }).errors;
    expect(errors).toEqual({ [HISTORY_FILTER_ERRORS.dateRange]: true, [HISTORY_FILTER_ERRORS.noteRange]: true });
  });

  it('un extremo vacío o no numérico no produce error', () => {
    expect(group({ min: '', max: 3 }).errors).toBeNull();
    expect(group({ min: 'abc', max: 3 }).errors).toBeNull();
  });
});
