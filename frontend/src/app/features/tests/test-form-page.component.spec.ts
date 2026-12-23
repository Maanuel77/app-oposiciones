import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { TagService } from '../tags/tag.service';
import { TestCatalogService } from './test-catalog.service';
import { TestFormPageComponent } from './test-form-page.component';

describe('TestFormPageComponent', () => {
  const summary = {
    id: 8, nombre: 'Constitución', descripcion: 'Descripción', tiempoLimiteMinutos: 30,
    etiquetas: [{ id: 2, nombre: 'Derecho', color: '#006142' }], numeroPreguntas: 0,
    creadorId: 4, creadorNombre: 'Lucía', activo: false,
    gestion: { intentos: 2, puntuacionTotal: 5, fechaCreacion: '2026-12-01T10:00:00Z' },
  };
  let create: ReturnType<typeof vi.fn>;
  let update: ReturnType<typeof vi.fn>;

  function configure(testId: string | null, ownerId = 4, admin = false): void {
    create = vi.fn(() => of(summary));
    update = vi.fn(() => of(summary));
    TestBed.configureTestingModule({
      imports: [TestFormPageComponent],
      providers: [
        provideRouter([{ path: 'tests', children: [] }]),
        provideHttpClient(),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap(testId ? { testId } : {})) } },
        { provide: TestCatalogService, useValue: {
          create, update, managedSummary: vi.fn(() => of(summary)),
        } },
        { provide: TagService, useValue: { findAll: vi.fn(() => of([{ id: 2, nombre: 'Derecho', color: '#006142', uso: 1 }])) } },
        { provide: AuthService, useValue: {
          usuario: signal({ id: ownerId, nombre: 'Lucía', rol: admin ? 'ADMIN' : 'USER' }),
          isAdmin: () => admin,
        } },
      ],
    });
  }

  afterEach(() => TestBed.resetTestingModule());

  it('creates with a reactive form and sends selected tag IDs', () => {
    configure(null);
    const fixture = TestBed.createComponent(TestFormPageComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.form.setValue({ nombre: '  Nuevo test  ', descripcion: 'Descripción', tiempoLimiteMinutos: 0, etiquetas: [], activo: false });
    component.toggleTag(2);
    component.save();

    expect(create).toHaveBeenCalledWith({
      nombre: 'Nuevo test', descripcion: 'Descripción', tiempoLimiteMinutos: 0, etiquetas: [2], activo: false,
    });
  });

  it('blocks invalid form data before calling the API', () => {
    configure(null);
    const fixture = TestBed.createComponent(TestFormPageComponent);
    fixture.detectChanges();
    fixture.componentInstance.save();
    fixture.componentInstance.form.controls.nombre.setValue('   ');
    fixture.componentInstance.save();
    expect(create).not.toHaveBeenCalled();
  });

  it('switches the time limit and previews selected tags', () => {
    configure(null);
    const fixture = TestBed.createComponent(TestFormPageComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.setNoLimit(false);
    expect(component.form.controls.tiempoLimiteMinutos.value).toBe(30);
    component.setNoLimit(true);
    expect(component.form.controls.tiempoLimiteMinutos.value).toBeNull();
    component.toggleTag(2);
    expect(component.selectedTagNames()).toBe('Derecho');
  });

  it('loads and updates an owned test, but denies a different owner', () => {
    configure('8');
    const fixture = TestBed.createComponent(TestFormPageComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.form.controls.nombre.value).toBe('Constitución');
    expect(component.form.controls.etiquetas.value).toEqual([2]);
    expect(component.form.controls.activo.value).toBe(false);
    component.form.controls.nombre.setValue('Nombre actualizado');
    component.save();
    expect(update).toHaveBeenCalledWith(8, expect.objectContaining({ nombre: 'Nombre actualizado' }));
    fixture.destroy();

    TestBed.resetTestingModule();
    configure('8', 99);
    const denied = TestBed.createComponent(TestFormPageComponent);
    denied.detectChanges();
    expect(denied.componentInstance.loadError()).toContain('No tienes permiso');
  });
});
