import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError, ApiResponse } from '@core/api/api-response';

/** Đổi mọi lỗi HTTP thành ApiError có message tiếng Việt */
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse)) {
        return throwError(() => err);
      }
      const body = err.error as ApiResponse<unknown> | null;
      const message =
        err.status === 0
          ? 'Không kết nối được máy chủ, vui lòng thử lại.'
          : (body?.message ?? 'Đã có lỗi xảy ra, vui lòng thử lại.');

      return throwError(() => new ApiError(err.status, body?.errorCode ?? 'UNKNOWN', message, body?.errors));
    }),
  );
