import { Component, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './navbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [NavbarComponent, RouterOutlet],
  template: `
    <app-navbar [isAdmin]="isAdmin()" />
    <main class="page-content">
      <router-outlet />
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: #f5f7fa; }
    .page-content { width: min(100% - 2rem, 76rem); margin: 0 auto; padding: clamp(1.25rem, 4vw, 2.5rem) 0; }
  `,
})
export class MainLayoutComponent {
  /**
   * Provisional presentation input. The route host must bind this to the
   * shared AuthService once issue #6 is integrated; this component does not
   * read tokens or perform authorization.
   */
  readonly isAdmin = input(false);
}
