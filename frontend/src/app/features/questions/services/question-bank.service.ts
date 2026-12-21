import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EtiquetaPregunta, QuestionDraft } from '../models/question.model';
import { AdminQuestion, QuestionBankPage, TestQuestion } from '../models/question-bank.model';

@Injectable({ providedIn: 'root' })
export class QuestionBankService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;
  bank(text: string, etiqueta: EtiquetaPregunta | '', sinAsignar: boolean, page: number,
      size = environment.defaultPageSize): Observable<QuestionBankPage> {
    let params = new HttpParams().set('page', page).set('size', size).set('sinAsignar', sinAsignar);
    if (text.trim()) params = params.set('texto', text.trim());
    if (etiqueta) params = params.set('etiqueta', etiqueta);
    return this.http.get<QuestionBankPage>(this.api + '/preguntas', { params });
  }
  get(id: number) { return this.http.get<AdminQuestion>(this.api + '/preguntas/' + id); }
  create(draft: QuestionDraft) { return this.http.post<AdminQuestion>(this.api + '/preguntas', draft); }
  update(id: number, draft: QuestionDraft) { return this.http.put<AdminQuestion>(this.api + '/preguntas/' + id, draft); }
  remove(id: number) { return this.http.delete<void>(this.api + '/preguntas/' + id); }
  preview(testId: number) {
    return this.http.get<TestQuestion[]>(this.api + '/tests/' + testId + '/preguntas');
  }
  assign(testId: number, preguntaId: number, puntuacion: number, orden?: number) {
    return this.http.post<TestQuestion[]>(this.api + '/tests/' + testId + '/preguntas', { preguntaId, puntuacion, orden });
  }
  editAssignment(testId: number, preguntaId: number, puntuacion: number, orden: number) {
    return this.http.put<TestQuestion>(this.api + '/tests/' + testId + '/preguntas/' + preguntaId, { puntuacion, orden });
  }
  removeAssignment(testId: number, preguntaId: number) {
    return this.http.delete<void>(this.api + '/tests/' + testId + '/preguntas/' + preguntaId);
  }
}
