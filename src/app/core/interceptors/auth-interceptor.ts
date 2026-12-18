import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.token();

  // Solo adjuntamos el JWT si hay token y la petición va a nuestra API privada
  const esApiPropia = req.url.startsWith(environment.apiUrl);
  const esRutaPublica = req.url.includes('/auth/') || req.url.includes('/public/');

  if (!token || !esApiPropia || esRutaPublica)
    return next(req);

  // HttpRequest es inmutable en Angular y por eso usamos .clone()
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  return next(authReq);
};
