import { Injectable, signal } from '@angular/core';
import { ProblemDetail } from '../models/problem-detail.model';

export interface ToastMessage {
  id: number;
  title: string;
  detail: string;
  kind: 'success' | 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly messages = signal<ToastMessage[]>([]);

  showProblem(problem: ProblemDetail): void {
    const fieldMessages = Object.entries(problem.errors ?? {})
      .map(([field, message]) => `${field}: ${Array.isArray(message) ? message.join(', ') : message}`)
      .join(' · ');

    this.show(
      problem.title || 'No se pudo completar la solicitud',
      [problem.detail, fieldMessages].filter(Boolean).join(' · ') || 'Inténtalo de nuevo.',
      'error',
    );
  }

  show(title: string, detail: string, kind: ToastMessage['kind'] = 'info'): void {
    const message = { id: this.nextId++, title, detail, kind };
    this.messages.update((messages) => [...messages, message]);
  }

  dismiss(id: number): void {
    this.messages.update((messages) => messages.filter((message) => message.id !== id));
  }
}
