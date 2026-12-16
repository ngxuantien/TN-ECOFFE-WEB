import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { ContactRequest, GalleryImage, PageContent, PageLink } from './content-models';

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

  getGallery() {
    return this.http.get<ApiResponse<{ gallery: GalleryImage[] }>>('/api/home').pipe(map((res) => res.data?.gallery ?? []));
  }

  sendContact(request: ContactRequest) {
    return this.http.post<ApiResponse<null>>('/api/contact', request).pipe(map((res) => res.message ?? 'Đã gửi lời nhắn.'));
  }

  /** Trả về câu thông báo của server để hiện cho khách */
  subscribeNewsletter(email: string, source = 'footer') {
    return this.http
      .post<ApiResponse<null>>('/api/newsletter/subscriptions', { email, source })
      .pipe(map((res) => res.message ?? 'Đăng ký thành công.'));
  }
}
