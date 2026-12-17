import { Routes } from '@angular/router';
import { MainLayoutComponent } from './core/layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      // Javier — auth, usuarios y actividad.

      // Daniel — tests, etiquetas y rendimiento por etiqueta.

      // Miguel Ángel — preguntas y precisión.

      // Manuel — intentos, corrección, historial y evolución.
    ],
  },
];
