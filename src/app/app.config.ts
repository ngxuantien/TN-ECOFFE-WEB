import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  ArrowDown, ArrowRight, Bean, BookOpen, Calendar, Camera, Clock, Coffee, Handbag,
  House, Laptop, LucideAngularModule, MapPin, Menu, Phone, Plus, ShoppingCart, X,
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
      // Bấm link #menu, #booking... thì cuộn tới section; đổi trang thì về đầu trang
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    // withFetch: nên bật khi dùng SSR (Node có sẵn fetch)
    provideHttpClient(withFetch(), withInterceptors([apiUrlInterceptor, errorInterceptor])),
    // Hydration mặc định có HTTP transfer cache: dữ liệu GET server đã lấy được gửi kèm HTML,
    // trình duyệt dùng lại, không gọi API lần 2
    provideClientHydration(withEventReplay()),
    // Chỉ icon có trong danh sách này mới dùng được bằng <lucide-icon name="...">
    importProvidersFrom(
      LucideAngularModule.pick({
        ArrowDown, ArrowRight, Bean, BookOpen, Calendar, Camera, Clock, Coffee, Handbag,
        House, Laptop, MapPin, Menu, Phone, Plus, ShoppingCart, X,
      }),
    ),
  ],
};
