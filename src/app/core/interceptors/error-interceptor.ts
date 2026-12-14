import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { toast } from '@spartan-ng/brain/sonner';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';
import { ErrorResponse } from '../models/error.model';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const apiError = error.error as ErrorResponse | undefined;
      const esLogin = req.url.includes('/auth/login');

      if (error.status === 401 && !esLogin)
      {
        toast.error('Tu sesión expiró. Vuelve a iniciar sesión.');
        authService.logout();
      }
      else if (error.status === 0)
      {
        toast.error('No se pudo conectar con el servidor. Revisa tu conexión.');
      }
      else
      {
        const mensaje = apiError?.message ?? 'Ocurrió un error inesperado al procesar la solicitud.';
        toast.error(mensaje);
      }

      return throwError(() => error);
    }),
  );
};
