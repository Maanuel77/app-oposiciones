import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { ToastService } from '../../core/services/toast.service';
import { SaveTagRequestDto, TagDto } from './tag.model';
import { TagService } from './tag.service';

@Component({
  selector: 'app-tag-management-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="tag-page">
      <header class="page-heading">
        <div>
          <p class="eyebrow">Administración</p>
          <h1>Etiquetas</h1>
          <p>Clasifica los tests y alimenta las estadísticas por tema.</p>
        </div>
        <button class="primary-button" type="button" (click)="startCreate()">＋ Nueva etiqueta</button>
      </header>

      <div class="workspace">
        <section class="table-card" aria-label="Etiquetas existentes">
          @if (loading()) {
            <p class="state-message" role="status">Cargando etiquetas…</p>
          } @else if (loadFailed()) {
            <div class="state-message" role="alert">No se pudieron cargar las etiquetas.
              <button class="secondary-button" type="button" (click)="loadTags()">Reintentar</button>
            </div>
          } @else if (tags().length === 0) {
            <p class="state-message">Todavía no hay etiquetas. Crea la primera.</p>
          } @else {
            <div class="table-scroll">
              <table>
                <thead><tr><th scope="col">Etiqueta</th><th scope="col">Color</th><th scope="col">Uso</th><th scope="col">Acciones</th></tr></thead>
                <tbody>
                  @for (tag of tags(); track tag.id) {
                    <tr>
                      <td><span class="tag-chip" [style.--tag-color]="tag.color"><span class="dot"></span>{{ tag.nombre }}</span></td>
                      <td><span class="color-swatch" [style.backgroundColor]="tag.color"></span><code>{{ tag.color }}</code></td>
                      <td>{{ tag.uso }} {{ tag.uso === 1 ? 'test' : 'tests' }}</td>
                      <td class="actions">
                        <button class="text-button" type="button" (click)="startEdit(tag)">Editar</button>
                        <button class="text-button danger" type="button" (click)="pendingDelete.set(tag)">Borrar</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>

        <section class="editor-card" aria-labelledby="editor-title">
          <h2 id="editor-title">{{ editing() ? 'Editar etiqueta' : 'Nueva etiqueta' }}</h2>
          <form [formGroup]="form" (ngSubmit)="save()" novalidate>
            <label for="tag-name">Nombre</label>
            <input id="tag-name" type="text" formControlName="nombre" maxlength="50" autocomplete="off" />
            @if (form.controls.nombre.touched && form.controls.nombre.hasError('required')) {
              <small class="field-error">Escribe un nombre.</small>
            } @else if (form.controls.nombre.touched && form.controls.nombre.hasError('pattern')) {
              <small class="field-error">El nombre no puede contener solo espacios.</small>
            } @else if (form.controls.nombre.touched && form.controls.nombre.hasError('maxlength')) {
              <small class="field-error">El nombre no puede superar los 50 caracteres.</small>
            } @else if (form.controls.nombre.hasError('duplicate')) {
              <small class="field-error">Ya existe una etiqueta con ese nombre.</small>
            }

            <label for="tag-color">Color hexadecimal</label>
            <div class="color-field">
              <span class="large-swatch" [style.backgroundColor]="previewColor()"></span>
              <input id="tag-color" type="text" formControlName="color" maxlength="7" aria-describedby="color-help" />
            </div>
            <small id="color-help" class="hint">Usa el formato #RRGGBB.</small>
            @if (form.controls.color.touched && form.controls.color.invalid) {
              <small class="field-error">Introduce un color hexadecimal como #0F766E.</small>
            }

            <div class="swatches" aria-label="Colores sugeridos">
              @for (color of suggestedColors; track color) {
                <button class="color-choice" type="button" [style.backgroundColor]="color" [attr.aria-label]="'Usar color ' + color" (click)="form.controls.color.setValue(color); form.controls.color.markAsTouched()"></button>
              }
            </div>

            <div class="preview-panel">
              <span class="preview-label">Vista previa en vivo</span>
              <span class="tag-chip preview-chip" [style.--tag-color]="previewColor()"><span class="dot"></span>{{ form.controls.nombre.value || 'Nombre de etiqueta' }}</span>
            </div>

            <div class="form-actions">
              <button class="secondary-button" type="button" (click)="startCreate()">Cancelar</button>
              <button class="primary-button" type="submit" [disabled]="saving()">{{ saving() ? 'Guardando…' : 'Guardar' }}</button>
            </div>
          </form>
        </section>
      </div>
    </section>

    @if (pendingDelete(); as tag) {
      <div class="modal-backdrop" (click)="pendingDelete.set(null)">
        <section class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title" (click)="$event.stopPropagation()">
          <span class="delete-icon" aria-hidden="true">⌫</span>
          <h2 id="delete-title">¿Borrar la etiqueta «{{ tag.nombre }}»?</h2>
          <p>Se quitará de los tests asociados. Los tests y sus intentos se conservarán.</p>
          <div class="form-actions">
            <button class="secondary-button" type="button" (click)="pendingDelete.set(null)">Cancelar</button>
            <button class="delete-button" type="button" [disabled]="deleting()" (click)="confirmDelete(tag)">{{ deleting() ? 'Borrando…' : 'Sí, borrar' }}</button>
          </div>
        </section>
      </div>
    }
  `,
  styles: `
    :host { display:block; color:#123d32; }
    .tag-page { display:grid; gap:1.2rem; }
    .page-heading { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:1.2rem 1.45rem; border:1px solid #cad9ce; border-radius:1rem; background:linear-gradient(120deg,#e6f0e9,#f4f7f3); box-shadow:0 4px 16px #173d3408; }
    .page-heading h1 { margin:0; font-size:1.7rem; font-weight:750; letter-spacing:-.03em; }
    .page-heading p { margin:.2rem 0 0; color:#536b61; font-size:.9rem; }
    .workspace { display:grid; grid-template-columns:minmax(0,1.55fr) minmax(17rem,.8fr); gap:1rem; align-items:start; }
    .table-card,.editor-card { overflow:hidden; border:1px solid #d3dfd6; border-radius:1rem; background:#fff; box-shadow:0 3px 12px #173d3408; }
    .editor-card { padding:1.25rem; }
    .editor-card h2 { margin:0 0 1.1rem; font-size:1.08rem; font-weight:700; }
    .table-scroll { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; font-size:.86rem; }
    th { padding:.85rem 1rem; color:#62776d; background:#f7faf8; font-size:.7rem; letter-spacing:.06em; text-align:left; text-transform:uppercase; }
    td { padding:.8rem 1rem; border-top:1px solid #e8eee9; vertical-align:middle; }
    tr:hover td { background:#f3f8f5; }
    .tag-chip { --tag-color:#006142; display:inline-flex; align-items:center; gap:.45rem; max-width:100%; padding:.35rem .7rem; overflow:hidden; border-radius:99px; color:var(--tag-color); background:color-mix(in srgb,var(--tag-color) 11%,white); font-size:.78rem; font-weight:650; text-overflow:ellipsis; white-space:nowrap; }
    .dot { width:.48rem; height:.48rem; flex:none; border-radius:50%; background:var(--tag-color); }
    .color-swatch,.large-swatch { display:inline-block; flex:none; border:1px solid #183b3020; border-radius:.35rem; background:#006142; }
    .color-swatch { width:.9rem; height:.9rem; margin-right:.45rem; vertical-align:-.12rem; }
    code { color:#52675e; font-size:.78rem; }
    .actions { white-space:nowrap; }
    .text-button { padding:.35rem .45rem; border:0; background:transparent; color:#006142; font-size:.8rem; font-weight:700; cursor:pointer; }
    .text-button.danger { margin-left:.25rem; border:1px solid #d59a8f; border-radius:.45rem; color:#812d20; background:#fff7f4; }
    .text-button.danger:hover { border-color:#ad3929; color:#57180f; background:#ffe4dd; }
    form { display:grid; gap:.55rem; }
    label { margin-top:.4rem; font-size:.82rem; font-weight:650; }
    input[type=text] { min-width:0; width:100%; padding:.65rem .75rem; border:1px solid #9aafa0; border-radius:.55rem; color:#183d31; background:#fff; font:inherit; font-size:.9rem; }
    input:focus { border-color:#006142; outline:3px solid #24735040; }
    .color-field { display:flex; align-items:center; gap:.55rem; }
    .large-swatch { width:2.5rem; height:2.5rem; }
    .hint { color:#687b72; font-size:.72rem; }
    .field-error { color:#b42318; font-size:.75rem; }
    .swatches { display:flex; gap:.45rem; margin:.2rem 0 .35rem; }
    .color-choice { width:1.55rem; height:1.55rem; border:2px solid #fff; outline:1px solid #d6e0d9; border-radius:50%; cursor:pointer; }
    .preview-panel { display:grid; gap:.6rem; padding:.85rem; border-radius:.7rem; background:#f6f9f7; }
    .preview-label { color:#62776d; font-size:.68rem; font-weight:750; letter-spacing:.06em; text-transform:uppercase; }
    .preview-chip { justify-self:start; font-size:.85rem; }
    .form-actions { display:flex; justify-content:flex-end; gap:.55rem; margin-top:.55rem; }
    .primary-button,.secondary-button,.delete-button { min-height:2.55rem; padding:.55rem .85rem; border:1px solid transparent; border-radius:.55rem; font:inherit; font-size:.82rem; font-weight:700; cursor:pointer; }
    .primary-button { color:#fff; background:#006142; }
    .primary-button:disabled,.delete-button:disabled { opacity:.55; cursor:not-allowed; }
    .secondary-button { border-color:#d1ddd5; color:#23493c; background:#fff; }
    .delete-button { color:#fff; background:#c44731; }
    .state-message { margin:0; padding:2rem 1rem; color:#62776d; text-align:center; }
    .modal-backdrop { position:fixed; z-index:1000; inset:0; display:grid; place-items:center; padding:1rem; background:#193d35a3; }
    .confirm-dialog { width:min(28rem,100%); padding:1.5rem; border:1px solid #a8bbae; border-radius:1rem; background:#fff; box-shadow:0 1rem 3rem #102a2433; }
    button:focus-visible, input:focus-visible { outline:3px solid #247350; outline-offset:3px; }
    .confirm-dialog h2 { margin:1rem 0 .45rem; font-size:1.15rem; }
    .confirm-dialog p { color:#536b61; font-size:.88rem; line-height:1.5; }
    @media (max-width:760px) { .workspace { grid-template-columns:1fr; } .page-heading { align-items:flex-start; flex-direction:column; } .page-heading .primary-button { align-self:flex-end; } }
  `,
})
export class TagManagementPageComponent implements OnInit {
  private readonly builder = inject(FormBuilder);
  private readonly service = inject(TagService);
  private readonly toasts = inject(ToastService);

  readonly tags = signal<TagDto[]>([]);
  readonly loading = signal(true);
  readonly loadFailed = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly pendingDelete = signal<TagDto | null>(null);
  readonly editing = signal(false);
  readonly suggestedColors = ['#006142', '#7C5E2E', '#C65A3D', '#7657A8', '#32718D', '#AC416E', '#4E7A3C'];
  readonly form = this.builder.nonNullable.group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)]],
    color: ['#006142', [Validators.required, Validators.pattern(/^#[0-9A-Fa-f]{6}$/)]],
  });
  private selectedId: number | null = null;

  ngOnInit(): void {
    this.loadTags();
  }

  previewColor(): string {
    const color = this.form.controls.color.value;
    return /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#006142';
  }

  startCreate(): void {
    this.selectedId = null;
    this.editing.set(false);
    this.form.reset({ nombre: '', color: '#006142' });
  }

  startEdit(tag: TagDto): void {
    this.selectedId = tag.id;
    this.editing.set(true);
    this.form.reset({ nombre: tag.nombre, color: tag.color });
  }

  save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const request: SaveTagRequestDto = {
      nombre: this.form.controls.nombre.value.trim(),
      color: this.form.controls.color.value.toUpperCase(),
    };
    this.saving.set(true);
    const request$ = this.selectedId === null
      ? this.service.create(request)
      : this.service.update(this.selectedId, request);
    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (tag) => {
        this.toasts.show(this.editing() ? 'Etiqueta actualizada' : 'Etiqueta creada', tag.nombre, 'success');
        this.startCreate();
        this.loadTags();
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 409) this.form.controls.nombre.setErrors({ duplicate: true });
      },
    });
  }

  confirmDelete(tag: TagDto): void {
    if (this.deleting()) return;
    this.deleting.set(true);
    this.service.delete(tag.id).pipe(finalize(() => this.deleting.set(false))).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.toasts.show('Etiqueta borrada', tag.nombre, 'success');
        if (this.selectedId === tag.id) this.startCreate();
        this.loadTags();
      },
      error: () => undefined,
    });
  }

  loadTags(): void {
    this.loading.set(true);
    this.loadFailed.set(false);
    this.service.findAll().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (tags) => this.tags.set(tags),
      error: () => this.loadFailed.set(true),
    });
  }
}
