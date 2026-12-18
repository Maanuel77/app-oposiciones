import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AttemptResultDetail, QuestionExam, SubmitAttemptRequest } from '../models/attempt.model';

@Injectable({ providedIn: 'root' })
export class AttemptService {
  private readonly http = inject(HttpClient);

  /** GET del contrato de Miguel (#13): preguntas sin `esCorrecta`. */
  getExamQuestions(testId: number): Observable<QuestionExam[]> {
    return this.http.get<QuestionExam[]>(`${environment.apiUrl}/tests/${testId}/questions/exam`);
  }

  /** POST de la #17: el servidor corrige y calcula la nota; el cliente solo envía lo marcado. */
  submit(testId: number, request: SubmitAttemptRequest): Observable<AttemptResultDetail> {
    return this.http.post<AttemptResultDetail>(`${environment.apiUrl}/tests/${testId}/attempts`, request);
  }
}
