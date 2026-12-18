// [IA MODIFICADA]
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginRequest } from '../../../core/models/auth.model';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
})
export class LoginPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  enviando = signal(false);
  mostrarPassword = signal(false);

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
  });

  alternarPassword(): void {
    if (this.mostrarPassword()) {
      this.mostrarPassword.set(false);
    } else {
      this.mostrarPassword.set(true);
    }
  }

  tipoPassword(): string {
    if (this.mostrarPassword()) {
      return 'text';
    } else {
      return 'password';
    }
  }

  etiquetaBotonPassword(): string {
    if (this.mostrarPassword()) {
      return 'Ocultar contraseña';
    } else {
      return 'Mostrar contraseña';
    }
  }

  submit(): void {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      return;
    }

    const email = this.loginForm.value.email;
    const password = this.loginForm.value.password;
    if (!email || !password) {
      return;
    }

    const request: LoginRequest = {
      email: email,
      password: password,
    };

    this.enviando.set(true);
    this.authService.login(request).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigate(['/tests']);
      },
      error: () => {
        this.enviando.set(false);
      },
    });
  }
}