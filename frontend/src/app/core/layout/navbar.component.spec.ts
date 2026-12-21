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
    fixture.componentRef.setInput('userName', 'Lucía Romero');
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('nav a') as NodeListOf<HTMLAnchorElement>,
      (link) => link.textContent?.trim(),
    );
    expect(links).toEqual(['Catálogo', 'Mis tests', 'Mis intentos', 'Estadísticas']);
    (fixture.nativeElement.querySelector('.user-indicator') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.profile-menu a[href="/profile"]')?.textContent?.trim()).toBe('Mi perfil');
  });

  it('displays the current user name and initials when available', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.componentRef.setInput('userName', 'Lucía Romero');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.user-indicator').textContent).toContain('Lucía Romero');
    expect(fixture.nativeElement.querySelector('.avatar').textContent.trim()).toBe('LR');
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
    expect(fixture.nativeElement.querySelector('a[href="/admin/users"]')).not.toBeNull();
    expect(links).toContain('Nuevo test');
  });

  it('muestra «Historial» (historial global) solo a ADMIN y «Mis intentos» a todos', () => {
    const user = TestBed.createComponent(NavbarComponent);
    user.componentRef.setInput('isAdmin', false);
    user.detectChanges();
    const userLinks = Array.from(user.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>);
    expect(userLinks.map((l) => l.textContent?.trim())).not.toContain('Historial');
    expect(userLinks.find((l) => l.textContent?.trim() === 'Mis intentos')?.getAttribute('href')).toBe('/attempts');

    const admin = TestBed.createComponent(NavbarComponent);
    admin.componentRef.setInput('isAdmin', true);
    admin.detectChanges();
    const adminLinks = Array.from(admin.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>);
    expect(adminLinks.find((l) => l.textContent?.trim() === 'Historial')?.getAttribute('href')).toBe('/admin/attempts');
    expect(adminLinks.find((l) => l.textContent?.trim() === 'Mis intentos')?.getAttribute('href')).toBe('/attempts');
  });
});
