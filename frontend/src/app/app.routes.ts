import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginPageComponent } from './features/auth/login-page/login-page.component';
import { RegisterPageComponent } from './features/auth/register-page/register-page.component';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  // Javier — auth
  // [PROPIA]
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },

  {
    path: '',
    component: MainLayoutComponent,
    // [PROPIA]
    canActivate: [authGuard],
    children: [
      // Javier — usuarios y actividad.

      // Daniel — tests, etiquetas y rendimiento por etiqueta.

      // Miguel Ángel — preguntas y precisión.

      // Manuel — intentos, corrección, historial y evolución.
    ],
  },
];