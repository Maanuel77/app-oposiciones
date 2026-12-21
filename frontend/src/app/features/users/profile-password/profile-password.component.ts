import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ChangePasswordRequestDto,
  ProblemDetailResponse,
  RolUsuario,
  UserProfileDto,
} from '../users.models';
import { UsersService } from '../users.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-profile-password',
  styleUrl: './profile-password.component.css',
  templateUrl: './profile-password.component.html',
})
export class ProfilePasswordComponent implements OnInit {
  private readonly usersService = inject(UsersService);
  private readonly location = inject(Location);

  protected readonly profile = signal<UserProfileDto | null>(null);
  protected readonly loadingProfile = signal(false);
  protected readonly saving = signal(false);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly fieldErrors = signal<string[]>([]);

  passwordForm = new FormGroup({
    passwordActual: new FormControl('', Validators.required),
    nuevaPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(100),
    ]),
    confirmacionPassword: new FormControl('', Validators.required),
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  isInvalidField(field: string) {
    return (
      this.passwordForm.get(field)?.invalid &&
      (this.passwordForm.get(field)?.dirty || this.passwordForm.get(field)?.touched)
    );
  }

  protected onCancel(): void {
    this.passwordForm.reset();
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.fieldErrors.set([]);
    this.location.back();
  }

  protected loadProfile(): void {
    this.loadingProfile.set(true);
    this.usersService.getProfile().subscribe({
      next: (data) => {
        this.profile.set(data);
        this.loadingProfile.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.getErrorMessage(err, 'No se pudo cargar el perfil.'));
        this.loadingProfile.set(false);
      },
    });
  }

  protected onSubmit(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.fieldErrors.set([]);

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const passwordActual = this.passwordForm.value.passwordActual || '';
    const nuevaPassword = this.passwordForm.value.nuevaPassword || '';
    const confirmacionPassword = this.passwordForm.value.confirmacionPassword || '';

    if (passwordActual.trim().length === 0) {
      this.errorMessage.set('La contraseña actual es obligatoria.');
      return;
    }

    if (nuevaPassword.trim().length === 0) {
      this.errorMessage.set('La nueva contraseña es obligatoria.');
      return;
    }

    if (nuevaPassword !== confirmacionPassword) {
      this.errorMessage.set('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    const dto: ChangePasswordRequestDto = {
      passwordActual,
      nuevaPassword,
      confirmacionPassword,
    };

    this.saving.set(true);
    this.usersService.changePassword(dto).subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set('Contraseña actualizada correctamente.');
        this.passwordForm.reset();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(this.getErrorMessage(err, 'No se pudo cambiar la contraseña.'));
        this.fieldErrors.set(this.getFieldErrors(err));
      },
    });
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

  protected getRoleBadgeClass(rol: RolUsuario): string {
    if (rol === 'ADMIN') {
      return 'text-bg-primary';
    }
    return 'profile-role-badge';
  }

  protected getStatusBadgeClass(activo: boolean): string {
    if (activo) {
      return 'text-bg-success';
    }
    return 'text-bg-danger';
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

  private getFieldErrors(err: HttpErrorResponse): string[] {
    const body = err.error as ProblemDetailResponse | null;
    if (body && body.errors) {
      return Object.values(body.errors);
    }
    return [];
  }
}
