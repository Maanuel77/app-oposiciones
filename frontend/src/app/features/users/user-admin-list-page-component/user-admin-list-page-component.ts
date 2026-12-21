import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { RouterLink } from '@angular/router';
import {
  ProblemDetailResponse,
  RolUsuario,
  UserSummaryDto,
  UsuarioFiltro,
} from '../users.models';
import { UsersService } from '../users.service';

@Component({
  imports: [ReactiveFormsModule, NgbPagination, RouterLink],
  selector: 'app-user-admin-list-page',
  styleUrl: './user-admin-list-page-component.css',
  templateUrl: './user-admin-list-page-component.html',
})
export class UserAdminListPageComponent implements OnInit {
  private readonly usersService = inject(UsersService);

  protected readonly users = signal<UserSummaryDto[]>([]);
  protected readonly currentUserEmail = signal<string | null>(null);
  protected readonly selectedRol = signal<'' | RolUsuario>('');
  protected readonly loading = signal(false);
  protected readonly updatingId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(8);
  protected readonly totalResults = signal(0);

  filterForm = new FormGroup({
    busqueda: new FormControl(''),
    rol: new FormControl(''),
  });

  ngOnInit(): void {
    this.loadCurrentProfile();
    this.loadUsers(1);
  }

  protected loadCurrentProfile(): void {
    this.usersService.getProfile().subscribe({
      next: (profile) => {
        this.currentUserEmail.set(profile.email);
      },
      error: () => {
        this.currentUserEmail.set(null);
      },
    });
  }

  protected loadUsers(page: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.currentPage.set(page);

    const searchText = (this.filterForm.value.busqueda || '').trim();
    let nombre = '';
    let email = '';

    if (searchText.includes('@')) {
      email = searchText;
    } else {
      nombre = searchText;
    }

    const rawRol = this.filterForm.value.rol;
    let rol: '' | RolUsuario = '';
    if (rawRol === 'USER' || rawRol === 'ADMIN') {
      rol = rawRol;
    }

    const filtro: UsuarioFiltro = {
      nombre: nombre,
      email: email,
      rol: rol,
    };

    // NgbPagination usa páginas base 1 y Spring Data Pageable usa base 0.
    this.usersService.getAdminUsers(filtro, page - 1, this.pageSize()).subscribe({
      next: (response) => {
        this.users.set(response.content);
        this.totalResults.set(response.totalElements);
        this.currentPage.set(response.number + 1);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(
          this.getErrorMessage(err, 'No se pudo cargar la lista de usuarios.'),
        );
        this.loading.set(false);
      },
    });
  }

  protected onPageChange(page: number): void {
    this.loadUsers(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected applyFilters(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.loadUsers(1);
  }

  protected selectRoleFilter(rol: '' | RolUsuario): void {
    this.selectedRol.set(rol);
    this.filterForm.patchValue({ rol: rol });
    this.applyFilters();
  }

  protected changeRole(user: UserSummaryDto, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newRole = select.value as RolUsuario;

    if (newRole === user.rol) {
      return;
    }

    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.updatingId.set(user.id);

    this.usersService.updateRoleOrStatus(user.id, { rol: newRole }).subscribe({
      next: (updated) => {
        this.updatingId.set(null);
        this.replaceUser(updated);
        this.successMessage.set(`Rol actualizado para ${updated.email}.`);
      },
      error: (err: HttpErrorResponse) => {
        this.updatingId.set(null);
        select.value = user.rol;
        this.errorMessage.set(this.getErrorMessage(err, 'No se pudo cambiar el rol.'));
      },
    });
  }

  protected changeStatus(user: UserSummaryDto, event: Event): void {
    const input = event.target as HTMLInputElement;
    const newStatus = input.checked;

    if (newStatus === user.activo) {
      return;
    }

    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.updatingId.set(user.id);

    this.usersService.updateRoleOrStatus(user.id, { activo: newStatus }).subscribe({
      next: (updated) => {
        this.updatingId.set(null);
        this.replaceUser(updated);
        this.successMessage.set(`Estado actualizado para ${updated.email}.`);
      },
      error: (err: HttpErrorResponse) => {
        this.updatingId.set(null);
        input.checked = user.activo;
        this.errorMessage.set(this.getErrorMessage(err, 'No se pudo cambiar el estado.'));
      },
    });
  }

  protected isCurrentUser(user: UserSummaryDto): boolean {
    const email = this.currentUserEmail();
    if (!email) {
      return false;
    }
    return user.email.toLowerCase() === email.toLowerCase();
  }

  protected getInitials(nombre: string): string {
    const parts = nombre.trim().split(/\s+/).filter((p) => p.length > 0);
    if (parts.length === 0) {
      return '';
    }
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  protected getAvatarColorClass(id: number): string {
    const classes = [
      'admin-avatar-green',
      'admin-avatar-blue',
      'admin-avatar-purple',
      'admin-avatar-amber',
      'admin-avatar-teal',
      'admin-avatar-slate',
    ];
    return classes[Math.abs(id) % classes.length];
  }

  protected getRoleLabel(rol: RolUsuario): string {
    if (rol === 'ADMIN') {
      return 'Administrador';
    }
    return 'Opositor';
  }

  protected getRangeStart(): number {
    if (this.totalResults() === 0) {
      return 0;
    }
    return (this.currentPage() - 1) * this.pageSize() + 1;
  }

  protected getRangeEnd(): number {
    if (this.totalResults() === 0) {
      return 0;
    }
    return (this.currentPage() - 1) * this.pageSize() + this.users().length;
  }

  private replaceUser(updated: UserSummaryDto): void {
    const updatedList = this.users().map((item) => {
      if (item.id === updated.id) {
        return updated;
      }
      return item;
    });
    this.users.set(updatedList);
  }

  private getErrorMessage(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as ProblemDetailResponse | null;
    if (body) {
      if (typeof body.detail === 'string' && body.detail.trim().length > 0) {
        return body.detail;
      }
      if (typeof body.title === 'string' && body.title.trim().length > 0) {
        return body.title;
      }
    }
    return fallback;
  }
}
