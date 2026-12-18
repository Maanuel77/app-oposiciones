import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';
import { TestCatalogPageComponent } from './features/tests/test-catalog-page.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tests' },
      // Javier — auth, usuarios y actividad.

      // Daniel — tests, etiquetas y rendimiento por etiqueta.
      { path: 'tests', component: TestCatalogPageComponent },

      // Miguel Ángel — preguntas y precisión.

      // Manuel — intentos, corrección, historial y evolución.
    ],
  },
];
