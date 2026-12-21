import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TestCatalogPageComponent } from './test-catalog-page.component';
import { TestCatalogPage } from './test-catalog.model';
import { TestCatalogService } from './test-catalog.service';
import { TagService } from '../tags/tag.service';

describe('TestCatalogPageComponent', () => {
  const result: TestCatalogPage = {
    content: [{
      id: 8, nombre: 'Constitución', descripcion: null, tiempoLimiteMinutos: 30,
      etiquetas: [{ id: 2, nombre: 'Derecho', color: '#006142' }],
      numeroPreguntas: 20, creadorId: 4, creadorNombre: 'Lucía', activo: true,
    }],
    page: { number: 0, size: 10, totalElements: 11, totalPages: 2 },
  };
  const catalog = vi.fn(() => of(result));
  const removeTest = vi.fn(() => of(void 0));

  beforeEach(() => {
    localStorage.removeItem(environment.userStorageKey);
    catalog.mockClear();
    removeTest.mockClear();
    TestBed.configureTestingModule({
      imports: [TestCatalogPageComponent],
      providers: [provideRouter([]), { provide: TestCatalogService, useValue: { catalog, managedCatalog: catalog, delete: removeTest,
        managementInfo: () => of({ intentos: 0 }) } },
        { provide: TagService, useValue: { findAll: () => of([...result.content[0].etiquetas, { id: 3, nombre: 'Hacienda', color: '#123456' }]) } }],
    });
  });

  afterEach(() => localStorage.removeItem(environment.userStorageKey));

  it('renders cards, tag filters and page controls', () => {
    const fixture = TestBed.createComponent(TestCatalogPageComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.test-card h2')?.textContent).toContain('Constitución');
    expect(root.querySelector('.card-meta')?.textContent).toContain('20 preguntas');
    expect(root.querySelector('.manage-actions')).toBeNull();
    const tag = Array.from(root.querySelectorAll<HTMLButtonElement>('.tag-chip'))
      .find((button) => button.textContent?.includes('Derecho'))!;
    tag.click();
    fixture.detectChanges();
    expect(tag.getAttribute('aria-pressed')).toBe('true');
    expect(catalog).toHaveBeenLastCalledWith('', [2], 0);
    root.querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!.click();
    expect(catalog).toHaveBeenLastCalledWith('', [2], 1);
  });

  it('shows management actions for the creator and administrators', () => {
    localStorage.setItem(environment.userStorageKey, JSON.stringify({ id: 4, nombre: 'Lucía', rol: 'USER' }));
    const fixture = TestBed.createComponent(TestCatalogPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.manage-actions')?.textContent).toContain('Editar');
    fixture.destroy();

    localStorage.setItem(environment.userStorageKey, JSON.stringify({ id: 9, nombre: 'Admin', rol: 'ADMIN' }));
    const admin = TestBed.createComponent(TestCatalogPageComponent);
    admin.detectChanges();
    expect(admin.nativeElement.querySelector('.manage-actions')?.textContent).toContain('Preguntas');
    expect(admin.nativeElement.querySelector('.create-link')).not.toBeNull();
  });

  it('shows tags outside the current page and requests the chosen sort', () => {
    const fixture = TestBed.createComponent(TestCatalogPageComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.availableTags().map(tag => tag.id)).toContain(3);
    fixture.componentInstance.changeSort('name');
    expect(catalog).toHaveBeenLastCalledWith('', [], 0, undefined, 'name');
  });

  it('requires confirmation before deleting an owned test', () => {
    localStorage.setItem(environment.userStorageKey, JSON.stringify({ id: 4, nombre: 'Lucía', rol: 'USER' }));
    const fixture = TestBed.createComponent(TestCatalogPageComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('.delete-action')!.click();
    fixture.detectChanges();
    expect(root.querySelector('[role="alertdialog"]')?.textContent).toContain('no se puede deshacer');
    expect(removeTest).not.toHaveBeenCalled();
    root.querySelector<HTMLButtonElement>('.confirm-delete')!.click();
    expect(removeTest).toHaveBeenCalledWith(8);
    fixture.detectChanges();
    expect(root.querySelector('[role="alertdialog"]')).toBeNull();
  });
});
