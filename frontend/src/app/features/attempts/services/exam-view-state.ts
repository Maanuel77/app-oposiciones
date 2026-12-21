import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ExamViewState {
  readonly completed = signal(false);
}
