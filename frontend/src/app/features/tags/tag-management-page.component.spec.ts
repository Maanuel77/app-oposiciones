import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ToastService } from '../../core/services/toast.service';
import { TagDto } from './tag.model';
import { TagService } from './tag.service';
import { TagManagementPageComponent } from './tag-management-page.component';

describe('TagManagementPageComponent', () => {
  let fixture: ComponentFixture<TagManagementPageComponent>;
  let component: TagManagementPageComponent;
  const savedTag: TagDto = { id: 8, nombre: 'Constitución', color: '#4F46E5', uso: 1 };
  const service = {
    findAll: vi.fn(() => of([savedTag])),
    create: vi.fn(() => of(savedTag)),
    update: vi.fn(() => of(savedTag)),
    delete: vi.fn(() => of(void 0)),
  };
  const toasts = { show: vi.fn() };

  beforeEach(async () => {
    service.findAll.mockClear();
    service.create.mockClear();
    service.update.mockClear();
    service.delete.mockClear();
    toasts.show.mockClear();
    await TestBed.configureTestingModule({
      imports: [TagManagementPageComponent],
      providers: [
        { provide: TagService, useValue: service },
        { provide: ToastService, useValue: toasts },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TagManagementPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads tags and keeps the preview color in sync with a valid hex value', async () => {
    expect(component.tags()).toEqual([savedTag]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('1 test');
    const colorInput = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#tag-color')!;
    colorInput.value = '#abc123';
    colorInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.previewColor()).toBe('#abc123');
    expect((fixture.nativeElement as HTMLElement).querySelector('.preview-chip')?.getAttribute('style')).toContain('#abc123');
  });

  it('validates required names and hexadecimal colors before sending', () => {
    component.form.controls.nombre.setValue(' ');
    component.form.controls.color.setValue('#123456');
    expect(component.form.controls.nombre.hasError('pattern')).toBe(true);
    component.form.controls.nombre.setValue('Nueva');
    component.form.controls.color.setValue('verde');
    expect(component.form.invalid).toBe(true);
    component.save();
    expect(service.create).not.toHaveBeenCalled();
    component.form.setValue({ nombre: 'Nueva', color: '#123456' });
    expect(component.form.valid).toBe(true);
  });

  it('creates new tags and edits an existing tag through the service', () => {
    component.form.setValue({ nombre: 'Nueva etiqueta', color: '#abcdef' });
    component.save();
    expect(service.create).toHaveBeenCalledWith({ nombre: 'Nueva etiqueta', color: '#ABCDEF' });

    component.startEdit(savedTag);
    component.form.controls.nombre.setValue('Constitución y leyes');
    component.save();
    expect(service.update).toHaveBeenCalledWith(8, { nombre: 'Constitución y leyes', color: '#4F46E5' });
  });

  it('offers a retry when loading fails', () => {
    service.findAll.mockReturnValueOnce(throwError(() => new Error('Sin conexión')));
    component.loadTags();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Reintentar');
    component.loadTags();
    fixture.detectChanges();
    expect(component.loadFailed()).toBe(false);
  });
});
