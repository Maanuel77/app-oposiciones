import { Component } from '@angular/core';
import { MOCK_ATTEMPT } from '../testing/attempt-review.mock';
import { AttemptReviewPageComponent } from '../pages/attempt-review-page.component';

/**
 * VISTA PREVIA SOLO DE DESARROLLO (issue #18, fase 1): `/dev/attempt-review`.
 * Muestra la pantalla con datos simulados. app.routes.ts solo la registra si `environment.production` es false;
 * se elimina al conectar el GET /api/attempts/{id} en la fase 2.
 */
@Component({
  selector: 'app-attempt-review-preview',
  standalone: true,
  imports: [AttemptReviewPageComponent],
  template: `
    <p class="preview-note" role="note">
      Vista previa con <strong>datos simulados</strong>: no es un intento real y no se llama a la API.
    </p>
    <app-attempt-review-page [result]="result" />
  `,
  styles: `
    .preview-note { max-width: 70rem; margin: 0 auto 1rem; padding: .6rem .9rem; border: 1px dashed #d99a1c; border-radius: .6rem; color: #8a5a00; background: #fbefd3; font-size: .82rem; }
  `,
})
export class AttemptReviewPreviewComponent {
  readonly result = MOCK_ATTEMPT;
}
