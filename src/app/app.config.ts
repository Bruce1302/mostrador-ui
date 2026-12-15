import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';
import { provideNgIconsConfig, provideIcons } from '@ng-icons/core';
import {
  lucideEye,
  lucideEyeOff,
  lucideLoaderCircle,
  lucideLock,
  lucideLogIn,
  lucideStore,
  lucideUser,
} from '@ng-icons/lucide';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, errorInterceptor])),
    provideNgIconsConfig({
      size: '1.25rem',
    }),
    provideIcons({
      lucideStore,
      lucideUser,
      lucideLock,
      lucideEye,
      lucideEyeOff,
      lucideLogIn,
      lucideLoaderCircle,
    }),
  ],
};
