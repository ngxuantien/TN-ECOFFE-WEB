import { InjectionToken } from '@angular/core';
import { environment } from '@env/environment';

/** Gốc URL của API .NET; component chỉ gọi '/api/...', interceptor tự ghép */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl,
});
