import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProblemDetail } from '../../core/models/problem-detail.model';
import { StoredUserSummary, TestCatalogItem, TestCatalogPage, TestSummary, TestTag } from './test-catalog.model';
import { TestCatalogService } from './test-catalog.service';
import { TagService } from '../tags/tag.service';

@Component({
  selector: 'app-test-catalog-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="catalog" aria-labelledby="catalog-title">
      <header class="catalog-heading">
        <div>
          <p class="eyebrow">Preparación de oposiciones</p>
          <h1 id="catalog-title">{{ managing() ? 'Gestionar tests' : 'Catálogo' }}</h1>
          <p class="subtitle">{{ managing() ? 'Consulta y edita los tests activos e inactivos que puedes gestionar.' : 'Elige una materia para practicar a tu ritmo.' }}</p>
        </div>
        <div class="heading-actions">
          <button type="button" class="view-toggle" *ngIf="canCreate()" (click)="setManaging(!managing())">
            {{ managing() ? 'Ver catálogo' : 'Gestionar tests' }}
          </button>
          <a class="create-link" *ngIf="canCreate()" routerLink="/tests/new"><span aria-hidden="true">＋</span> Nuevo test</a>
        </div>
      </header>

      <form class="filters" (submit)="$event.preventDefault()">
        <label class="search-box">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <span class="visually-hidden">Buscar tests</span>
          <input type="search" [formControl]="search" placeholder="Buscar por nombre o descripción…" />
          <kbd>Buscar</kbd>
        </label>
        <label class="sort-control">Ordenar
          <select [value]="sort()" (change)="changeSort($any($event.target).value)">
            <option value="recent">Más recientes</option>
            <option value="name">Nombre A–Z</option>
          </select>
        </label>
        <div class="tag-filter" aria-label="Filtrar por etiquetas">
          <span class="filter-label">Etiquetas</span>
          <button type="button" class="tag-chip" [class.selected]="!selectedTagIds().length"
            [attr.aria-pressed]="!selectedTagIds().length" (click)="clearTags()">Todos</button>
          <button type="button" class="tag-chip" *ngFor="let tag of availableTags()"
            [class.selected]="isTagSelected(tag.id)" [attr.aria-pressed]="isTagSelected(tag.id)"
            (click)="toggleTag(tag.id)">
            <span class="tag-dot" [style.backgroundColor]="tag.color"></span>{{ tag.nombre }}
          </button>
          <span class="muted" *ngIf="!availableTags().length">Sin etiquetas en esta página</span>
        </div>
      </form>

      <div class="status" *ngIf="loading()" role="status">Cargando tests…</div>
      <div class="alert alert-danger" *ngIf="error()" role="alert">{{ error() }}</div>
      <div class="empty-state" *ngIf="!loading() && !error() && page()?.content?.length === 0">
        <span class="empty-icon" aria-hidden="true">⌕</span>
        <h2>No hay tests con esos filtros</h2>
        <p>Prueba con otro término o quita alguna etiqueta.</p>
        <button type="button" class="clear-button" (click)="clearFilters()">Limpiar filtros</button>
      </div>

      <ng-container *ngIf="!loading() && page() as currentPage">
        <div class="test-grid">
          <article class="test-card" *ngFor="let test of currentPage.content; trackBy: trackById">
            <div class="card-body">
              <div class="card-art" aria-hidden="true">
                <span class="art-sun"></span><span class="art-shape"></span><span class="art-shape"></span><span class="art-shape"></span>
              </div>
              <div class="card-copy">
                <div class="card-category">
                  <ng-container *ngIf="test.etiquetas.length; else noCategory">
                    <span *ngFor="let tag of test.etiquetas; let last = last">{{ tag.nombre }}{{ last ? '' : ' · ' }}</span>
                  </ng-container>
                  <ng-template #noCategory>Test</ng-template>
                </div>
                <h2>{{ test.nombre }}</h2>
                <span class="inactive-badge" *ngIf="!test.activo">Inactivo · oculto del catálogo</span>
                <div class="card-bottom">
                  <div class="card-meta">
                    <span>{{ test.numeroPreguntas }} preguntas</span><span aria-hidden="true">·</span>
                    <span>{{ test.tiempoLimiteMinutos ? (test.tiempoLimiteMinutos + ' min') : 'Sin límite' }}</span>
                  </div>
                  <div class="card-actions">
                    <a class="take-action" *ngIf="test.activo" [routerLink]="['/tests', test.id, 'attempt']">Realizar test <span aria-hidden="true">→</span></a>
                    <button type="button" class="details-action" (click)="openSummary(test)">Ver detalles</button>
                  </div>
                </div>
              </div>
            </div>
            <footer class="manage-actions" *ngIf="canManage(test)" aria-label="Acciones de gestión">
              <a [routerLink]="['/tests', test.id, 'edit']" aria-label="Editar test">Editar</a>
              <a routerLink="/questions" [queryParams]="{ testId: test.id }" aria-label="Gestionar preguntas">Preguntas</a>
              <button type="button" class="delete-action" (click)="beginDelete(test)" [attr.aria-label]="'Borrar test ' + test.nombre">Borrar</button>
            </footer>
          </article>
        </div>

        <div class="pagination" *ngIf="currentPage.content.length">
          <span>{{ currentPage.page.number * currentPage.page.size + 1 }}–{{ currentPage.page.number * currentPage.page.size + currentPage.content.length }} de {{ currentPage.page.totalElements }} tests</span>
          <nav *ngIf="currentPage.page.totalPages > 1" aria-label="Paginación del catálogo">
            <button type="button" aria-label="Página anterior" (click)="goToPage(currentPage.page.number - 1)" [disabled]="currentPage.page.number === 0">←</button>
            <button type="button" *ngFor="let index of visiblePages()" [class.current]="index === currentPage.page.number"
              [attr.aria-current]="index === currentPage.page.number ? 'page' : null" (click)="goToPage(index)">{{ index + 1 }}</button>
            <button type="button" aria-label="Página siguiente" (click)="goToPage(currentPage.page.number + 1)" [disabled]="currentPage.page.number + 1 >= currentPage.page.totalPages">→</button>
          </nav>
        </div>
      </ng-container>

      <div class="modal-backdrop" *ngIf="selectedSummary()" (click)="closeSummary()">
        <section class="summary-dialog" role="dialog" aria-modal="true" [attr.aria-label]="selectedSummary()?.nombre" (click)="$event.stopPropagation()">
          <button class="close-button" type="button" aria-label="Cerrar detalles" (click)="closeSummary()">×</button>
          <p class="eyebrow">Resumen del test</p>
          <h2>{{ selectedSummary()?.nombre }}</h2>
          <p>{{ selectedSummary()?.descripcion || 'Sin descripción disponible.' }}</p>
          <div class="summary-facts"><span>{{ selectedSummary()?.numeroPreguntas }} preguntas</span><span>{{ selectedSummary()?.tiempoLimiteMinutos || 'Sin límite' }}{{ selectedSummary()?.tiempoLimiteMinutos ? ' min' : '' }}</span></div>
          <div class="card-tags"><span class="tag-label" *ngFor="let tag of selectedSummary()?.etiquetas"><span class="tag-dot" [style.backgroundColor]="tag.color"></span>{{ tag.nombre }}</span></div>
        </section>
      </div>

      <div class="modal-backdrop" *ngIf="deleteTarget() as target" (click)="cancelDelete()">
        <section class="summary-dialog delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" (click)="$event.stopPropagation()">
          <button class="close-button" type="button" aria-label="Cerrar confirmación" (click)="cancelDelete()">×</button>
          <p class="eyebrow">Borrar test</p>
          <h2 id="delete-title">¿{{ deleteAttempts() ? 'Desactivar' : 'Borrar' }} «{{ target.nombre }}»?</h2>
          <p *ngIf="deleteAttempts() !== null">{{ deleteAttempts() ? 'Se ocultará del catálogo y se conservarán sus intentos.' : 'Se borrarán el test y sus preguntas. Esta acción no se puede deshacer.' }}</p>
          <p *ngIf="deleteAttempts() === null && !deleteError()">Comprobando intentos…</p>
          <div class="alert alert-danger" *ngIf="deleteError()" role="alert">{{ deleteError() }}</div>
          <div class="dialog-actions">
            <button type="button" class="details-action" (click)="cancelDelete()">Cancelar</button>
            <button type="button" class="details-action" *ngIf="deleteError() && deleteAttempts() === null" (click)="beginDelete(target)">Reintentar</button>
            <button type="button" class="confirm-delete" [disabled]="deleting() || deleteAttempts() === null" (click)="confirmDelete()">{{ deleting() ? 'Procesando…' : deleteAttempts() ? 'Desactivar test' : 'Sí, borrar test' }}</button>
          </div>
        </section>
      </div>
    </section>
  `,
  styles: `
    :host { display:block; color:#123d32; }
    .catalog { max-width:70rem; margin:auto; }
    .catalog-heading { display:flex; align-items:center; justify-content:space-between; gap:1rem; margin:0 0 1.25rem; padding:clamp(1.15rem, 3vw, 1.75rem); border:1px solid #cad9ce; border-radius:1rem; background:linear-gradient(120deg,#e6f0e9,#f4f7f3); box-shadow:0 4px 16px #173d3408; }
    .eyebrow { margin:0 0 .25rem; color:#327353; font-size:.73rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; color:#123d32; font-size:clamp(1.8rem,3vw,2.2rem); font-weight:740; letter-spacing:-.035em; }
    .subtitle { margin:.45rem 0 0; color:#65756e; }
    .create-link { display:inline-flex; align-items:center; gap:.5rem; padding:.78rem 1.05rem; border-radius:.55rem; color:white; background:#006142; font-size:.86rem; font-weight:650; text-decoration:none; }
    .create-link:hover { background:#004f36; }
    .create-link span { font-size:1.1rem; }
    .filters { margin-bottom:1.05rem; padding:1rem; border:1px solid #d8e2da; border-radius:.9rem; background:#fff; box-shadow:0 2px 8px #173d3406; }
    .sort-control { display:flex; align-items:center; gap:.6rem; margin:.6rem 0; color:#315d4d; font-size:.85rem; }
    .sort-control select { padding:.55rem .8rem; border:1px solid #9aafa0; border-radius:.55rem; background:#fff; color:#153d32; }
    .search-box { display:flex; align-items:center; gap:.65rem; min-height:3.1rem; padding:0 .9rem; border:1px solid #9aafa0; border-radius:.65rem; color:#52695e; background:#fff; }
    .search-icon { font-size:1.35rem; line-height:1; }
    input { flex:1; min-width:0; border:0; outline:0; color:#183e33; background:transparent; font:inherit; }
    input::placeholder { color:#788880; }
    kbd { display:none; }
    .tag-filter { display:flex; align-items:center; flex-wrap:wrap; gap:.45rem; margin-top:.75rem; }
    .filter-label { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; }
    .tag-chip,.tag-label { display:inline-flex; align-items:center; gap:.4rem; padding:.48rem .8rem; border:1px solid #b0c1b6; border-radius:.55rem; color:#23443a; background:#fff; font-size:.79rem; font-weight:560; }
    .tag-chip { cursor:pointer; }
    .tag-chip:hover { border-color:#b9d1c5; }
    .tag-chip.selected { border-color:#123d32; color:white; background:#123d32; }
    .tag-chip.selected .tag-dot { box-shadow:0 0 0 2px #ffffffbb; }
    .tag-dot { width:.46rem; height:.46rem; flex:none; border-radius:50%; background:#8aa2bc; }
    .results-line { display:flex; justify-content:space-between; margin:.2rem 0 .8rem; color:#60746b; font-size:.8rem; }
    .results-line strong { color:#34574b; }
    .test-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; }
    .test-card { display:flex; flex-direction:column; justify-content:space-between; padding:.9rem; border:1px solid #d3dfd6; border-radius:1rem; background:#fff; box-shadow:0 2px 8px #163d3008; transition:border-color .16s, box-shadow .16s, transform .16s; }
    .test-card:hover { transform:translateY(-2px); border-color:#8eae98; box-shadow:0 .65rem 1.5rem #163d3015; }
    .card-body { display:flex; gap:1rem; min-width:0; }
    .card-art { position:relative; flex:0 0 6.4rem; min-height:8.2rem; overflow:hidden; border-radius:.8rem; background:#dfe9e3; }
    .art-sun { position:absolute; top:1rem; right:1.3rem; width:2rem; height:2rem; border-radius:50%; background:#ffab60; }
    .art-shape { position:absolute; bottom:-.3rem; width:1.4rem; border-radius:1rem 1rem 0 0; background:#006142; }
    .art-shape:nth-of-type(2) { left:.55rem; height:5.2rem; }
    .art-shape:nth-of-type(3) { left:2.5rem; height:4.1rem; background:#123d32; }
    .art-shape:nth-of-type(4) { left:4.4rem; height:5.2rem; background:#50806d; }
    .test-card:nth-child(3n + 2) .card-art { background:#eee7dd; }
    .test-card:nth-child(3n + 2) .art-shape { width:6.7rem; height:5.2rem; border-radius:50% 50% 0 0; }
    .test-card:nth-child(3n + 2) .art-shape:nth-of-type(2) { left:-1.3rem; bottom:-1rem; background:#527b69; }
    .test-card:nth-child(3n + 2) .art-shape:nth-of-type(3) { left:-.4rem; bottom:-1.7rem; }
    .test-card:nth-child(3n + 2) .art-shape:nth-of-type(4) { left:2rem; bottom:-2.1rem; background:#006142; }
    .card-copy { display:flex; flex:1; min-width:0; flex-direction:column; padding:.25rem 0; }
    .card-category { overflow:hidden; color:#006142; font-size:.67rem; font-weight:750; text-overflow:ellipsis; text-transform:uppercase; white-space:nowrap; }
    .test-card h2 { margin:.35rem 0 .55rem; color:#153d32; font-size:1.04rem; font-weight:700; }
    .card-tags { display:flex; flex-wrap:wrap; gap:.4rem; margin:.75rem 0; }
    .tag-label { padding:.28rem .55rem; color:#315d4d; background:#e8f0eb; font-size:.7rem; }
    .card-bottom { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.5rem; margin-top:auto; }
    .card-meta { display:flex; align-items:center; flex-wrap:wrap; gap:.4rem; color:#64786f; font-size:.76rem; }
    .card-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.45rem; }
    .take-action { padding:.56rem .8rem; border-radius:.55rem; color:#005b3d; background:#e4ece7; font-size:.79rem; font-weight:650; text-decoration:none; }
    .take-action:hover { background:#d5e4db; }
    .details-action,.manage-actions a { padding:.5rem .65rem; border:1px solid #e4ebe6; border-radius:.55rem; color:#315e4d; background:white; font:inherit; font-size:.76rem; text-decoration:none; cursor:pointer; }
    .manage-actions { display:flex; flex-wrap:wrap; gap:.4rem; margin-top:.7rem; padding-top:.7rem; border-top:1px solid #d8e2da; }
    .manage-actions a { background:#e4ece7; }
    .heading-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.6rem; }
    .view-toggle { padding:.65rem .85rem; border:1px solid #cadbd1; border-radius:.6rem; color:#00583e; background:white; font:inherit; font-weight:650; cursor:pointer; }
    .inactive-badge { align-self:flex-start; margin:.2rem 0; padding:.2rem .55rem; border-radius:1rem; color:#805b20; background:#f7ecd6; font-size:.75rem; font-weight:650; }
    .manage-actions .delete-action { padding:.5rem .65rem; border:1px solid #d59a8f; border-radius:.55rem; color:#812d20; background:#fff7f4; font:inherit; font-size:.76rem; font-weight:700; cursor:pointer; }
    .manage-actions .delete-action:hover { border-color:#ad3929; color:#671d13; background:#ffe4dd; }
    .manage-actions a:hover,.details-action:hover { border-color:#b9d1c5; color:#005b3d; }
    .pagination { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.7rem; margin:1.35rem 0; color:#365d4e; font-size:.83rem; }
    .pagination nav { display:flex; gap:.3rem; }
    .pagination button,.clear-button { min-width:2.3rem; padding:.55rem .75rem; border:1px solid #9aafa0; border-radius:.55rem; color:#315d4d; background:#fff; font:inherit; cursor:pointer; }
    .pagination button:disabled { opacity:.45; cursor:not-allowed; }
    .pagination button.current { color:white; background:#006142; border-color:#006142; }
    .empty-state,.status { padding:3rem 1rem; text-align:center; color:#718078; }
    .empty-state { margin:1.5rem 0; padding:4rem 1rem; border:1px dashed #a7b9ac; border-radius:1rem; background:#fff; }
    .empty-state h2 { margin:.7rem 0 .25rem; color:#153d32; font-size:1.15rem; }
    .empty-state p { margin:.3rem 0 1rem; }
    .empty-icon { color:#849b8f; font-size:2rem; }
    .muted { color:#788880; font-size:.8rem; }
    .modal-backdrop { position:fixed; z-index:1050; inset:0; display:grid; place-items:center; padding:1rem; background:#17352c88; }
    .summary-dialog { position:relative; width:min(100%,36rem); padding:1.7rem; border:1px solid #a8bbae; border-radius:1rem; background:white; box-shadow:0 20px 70px #15243c44; }
    .summary-dialog h2 { margin:.2rem 0 .7rem; color:#153d32; }
    .summary-dialog p:not(.eyebrow) { color:#718078; line-height:1.6; }
    .close-button { position:absolute; top:.8rem; right:.9rem; border:0; color:#62766d; background:none; font-size:1.6rem; cursor:pointer; }
    .dialog-actions { display:flex; justify-content:flex-end; gap:.55rem; margin-top:1.2rem; }
    .dialog-actions button { padding:.58rem .75rem; border:1px solid #e4ebe6; border-radius:.55rem; color:#315e4d; background:white; font:inherit; cursor:pointer; }
    .dialog-actions .confirm-delete { border-color:#c44734; color:white; background:#c44734; }
    .summary-facts { display:flex; gap:.7rem; margin:1rem 0; color:#365d4e; font-size:.85rem; }
    .summary-facts span { padding:.45rem .65rem; border-radius:.5rem; background:#e8f0eb; }
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible { outline:3px solid #247350; outline-offset:3px; }
    @media(max-width:760px) { .test-grid { grid-template-columns:1fr; } }
    @media(max-width:620px) { .catalog-heading { align-items:flex-start; flex-direction:column; } .card-art { flex-basis:4.5rem; } }
  `,
})
export class TestCatalogPageComponent {
  private readonly catalogService = inject(TestCatalogService);
  private readonly tagService = inject(TagService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly selectedTagIds = signal<number[]>([]);
  private readonly currentUser = signal<StoredUserSummary | null>(this.readStoredUser());

  readonly search = new FormControl('', { nonNullable: true });
  readonly sort = signal<'recent' | 'name'>('recent');
  readonly page = signal<TestCatalogPage | null>(null);
  private readonly knownTags = signal<TestTag[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly selectedSummary = signal<TestSummary | null>(null);
  readonly deleteTarget = signal<TestCatalogItem | null>(null);
  readonly deleteError = signal<string | null>(null);
  readonly deleteAttempts = signal<number | null>(null);
  readonly deleting = signal(false);
  readonly isAdmin = computed(() => this.currentUser()?.rol === 'ADMIN');
  readonly managing = signal(this.route.snapshot.queryParamMap.get('gestion') === '1');
  readonly canCreate = computed(() => this.currentUser() !== null);
  readonly availableTags = computed(() => this.knownTags().slice().sort((a, b) => a.nombre.localeCompare(b.nombre)));
  readonly visiblePages = computed(() => {
    const pagination = this.page()?.page;
    if (!pagination) return [];
    const start = Math.max(0, Math.min(pagination.number - 2, pagination.totalPages - 5));
    return Array.from({ length: Math.min(5, pagination.totalPages) }, (_, index) => start + index);
  });

  private currentPage = 0;
  private activeRequest?: Subscription;

  constructor() {
    this.tagService.findAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: tags => this.knownTags.set(tags),
      error: () => { /* El interceptor global muestra el error. */ },
    });
    this.loadPage();
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const managing = params.get('gestion') === '1';
      if (managing !== this.managing()) {
        this.managing.set(managing);
        this.currentPage = 0;
        this.loadPage();
      }
    });
    this.search.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => { this.currentPage = 0; this.loadPage(); });
  }

  loadPage(): void {
    this.loading.set(true);
    this.error.set(null);
    this.activeRequest?.unsubscribe();
    const args = [this.search.value, this.selectedTagIds(), this.currentPage] as const;
    const request = this.sort() === 'name'
      ? (this.managing() ? this.catalogService.managedCatalog(...args, undefined, 'name') : this.catalogService.catalog(...args, undefined, 'name'))
      : (this.managing() ? this.catalogService.managedCatalog(...args) : this.catalogService.catalog(...args));
    this.activeRequest = request
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.page.set(result);
          const tags = new Map(this.knownTags().map((tag) => [tag.id, tag]));
          for (const test of result.content) for (const tag of test.etiquetas) tags.set(tag.id, tag);
          this.knownTags.set([...tags.values()]);
          this.loading.set(false);
        },
        error: (response: HttpErrorResponse) => {
          this.error.set(this.problemMessage(response));
          this.loading.set(false);
        },
      });
  }

  setManaging(managing: boolean): void {
    void this.router.navigate(['/tests'], { queryParams: managing ? { gestion: 1 } : {} });
  }

  changeSort(sort: string): void {
    this.sort.set(sort === 'name' ? 'name' : 'recent');
    this.currentPage = 0;
    this.loadPage();
  }

  toggleTag(id: number): void {
    this.selectedTagIds.update((ids) => ids.includes(id) ? ids.filter((tagId) => tagId !== id) : [...ids, id]);
    this.currentPage = 0;
    this.loadPage();
  }

  isTagSelected(id: number): boolean { return this.selectedTagIds().includes(id); }

  clearTags(): void {
    if (!this.selectedTagIds().length) return;
    this.selectedTagIds.set([]);
    this.currentPage = 0;
    this.loadPage();
  }

  goToPage(index: number): void {
    if (index < 0 || index >= (this.page()?.page.totalPages ?? 0)) return;
    this.currentPage = index;
    this.loadPage();
  }

  clearFilters(): void {
    this.search.setValue('', { emitEvent: false });
    this.selectedTagIds.set([]);
    this.currentPage = 0;
    this.loadPage();
  }

  canManage(test: TestCatalogItem): boolean {
    const user = this.currentUser();
    return !!user && (user.rol === 'ADMIN' || user.id === test.creadorId);
  }

  openSummary(test: TestCatalogItem): void {
    this.selectedSummary.set(test);
    const request = this.managing() ? this.catalogService.managedSummary(test.id) : this.catalogService.summary(test.id);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (summary) => this.selectedSummary.set(summary),
      error: (response: HttpErrorResponse) => this.error.set(this.problemMessage(response)),
    });
  }

  closeSummary(): void { this.selectedSummary.set(null); }
  beginDelete(test: TestCatalogItem): void {
    this.deleteTarget.set(test);
    this.deleteError.set(null);
    this.deleteAttempts.set(null);
    this.catalogService.managementInfo(test.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: info => { if (this.deleteTarget()?.id === test.id) this.deleteAttempts.set(info.intentos); },
      error: (response: HttpErrorResponse) => {
        if (this.deleteTarget()?.id === test.id) this.deleteError.set(this.problemMessage(response));
      },
    });
  }
  cancelDelete(): void {
    if (this.deleting()) return;
    this.deleteTarget.set(null);
    this.deleteError.set(null);
  }
  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target || this.deleting() || this.deleteAttempts() === null) return;
    this.deleting.set(true);
    this.catalogService.delete(target.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.loadPage();
      },
      error: (response: HttpErrorResponse) => {
        this.deleting.set(false);
        this.deleteError.set(this.problemMessage(response));
      },
    });
  }
  trackById(_index: number, test: TestCatalogItem): number { return test.id; }

  private readStoredUser(): StoredUserSummary | null {
    try {
      const raw = localStorage.getItem(environment.userStorageKey);
      if (!raw) return null;
      const user = JSON.parse(raw) as Partial<StoredUserSummary>;
      return typeof user.id === 'number' && (user.rol === 'ADMIN' || user.rol === 'USER')
        ? { id: user.id, nombre: user.nombre ?? '', rol: user.rol }
        : null;
    } catch { return null; }
  }

  private problemMessage(response: HttpErrorResponse): string {
    const problem = response.error as ProblemDetail | null;
    return problem?.detail || problem?.title || 'No se pudo cargar el catálogo. Inténtalo de nuevo.';
  }
}
