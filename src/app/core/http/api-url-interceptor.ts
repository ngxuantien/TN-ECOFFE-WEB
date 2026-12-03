import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL } from '@core/api/api-config';

/** Ghép gốc URL của API vào các request '/api/...' */
export const apiUrlInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }
  return next(req.clone({ url: `${inject(API_BASE_URL)}${req.url}` }));
};
