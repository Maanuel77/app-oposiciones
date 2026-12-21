import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Usuario } from '../models/usuario.model';
import { NavbarComponent } from './navbar.component';
import { ExamViewState } from '../../features/attempts/services/exam-view-state';
import { AuthService } from '../../features/auth/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [NavbarComponent, RouterOutlet],
  template: `
    @if (!showExamHeader()) {
      <app-navbar [isAdmin]="isAdmin" [userName]="userName" (logoutRequested)="logout()" />
    }
    <main class="page-content" [class.exam-content]="showExamHeader()">
      <router-outlet />
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: #f2f5f3; color: #123d32; }
    .page-content { width: min(100% - 2rem, 70rem); margin: 0 auto; padding: clamp(1.5rem, 3.5vw, 2.75rem) 0; }
    .page-content.exam-content { width: 100%; padding: 0; }
  `,
})
export class MainLayoutComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly examView = inject(ExamViewState);
  private readonly auth = inject(AuthService);
  readonly examMode = signal(false);
  readonly showExamHeader = computed(() => this.examMode() && !this.examView.completed());
  private readonly user = this.readUser();
  readonly isAdmin = this.user?.rol === 'ADMIN';
  readonly userName = this.user?.nombre ?? '';

  constructor() {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        let current = this.route.snapshot;
        while (current.firstChild) current = current.firstChild;
        this.examMode.set(current.data['examMode'] === true);
      }
    });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }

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
