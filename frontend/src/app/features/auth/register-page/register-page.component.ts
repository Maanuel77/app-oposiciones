// [IA MODIFICADA]
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RegisterRequest } from '../../../core/models/auth.model';
import { passwordMatchValidator } from '../password-match.validator';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.css',
})
export class RegisterPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  enviando = signal(false);

  registerForm = new FormGroup(
    {
      nombre: new FormControl('', Validators.required),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
      confirmPassword: new FormControl('', Validators.required),
    },
    { validators: passwordMatchValidator },
  );

  isValidField(field: string): boolean {
    const control = this.registerForm.get(field);
    if (control && control.valid && (control.touched || control.dirty)) {
      return true;
    } else {
      return false;
    }
  }

  submit(): void {
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      return;
    }

    const nombre = this.registerForm.value.nombre;
    const email = this.registerForm.value.email;
    const password = this.registerForm.value.password;
    if (!nombre || !email || !password) {
      return;
    }

    const request: RegisterRequest = {
      nombre: nombre,
      email: email,
      password: password,
    };

    this.enviando.set(true);
    this.authService.register(request).subscribe({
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