import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginPageComponent } from './features/auth/login-page/login-page.component';
import { RegisterPageComponent } from './features/auth/register-page/register-page.component';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';
import { TestCatalogPageComponent } from './features/tests/test-catalog-page.component';
import { ProfilePasswordComponent } from './features/users/profile-password/profile-password.component';
import { UserAdminListPageComponent } from './features/users/user-admin-list-page-component/user-admin-list-page-component';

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
      { path: '', pathMatch: 'full', redirectTo: 'tests' },
      // Javier — auth, usuarios y actividad.
      { path: 'profile', component: ProfilePasswordComponent },
      {
        path: 'admin/users',
        component: UserAdminListPageComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },

      // Daniel — tests, etiquetas y rendimiento por etiqueta.
      { path: 'tests', component: TestCatalogPageComponent },

      // Miguel Ángel — preguntas y precisión.

      // Manuel — intentos, corrección, historial y evolución.
    ],
  },
];