import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { StoreApi } from './store-api';

/** Thông tin quán dùng chung cho header, footer, trang chủ...
 *  providedIn root nên chỉ gọi API một lần cho cả app */
@Injectable({ providedIn: 'root' })
export class StoreInfoStore {
  private readonly api = inject(StoreApi);

  /** null khi chưa tải xong hoặc lỗi: giao diện vẫn hiện được, chỉ thiếu thông tin quán */
  readonly overview = toSignal(this.api.getOverview().pipe(catchError(() => of(null))), { initialValue: null });

  readonly info = computed(() => this.overview()?.info ?? null);
  readonly today = computed(() => this.overview()?.today ?? null);
  readonly openingHours = computed(() => this.overview()?.openingHours ?? []);
  readonly name = computed(() => this.info()?.name ?? 'Trung Nguyên E-Coffee Gia Viên');

  /** social.zalo có thể là link OA hoặc số điện thoại; không có thì dùng SĐT quán */
  readonly zaloUrl = computed(() => {
    const info = this.info();
    const value = info?.social.zalo ?? info?.phone;
    if (!value) return null;
    if (value.startsWith('http')) return value;
    const digits = value.replace(/\D/g, '');
    return digits ? `https://zalo.me/${digits}` : null;
  });
}
