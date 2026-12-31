import { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest-guard';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  // Redirección inicial por defecto hacia el login del panel
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard/login',
  },

  // Zona de autenticacion solo accesible si no hay sesión activa
  {
    path: 'dashboard/login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },

  // Zona privada de la tienda (protegida con JWT)
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/layout/dashboard-layout/dashboard-layout').then(
        (m) => m.DashboardLayout,
      ),
  },

  {
    path: ':slug/producto/:id',
    loadComponent: () =>
      import('./features/vitrina/layout/vitrina-layout/vitrina-layout').then((m) => m.VitrinaLayout),
  },

  {
    path: ':slug',
    loadComponent: () =>
      import('././features/vitrina/layout/vitrina-layout/vitrina-layout').then((m) => m.VitrinaLayout),
  },

  // Cualquier ruta desconocida
  {
    path: '**',
    redirectTo: 'dashboard/login',
  },
];
