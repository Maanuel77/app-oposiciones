import { Component, inject } from '@angular/core';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <section class="toast-stack" aria-label="Notificaciones" aria-live="polite">
      @for (toast of toasts.messages(); track toast.id) {
        <article class="toast-card" [class.toast-error]="toast.kind === 'error'" [class.toast-success]="toast.kind === 'success'">
          <div class="toast-copy">
            <strong>{{ toast.title }}</strong>
            <p>{{ toast.detail }}</p>
          </div>
          <button type="button" class="toast-close" [attr.aria-label]="'Cerrar ' + toast.title" (click)="toasts.dismiss(toast.id)">×</button>
        </article>
      }
    </section>
  `,
  styles: `
    .toast-stack { position: fixed; z-index: 1100; inset: 1rem 1rem auto auto; display: grid; gap: .75rem; width: min(24rem, calc(100vw - 2rem)); }
    .toast-card { display: flex; justify-content: space-between; gap: 1rem; padding: 1rem; border: 1px solid #d8dee8; border-left: 4px solid #4778bd; border-radius: .75rem; background: #fff; box-shadow: 0 .75rem 2rem #172b4d22; color: #23324a; }
    .toast-error { border-left-color: #b54747; }
    .toast-success { border-left-color: #32815a; }
    .toast-copy p { margin: .25rem 0 0; color: #59677a; font-size: .9rem; }
    .toast-close { align-self: flex-start; border: 0; background: transparent; color: #59677a; font-size: 1.25rem; line-height: 1; }
  `,
})
export class ToastContainerComponent {
  protected readonly toasts = inject(ToastService);
}
