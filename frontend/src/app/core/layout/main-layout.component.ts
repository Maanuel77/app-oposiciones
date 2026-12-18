import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Usuario } from '../models/usuario.model';
import { NavbarComponent } from './navbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [NavbarComponent, RouterOutlet],
  template: `
    <app-navbar [isAdmin]="isAdmin" [userName]="userName" />
    <main class="page-content">
      <router-outlet />
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: #f2f5f3; color: #123d32; }
    .page-content { width: min(100% - 2rem, 70rem); margin: 0 auto; padding: clamp(1.5rem, 3.5vw, 2.75rem) 0; }
  `,
})
export class MainLayoutComponent {
  private readonly user = this.readUser();
  readonly isAdmin = this.user?.rol === 'ADMIN';
  readonly userName = this.user?.nombre ?? '';

  private readUser(): Pick<Usuario, 'nombre' | 'rol'> | null {
    try {
      const raw = localStorage.getItem(environment.userStorageKey);
      if (!raw) return null;
      const user = JSON.parse(raw) as Partial<Usuario>;
      return typeof user.nombre === 'string' && (user.rol === 'USER' || user.rol === 'ADMIN')
        ? { nombre: user.nombre, rol: user.rol } : null;
    } catch { return null; }
  }
}
