import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

export const answersValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!(control instanceof FormArray)) return null;

  const answers = control.getRawValue() as { texto: string; esCorrecta: boolean }[];
  const withText = answers.filter(answer => answer.texto.trim().length > 0);
  const hasCorrect = withText.some(answer => answer.esCorrecta);

  return withText.length >= 2 && hasCorrect ? null : { invalidAnswers: true };
};
