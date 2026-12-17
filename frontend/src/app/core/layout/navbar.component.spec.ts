import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('shows common links and hides administration links for a regular user', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.componentRef.setInput('isAdmin', false);
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>,
      (link) => link.textContent?.trim(),
    );
    expect(links).toEqual(['OpoPrep', 'Catálogo', 'Mis intentos', 'Estadísticas']);
  });

  it('shows administration links only when isAdmin is true', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.componentRef.setInput('isAdmin', true);
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>,
      (link) => link.textContent?.trim(),
    );
    expect(links).toContain('Etiquetas');
    expect(links).toContain('Usuarios');
    expect(links).toContain('Nuevo test');
  });
});
