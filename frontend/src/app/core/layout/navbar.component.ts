import { Component, input, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  host: { '(keydown.escape)': 'closeMenus()' },
})
export class NavbarComponent {
  readonly isAdmin = input(false);
  readonly userName = input('');
  readonly logoutRequested = output<void>();
  readonly menuOpen = signal(false);
  readonly profileOpen = signal(false);

  initials(): string {
    return this.userName().trim().split(/\s+/).slice(0, 2).map(part => part[0] ?? '').join('').toLocaleUpperCase();
  }

  closeMenus(): void {
    this.menuOpen.set(false);
    this.profileOpen.set(false);
  }

  logout(): void {
    this.closeMenus();
    this.logoutRequested.emit();
  }
}
