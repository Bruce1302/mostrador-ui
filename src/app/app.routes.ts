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
      import('./features/dashboard/layout/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayout),
  },

  /*
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/layout/dashboard-layout').then((m) => m.Layout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'productos' },/*
      {
        path: 'productos',
        loadComponent: () =>
          import('./features/dashboard/productos/productos').then((m) => m.Productos),
      },
      {
        path: 'categorias',
        loadComponent: () =>
          import('./features/dashboard/categorias/categorias').then((m) => m.Categorias),
      },
      {
        path: 'tienda',
        loadComponent: () =>
          import('./features/dashboard/tienda/tienda').then((m) => m.Tienda),
      },
    ],
  },
  */

  // Vitrina pública (siempre al final para no colisionar con /dashboard)
  /*
  {
    path: ':slug',
    loadComponent: () =>
      import('./features/vitrina/tienda-publica/tienda-publica').then((m) => m.TiendaPublica),
  },
  {
    path: ':slug/producto/:id',
    loadComponent: () =>
      import('./features/vitrina/producto-detalle/producto-detalle').then((m) => m.ProductoDetalle),
  },
  */

  // Cualquier ruta desconocida
  {
    path: '**',
    redirectTo: 'dashboard/login',
  },
];
