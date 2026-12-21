import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/tests" aria-label="Oposita, catálogo de tests">
        <img class="brand-mark" src="/images/logo.webp" alt="" width="32" height="32" /><span>Oposita</span>
        @if (isAdmin()) { <small>ADMIN</small> }
      </a>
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
          <a routerLink="/admin/attempts" routerLinkActive="active">Historial</a>
        }
      </nav>
      @if (userName()) {
        <div class="user-indicator">
          <span>{{ userName() }}</span><span class="avatar" aria-hidden="true">{{ initials() }}</span>
        </div>
      }
    </header>
  `,
  styles: `
    :host { display: block; }
    .topbar { display: flex; align-items: center; gap: clamp(1rem, 3vw, 3rem); min-height: 4.75rem; padding: .65rem max(1rem, calc((100vw - 70rem) / 2)); background: #fff; border-bottom: 1px solid #e5ebe7; }
    .brand { display: inline-flex; align-items: center; gap: .45rem; flex:none; color: #123d32; font-size: 1.35rem; font-weight: 760; letter-spacing: -.04em; text-decoration: none; }
    .brand-mark { width: 2rem; height: 2rem; object-fit: contain; }
    .brand small { margin-left: .2rem; color: #087147; font-size: .65rem; font-weight: 750; letter-spacing: .04em; }
    .navigation { display: flex; flex: 1; flex-wrap: wrap; align-items: center; gap: .25rem; }
    .navigation a { position: relative; padding: .75rem .8rem; color: #4b625a; font-size: .88rem; font-weight: 560; text-decoration: none; white-space: nowrap; }
    .navigation a:hover, .navigation a.active { color: #00633f; }
    .navigation a.active::after { position: absolute; right: .8rem; bottom: -.66rem; left: .8rem; height: 3px; border-radius: 3px 3px 0 0; background: #00633f; content: ''; }
    .admin-divider { height: 1.4rem; margin: 0 .45rem; border-left: 1px solid #dce5df; }
    .user-indicator { display:flex; align-items:center; gap:.65rem; flex:none; color:#123d32; font-size:.85rem; font-weight:650; }
    .avatar { display:grid; width:2.25rem; height:2.25rem; place-items:center; border-radius:50%; color:#006142; background:#e2ebe5; font-size:.8rem; }
    @media (max-width: 760px) { .topbar { align-items: flex-start; flex-direction: column; gap: .35rem; padding: .75rem 1rem; } .navigation { width: 100%; gap: 0; } .navigation a { padding: .6rem .55rem; font-size: .82rem; } .navigation a.active::after { bottom: -.15rem; right: .55rem; left: .55rem; } }
  `,
})
export class NavbarComponent {
  readonly isAdmin = input(false);
  readonly userName = input('');

  initials(): string {
    return this.userName().trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toLocaleUpperCase();
  }
}
