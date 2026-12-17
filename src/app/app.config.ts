import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  ArrowDown, ArrowRight, Bean, BookOpen, Calendar, Camera, Check, Clock, Coffee, Droplet, Flame, Hourglass,
  House, Laptop, LucideAngularModule, MapPin, Menu, Minus, Phone, Plus, X,
  ChevronRight, Search,
} from 'lucide-angular';

import { routes } from './app.routes';
import { apiUrlInterceptor } from '@core/http/api-url-interceptor';
import { errorInterceptor } from '@core/http/error-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),

    provideHttpClient(withFetch(), withInterceptors([apiUrlInterceptor, errorInterceptor])),
    provideClientHydration(withEventReplay()),
    importProvidersFrom(
      LucideAngularModule.pick({
        ArrowDown, ArrowRight, Bean, BookOpen, Calendar, Camera, Check, Clock, Coffee, Droplet, Flame, Hourglass,
        House, Laptop, MapPin, Menu, Minus, Phone, Plus, X, Search, ChevronRight,
      }),
    ),
  ],
};
