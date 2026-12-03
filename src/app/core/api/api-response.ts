import { map, OperatorFunction } from 'rxjs';

/** Khớp BaseResponse / BaseResponse<T> bên .NET */
export interface ApiResponse<T> {
  success: boolean;
  message?: string | null;
  data?: T;
  errorCode?: string;
  errors?: Record<string, string[]>;
  traceId?: string;
}

/** Lỗi đã chuẩn hoá: component chỉ cần đọc message để hiện cho khách */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

/** Bóc lớp vỏ BaseResponse, chỉ trả về data */
export function unwrap<T>(): OperatorFunction<ApiResponse<T>, T> {
  return map((res) => res.data as T);
}
