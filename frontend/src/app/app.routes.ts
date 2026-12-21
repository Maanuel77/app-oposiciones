import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { LoginPageComponent } from './features/auth/login-page/login-page.component';
import { RegisterPageComponent } from './features/auth/register-page/register-page.component';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';
import { TestCatalogPageComponent } from './features/tests/test-catalog-page.component';
import { ProfilePasswordComponent } from './features/users/profile-password/profile-password.component';
import { UserAdminListPageComponent } from './features/users/user-admin-list-page-component/user-admin-list-page-component';
import { TestFormPageComponent } from './features/tests/test-form-page.component';
import { roleGuard } from './core/auth/role.guard';
import { TagManagementPageComponent } from './features/tags/tag-management-page.component';
import { ATTEMPT_DETAIL_PATH } from './features/attempts/attempt-routes';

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
      { path: 'tests/new', component: TestFormPageComponent },
      { path: 'tests/:testId/edit', component: TestFormPageComponent },
      { path: 'tags', component: TagManagementPageComponent, canActivate: [roleGuard], data: { roles: ['ADMIN'] } },

      // Miguel Ángel — preguntas y precisión.
      {
        path: 'questions',
        loadComponent: () => import('./features/questions/pages/question-bank-page.component')
          .then(m => m.QuestionBankPageComponent),
      },
      {
        path: 'questions/preview/:testId',
        loadComponent: () => import('./features/questions/pages/test-admin-preview.component')
          .then(m => m.TestAdminPreviewComponent),
      },

      // Manuel — intentos, corrección, historial y evolución.
      {
        // Corrección de un intento (#18). El enlace lo usará el historial (#19); la API autoriza (dueño o ADMIN).
        path: ATTEMPT_DETAIL_PATH,
        loadComponent: () =>
          import('./features/attempts/pages/attempt-detail-page.component').then((m) => m.AttemptDetailPageComponent),
      },
      {
        // Historial propio paginado (#19). «Mis intentos» del navbar ya apunta aquí. No choca con attempts/:id.
        path: 'attempts',
        data: { scope: 'me' },
        loadComponent: () =>
          import('./features/attempts/pages/attempt-history-page.component').then((m) => m.AttemptHistoryPageComponent),
      },
      {
        // Historial global (#19), solo ADMIN: la guarda oculta la ruta y GET /api/admin/attempts vuelve a autorizar.
        path: 'admin/attempts',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'], scope: 'admin' },
        loadComponent: () =>
          import('./features/attempts/pages/attempt-history-page.component').then((m) => m.AttemptHistoryPageComponent),
      },
      {
        // Dashboard de estadísticas (#20). «Estadísticas» del navbar ya apunta aquí; la API autoriza cada gráfico.
        path: 'stats',
        loadComponent: () =>
          import('./features/stats/stats-dashboard/stats-dashboard-page.component').then(
            (m) => m.StatsDashboardPageComponent,
          ),
      },
      {
        // Mismo enlace que ya usa el botón «Realizar test» del catálogo (#9): /tests/:id/attempt
        path: 'tests/:testId/attempt',
        data: { examMode: true },
        loadComponent: () =>
          import('./features/attempts/pages/take-exam-page.component').then((m) => m.TakeExamPageComponent),
      },
    ],
  },
];
