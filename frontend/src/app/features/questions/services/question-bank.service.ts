import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { QuestionDraft } from '../models/question.model';
import { AdminQuestion, QuestionBankPage, QuestionType } from '../models/question-bank.model';

@Injectable({ providedIn: 'root' })
export class QuestionBankService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  bank(text: string, testId: number | null, type: QuestionType | '', page: number,
      size = environment.defaultPageSize): Observable<QuestionBankPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (text.trim()) params = params.set('texto', text.trim());
    if (testId !== null) params = params.set('testId', testId);
    if (type) params = params.set('tipo', type);
    return this.http.get<QuestionBankPage>(this.api + '/questions', { params });
  }

  preview(testId: number): Observable<AdminQuestion[]> {
    return this.http.get<AdminQuestion[]>(this.api + '/tests/' + testId + '/questions/admin');
  }

  update(id: number, draft: QuestionDraft): Observable<AdminQuestion> {
    return this.http.put<AdminQuestion>(this.api + '/questions/' + id, draft);
  }

  create(testId: number, draft: QuestionDraft): Observable<AdminQuestion> {
    return this.http.post<AdminQuestion>(this.api + '/tests/' + testId + '/questions', draft);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(this.api + '/questions/' + id);
  }
}
