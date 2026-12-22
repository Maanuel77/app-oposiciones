import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TagDto } from '../tags/tag.model';
import { TagService } from '../tags/tag.service';
import { AuthService } from '../auth/auth.service';
import { ProblemDetail } from '../../core/models/problem-detail.model';
import { SaveTestRequestDto, TestManagementInfo, TestSummary } from './test-catalog.model';
import { TestCatalogService } from './test-catalog.service';
import { TestQuestionsComponent } from '../questions/components/test-questions/test-questions.component';

@Component({
  selector: 'app-test-form-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TestQuestionsComponent],
  template: `
    <main class="test-form-page">
      <a routerLink="/tests" class="back-link">‹ Catálogo</a>
      <header class="form-heading">
        <h1>{{ testId ? 'Editar test' : 'Nuevo test' }}</h1>
        <p>{{ testId ? 'Actualiza los metadatos. Los intentos anteriores conservan su versión.' : 'Define los datos del test. Después podrás añadir las preguntas.' }}</p>
      </header>

      <div *ngIf="loading()" class="notice" role="status">Cargando test y etiquetas…</div>
      <div *ngIf="loadError()" class="alert alert-danger" role="alert">{{ loadError() }}</div>
      <div *ngIf="tagLoadError()" class="alert alert-danger" role="alert">{{ tagLoadError() }}
        <button type="button" class="side-button" (click)="loadTags()">Reintentar</button>
      </div>
      <div class="form-workspace" *ngIf="!loading() && !loadError() && !tagLoadError()">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <label class="field">
          <span>Nombre del test</span>
          <input formControlName="nombre" maxlength="255" autocomplete="off" />
          <small class="field-error" *ngIf="hasError('nombre', 'required')">El nombre es obligatorio.</small>
          <small class="field-error" *ngIf="hasError('nombre', 'pattern')">El nombre no puede contener solo espacios.</small>
          <small class="field-error" *ngIf="hasError('nombre', 'maxlength')">Máximo 255 caracteres.</small>
          <small class="field-error" *ngIf="form.controls.nombre.errors?.['server']">{{ form.controls.nombre.errors?.['server'] }}</small>
        </label>

        <label class="field">
          <span>Descripción <small>{{ form.controls.descripcion.value.length }}/300 caracteres</small></span>
          <textarea formControlName="descripcion" maxlength="300" rows="4"></textarea>
          <small class="field-error" *ngIf="form.controls.descripcion.errors?.['server']">{{ form.controls.descripcion.errors?.['server'] }}</small>
        </label>

        <fieldset class="field">
          <legend>Tiempo límite</legend>
          <div class="time-field"><input type="number" min="0" formControlName="tiempoLimiteMinutos" [attr.disabled]="form.controls.tiempoLimiteMinutos.value === null ? true : null" aria-label="Tiempo límite en minutos" /><span>minutos</span></div>
          <label class="limit-option"><input type="checkbox" [checked]="form.controls.tiempoLimiteMinutos.value === null" (change)="setNoLimit($any($event.target).checked)" /> Sin límite de tiempo</label>
          <small class="field-error" *ngIf="hasError('tiempoLimiteMinutos', 'min')">El tiempo debe ser cero o mayor.</small>
          <small class="field-error" *ngIf="form.controls.tiempoLimiteMinutos.errors?.['server']">{{ form.controls.tiempoLimiteMinutos.errors?.['server'] }}</small>
        </fieldset>

        <div class="field status-field">
          <span>Estado</span>
          <label class="status-option">
            <input type="checkbox" role="switch" formControlName="activo" />
            {{ form.controls.activo.value ? 'Activo · visible en el catálogo' : 'Inactivo · oculto del catálogo' }}
          </label>
          <small>Los tests inactivos se pueden reactivar desde la gestión. Se conservan sus intentos.</small>
        </div>

        <fieldset class="field tag-field">
          <legend>Etiquetas <small>(puedes seleccionar varias)</small></legend>
          <button type="button" class="tag-picker" [attr.aria-expanded]="tagsOpen()" (click)="tagsOpen.set(!tagsOpen())">
            <span *ngIf="!form.controls.etiquetas.value.length">Selecciona una o varias etiquetas</span>
            <span *ngFor="let tag of selectedTags()" class="selected-tag"><i class="tag-dot" [style.backgroundColor]="tag.color"></i>{{ tag.nombre }}</span>
            <span class="picker-arrow" aria-hidden="true">⌄</span>
          </button>
          <div *ngIf="tagsOpen()" class="tag-options">
          <div *ngIf="!tags().length" class="muted">No hay etiquetas disponibles.</div>
          <label *ngFor="let tag of tags()" class="tag-option">
            <input type="checkbox" [checked]="form.controls.etiquetas.value.includes(tag.id)" (change)="toggleTag(tag.id)" />
            <span class="tag-dot" [style.backgroundColor]="tag.color"></span>{{ tag.nombre }}
          </label>
          </div>
        </fieldset>

        <div class="alert alert-danger" *ngIf="saveError()" role="alert">{{ saveError() }}</div>
        <div class="actions">
          <a routerLink="/tests" class="cancel-button">Cancelar</a>
          <button type="submit" [disabled]="saving()">{{ saving() ? 'Guardando…' : (testId ? 'Guardar cambios' : 'Crear test') }}</button>
        </div>
      </form>
      <aside class="form-sidebar">
        <section class="side-card" *ngIf="!testId">
          <h2>Después, las preguntas</h2>
          <p>Guarda el test para poder añadir preguntas. La puntuación se calcula a partir de ellas.</p>
        </section>
        <ng-container *ngIf="testId">
          <section class="side-card">
            <h2>Resumen</h2>
            <dl>
              <div><dt>Preguntas</dt><dd>{{ loadedTest()?.numeroPreguntas }}</dd></div>
              <ng-container *ngIf="info() as details">
                <div><dt>Puntuación total</dt><dd>{{ details.puntuacionTotal }} pts</dd></div>
                <div><dt>Intentos realizados</dt><dd>{{ details.intentos }}</dd></div>
                <div><dt>Fecha</dt><dd>{{ details.fechaCreacion | date:'dd/MM/yyyy' }}</dd></div>
              </ng-container>
              <div><dt>Creado por</dt><dd>{{ loadedTest()?.creadorNombre || 'Sin creador' }}</dd></div>
            </dl>
          </section>
          <button type="button" class="side-button" (click)="openPreview()">Vista previa</button>
          <ng-container *ngIf="info() as details">
              <button *ngIf="!details.intentos" type="button" class="delete-test-button" (click)="deleteOpen.set(true)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7" /></svg>
                Borrar test
              </button>
          </ng-container>
        </ng-container>
      </aside>
      </div>
      <app-test-questions *ngIf="testId && !loading() && !loadError()" [testId]="testId" />
      <div class="form-overlay" *ngIf="deleteOpen()" (click)="deleteOpen.set(false)">
        <section class="form-dialog" role="alertdialog" aria-modal="true" aria-label="Confirmar borrado" (click)="$event.stopPropagation()">
          <h2>¿Borrar «{{ loadedTest()?.nombre }}»?</h2>
          <p>Se borrará el test si no tiene intentos. Sus preguntas seguirán en el banco.</p>
          <div class="dialog-actions">
            <button type="button" class="side-button" (click)="deleteOpen.set(false)">Cancelar</button>
            <button type="button" class="delete-confirm" [disabled]="saving()" (click)="deleteTest()">Sí, borrar test</button>
          </div>
        </section>
      </div>
    </main>
  `,
  styles: `
    :host { display:block; color:#153d32; }
    .test-form-page { width:100%; max-width:90rem; margin:0 auto; }
    .back-link { color:#006142; text-decoration:none; font-weight:650; }
    .form-heading { margin:1rem 0 1.2rem; padding:1.35rem; border:1px solid #cad9ce; border-radius:.9rem; background:linear-gradient(120deg,#e6f0e9,#f4f7f3); }
    h1 { margin:0; font-size:1.65rem; font-weight:740; }
    .form-heading p { margin:.4rem 0 0; color:#65756e; }
    form { padding:1.4rem; border:1px solid #cad9ce; border-radius:.9rem; background:#fff; box-shadow:0 3px 12px #173d3408; }
    .field { display:block; margin:0 0 1.15rem; border:0; padding:0; }
    .field > span, legend { display:flex; justify-content:space-between; width:100%; margin-bottom:.45rem; color:#315d4d; font-size:.84rem; font-weight:700; }
    .field small:not(.field-error) { color:#73827b; font-weight:450; }
    input:not([type=checkbox]), textarea { display:block; width:100%; padding:.72rem .8rem; border:1px solid #9aafa0; border-radius:.55rem; color:#153d32; background:#fff; font:inherit; }
    input:focus, textarea:focus { outline:3px solid #24735040; border-color:#006142; }
    .time-field { display:flex; align-items:center; gap:.7rem; color:#65756e; }
    .time-field input { width:8rem; }
    .status-option { display:flex; align-items:center; gap:.6rem; color:#315d4d; cursor:pointer; }
    .status-option input[type=checkbox] { appearance:none; width:2.4rem; height:1.35rem; padding:0; border:0; border-radius:2rem; background:#9aaba1; cursor:pointer; position:relative; }
    .status-option input[type=checkbox]::after { content:''; position:absolute; width:1rem; height:1rem; top:.175rem; left:.2rem; border-radius:50%; background:white; transition:transform .15s; }
    .status-option input[type=checkbox]:checked { background:#006142; }
    .status-option input[type=checkbox]:checked::after { transform:translateX(1rem); }
    .tag-field { display:flex; flex-wrap:wrap; gap:.55rem; padding:.9rem; border:1px solid #b8c9bd; border-radius:.65rem; background:#fbfdfb; }
    .tag-field legend { float:left; }
    .tag-option { display:flex; align-items:center; gap:.4rem; padding:.5rem .7rem; border:1px solid #b5c6ba; border-radius:.5rem; background:#f3f7f4; cursor:pointer; }
    .tag-option:has(input:checked) { border-color:#247350; background:#e3f1e7; }
    .tag-dot { width:.55rem; height:.55rem; border-radius:50%; }
    .field-error { display:block; margin-top:.3rem; color:#b63827; }
    .muted,.notice { color:#718078; }
    .actions { display:flex; justify-content:flex-end; gap:.65rem; padding-top:.7rem; border-top:1px solid #e8eee9; }
    .cancel-button, button { padding:.68rem .9rem; border:1px solid #dfe8e2; border-radius:.55rem; color:#315d4d; background:white; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    button { border-color:#006142; color:white; background:#006142; }
    button:disabled { opacity:.6; cursor:wait; }
    .form-workspace { display:grid; grid-template-columns:minmax(0, 2fr) minmax(13rem, 1fr); align-items:start; gap:1rem; }
    .form-sidebar { display:grid; gap:.8rem; }
    .side-card,.form-dialog { padding:1.2rem; border:1px solid #cad9ce; border-radius:.9rem; background:#fff; box-shadow:0 3px 12px #173d3408; }
    .side-card h2,.form-dialog h2 { margin:0 0 .7rem; font-size:1.05rem; font-weight:700; }
    .side-card p,.form-dialog p { color:#536b61; font-size:.88rem; line-height:1.5; }
    .side-card dl { margin:0; font-size:.8rem; } .side-card dl div { display:flex; justify-content:space-between; gap:.5rem; margin:.6rem 0; }
    .side-card dd { margin:0; font-weight:650; text-align:right; } .danger-card { border-color:#efc9bf; }
    .side-button,.tag-picker { color:#315d4d; background:white; border:1px solid #dfe8e2; }
    .limit-option { display:flex; align-items:center; gap:.4rem; margin-top:.5rem; color:#315d4d; }
    .tag-picker { display:flex; align-items:center; flex-wrap:wrap; gap:.4rem; width:100%; text-align:left; font-weight:500; }
    .selected-tag { display:inline-flex; align-items:center; gap:.3rem; padding:.25rem .45rem; border-radius:1rem; background:#e5eee9; font-size:.8rem; }
    .picker-arrow { margin-left:auto; } .tag-options { margin-top:.4rem; display:grid; gap:.2rem; }
    .form-overlay { position:fixed; z-index:1050; inset:0; display:grid; place-items:center; padding:1rem; background:#193d35a3; }
    .form-dialog { width:min(28rem,100%); box-shadow:0 1rem 3rem #102a2433; }
    .dialog-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:.75rem; margin-top:1.5rem; }
    .dialog-actions button { min-height:2.75rem; }
    @media(max-width:420px) { .dialog-actions { flex-direction:column-reverse; } .dialog-actions button { width:100%; } }
    .delete-confirm { background:#bc4531; border-color:#bc4531; }
    .delete-test-button { display:flex; align-items:center; justify-content:center; gap:.6rem; width:100%; min-height:2.75rem; padding:.7rem .9rem; background:#fff; border:1px solid #dfc5bf; color:#874638; font-weight:600; transition:background-color .16s, border-color .16s, color .16s; }
    .delete-test-button:hover { background:#fff5f2; border-color:#bd8073; color:#713629; }
    .delete-test-button:focus-visible { outline:2px solid #ad3929; outline-offset:3px; }
    .delete-test-button svg { width:1.05rem; height:1.05rem; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
    button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible { outline:3px solid #247350; outline-offset:3px; }
    @media(max-width:720px) { .form-workspace { grid-template-columns:1fr; } }
  `,
})
export class TestFormPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly catalog = inject(TestCatalogService);
  private readonly tagService = inject(TagService);
  private readonly auth = inject(AuthService);

  readonly tags = signal<TagDto[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly tagLoadError = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  readonly loadedTest = signal<TestSummary | null>(null);
  readonly info = signal<TestManagementInfo | null>(null);
  readonly tagsOpen = signal(false);
  readonly deleteOpen = signal(false);
  testId: number | null = null;

  openPreview(): void {
    if (this.testId === null) return;
    if (this.form.dirty && !window.confirm('Hay cambios sin guardar. La vista previa mostrará la versión guardada. ¿Quieres continuar?')) return;
    void this.router.navigate(['/questions/preview', this.testId]);
  }

  readonly form = this.fb.group({
    nombre: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]),
    descripcion: this.fb.nonNullable.control('', [Validators.maxLength(300)]),
    tiempoLimiteMinutos: this.fb.control<number | null>(null, [Validators.min(0)]),
    etiquetas: this.fb.nonNullable.control<number[]>([]),
    activo: this.fb.nonNullable.control(true),
  });

  constructor() {
    this.loadTags();

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const rawId = params.get('testId');
      this.testId = rawId ? Number(rawId) : null;
      if (this.testId === null) {
        this.loading.set(false);
        return;
      }
      this.catalog.managedSummary(this.testId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (test) => {
          if (!this.canManage(test)) {
            this.loadError.set('No tienes permiso para editar este test.');
            this.loading.set(false);
            return;
          }
          this.form.patchValue({
            nombre: test.nombre,
            descripcion: test.descripcion ?? '',
            tiempoLimiteMinutos: test.tiempoLimiteMinutos,
            etiquetas: test.etiquetas.map((tag) => tag.id),
            activo: test.activo,
          });
          this.loadedTest.set(test);
          this.info.set(test.gestion ?? null);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.loadError.set(this.problemMessage(error, 'No se pudo cargar el test.'));
          this.loading.set(false);
        },
      });
    });
  }

  loadTags(): void {
    this.tagLoadError.set(null);
    this.tagService.findAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: tags => this.tags.set(tags),
      error: (error: HttpErrorResponse) => this.tagLoadError.set(this.problemMessage(error, 'No se pudieron cargar las etiquetas.')),
    });
  }

  toggleTag(id: number): void {
    const selected = this.form.controls.etiquetas.value;
    this.form.controls.etiquetas.setValue(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]);
  }

  selectedTags(): TagDto[] {
    return this.tags().filter(tag => this.form.controls.etiquetas.value.includes(tag.id));
  }

  selectedTagNames(): string {
    return this.selectedTags().map(tag => tag.nombre).join(' · ') || 'Sin etiquetas';
  }

  setNoLimit(noLimit: boolean): void {
    this.form.controls.tiempoLimiteMinutos.setValue(noLimit ? null : 30);
  }

  deleteTest(): void {
    if (this.testId === null || this.saving()) return;
    this.saving.set(true);
    this.catalog.delete(this.testId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.router.navigate(['/tests'], { queryParams: { gestion: 1 } }),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.deleteOpen.set(false);
        this.saveError.set(this.problemMessage(error, 'No se pudo borrar el test.'));
      },
    });
  }

  hasError(control: 'nombre' | 'tiempoLimiteMinutos', error: string): boolean {
    const field = this.form.controls[control];
    return field.touched && field.hasError(error);
  }

  save(): void {
    this.saveError.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const request: SaveTestRequestDto = {
      nombre: value.nombre.trim(),
      descripcion: value.descripcion.trim() || null,
      tiempoLimiteMinutos: value.tiempoLimiteMinutos,
      etiquetas: value.etiquetas,
      activo: value.activo,
    };
    this.saving.set(true);
    const operation = this.testId === null
      ? this.catalog.create(request)
      : this.catalog.update(this.testId, request);
    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: test => this.testId === null
        ? this.router.navigate(['/tests', test.id, 'edit'])
        : this.router.navigate(['/tests'], { queryParams: { gestion: 1 } }),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        const problem = error.error as ProblemDetail & { errors?: Record<string, string> };
        if (problem?.errors) {
          for (const [name, message] of Object.entries(problem.errors)) {
            if (name in this.form.controls) {
              const control = this.form.controls[name as keyof typeof this.form.controls];
              control.setErrors({ ...(control.errors ?? {}), server: message });
            }
          }
        }
        this.saveError.set(this.problemMessage(error, 'No se pudo guardar el test.'));
      },
    });
  }

  private canManage(test: TestSummary): boolean {
    const user = this.auth.usuario();
    return this.auth.isAdmin() || (!!user && user.id === test.creadorId);
  }

  private problemMessage(error: HttpErrorResponse, fallback: string): string {
    const problem = error.error as ProblemDetail | null;
    return problem?.detail || problem?.title || fallback;
  }
}
