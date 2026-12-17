import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/tests" aria-label="OpoPrep, catálogo de tests">OpoPrep</a>
      <nav class="navigation" aria-label="Navegación principal">
        <a routerLink="/tests" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Catálogo</a>
        <a routerLink="/attempts" routerLinkActive="active">Mis intentos</a>
        <a routerLink="/stats" routerLinkActive="active">Estadísticas</a>
        @if (isAdmin()) {
          <span class="admin-divider" aria-hidden="true"></span>
          <a routerLink="/tests/new" routerLinkActive="active">Nuevo test</a>
          <a routerLink="/questions" routerLinkActive="active">Banco de preguntas</a>
          <a routerLink="/tags" routerLinkActive="active">Etiquetas</a>
          <a routerLink="/users" routerLinkActive="active">Usuarios</a>
        }
      </nav>
    </header>
  `,
  styles: `
    :host { display: block; }
    .topbar { display: flex; align-items: center; gap: 2rem; min-height: 4.5rem; padding: .75rem clamp(1rem, 4vw, 3rem); background: #fff; border-bottom: 1px solid #e1e6ed; }
    .brand { color: #23324a; font-size: 1.25rem; font-weight: 750; letter-spacing: -.03em; text-decoration: none; }
    .navigation { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; }
    .navigation a { padding: .55rem .75rem; border-radius: .55rem; color: #59677a; font-size: .92rem; text-decoration: none; }
    .navigation a:hover, .navigation a.active { background: #edf3fa; color: #285d98; }
    .admin-divider { height: 1.5rem; margin: 0 .4rem; border-left: 1px solid #d8dee8; }
    @media (max-width: 760px) { .topbar { align-items: flex-start; flex-direction: column; gap: .6rem; } .navigation { gap: .15rem; } }
  `,
})
export class NavbarComponent {
  readonly isAdmin = input(false);
}
