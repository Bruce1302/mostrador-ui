import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';
import { provideNgIconsConfig, provideIcons } from '@ng-icons/core';
import {
  lucideChevronDown,
  lucideChevronLeft,
  lucideChevronRight,
  lucideClock,
  lucideExternalLink,
  lucideEye,
  lucideEyeOff,
  lucideImagePlus,
  lucideLink,
  lucideLoader2,
  lucideLoaderCircle,
  lucideLock,
  lucideLogIn,
  lucideLogOut,
  lucideMapPin,
  lucideMessageCircle,
  lucidePencil,
  lucidePlus,
  lucideRotateCcw,
  lucideSearch,
  lucideSettings,
  lucideSlidersHorizontal,
  lucideStar,
  lucideStore,
  lucideTrash2,
  lucideTriangleAlert,
  lucideUser,
  lucideX,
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
      lucideEye,
      lucideEyeOff,
      lucideExternalLink,
      lucideLink,
      lucideLoaderCircle,
      lucideLock,
      lucideLogIn,
      lucideLogOut,
      lucidePencil,
      lucidePlus,
      lucideSearch,
      lucideSettings,
      lucideSlidersHorizontal,
      lucideStore,
      lucideTrash2,
      lucideUser,
      lucideX,
      lucideLoader2,
      lucideRotateCcw,
      lucideTriangleAlert,
      lucideChevronLeft,
      lucideChevronRight,
      lucideStar,
      lucideMessageCircle,
      lucideImagePlus,
      lucideChevronDown,
      lucideClock,
      lucideMapPin,
    }),
  ],
};
