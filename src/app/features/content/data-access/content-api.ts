import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiResponse } from '@core/api/api-response';

@Injectable({ providedIn: 'root' })
export class ContentApi {
  private readonly http = inject(HttpClient);

  /** Trả về câu thông báo của server để hiện cho khách */
  subscribeNewsletter(email: string, source = 'footer') {
    return this.http
      .post<ApiResponse<null>>('/api/newsletter/subscriptions', { email, source })
      .pipe(map((res) => res.message ?? 'Đăng ký thành công.'));
  }
}
