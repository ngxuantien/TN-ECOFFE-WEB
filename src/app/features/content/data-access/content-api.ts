import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { PageContent, PageLink } from './content-models';

@Injectable({ providedIn: 'root' })
export class ContentApi {
  private readonly http = inject(HttpClient);

  getPolicies() {
    return this.http
      .get<ApiResponse<PageLink[]>>('/api/pages', { params: { kind: 'policy' } })
      .pipe(unwrap<PageLink[]>());
  }

  getPage(slug: string) {
    return this.http
      .get<ApiResponse<PageContent>>(`/api/pages/${encodeURIComponent(slug)}`)
      .pipe(unwrap<PageContent>());
  }

  /** Trả về câu thông báo của server để hiện cho khách */
  subscribeNewsletter(email: string, source = 'footer') {
    return this.http
      .post<ApiResponse<null>>('/api/newsletter/subscriptions', { email, source })
      .pipe(map((res) => res.message ?? 'Đăng ký thành công.'));
  }
}
