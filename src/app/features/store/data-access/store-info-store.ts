import { computed, inject, Injectable } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { StoreApi } from './store-api';

/** Thông tin quán dùng chung cho header, footer, trang chủ...
 *  providedIn root nên chỉ gọi API một lần cho cả app */
@Injectable({ providedIn: 'root' })
export class StoreInfoStore {
  private readonly api = inject(StoreApi);

  private readonly overviewRes = rxResource({ stream: () => this.api.getOverview() });

  readonly overview = computed(() => (this.overviewRes.hasValue() ? this.overviewRes.value() : null));
  readonly failed = computed(() => !!this.overviewRes.error());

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

  reload(): void {
    this.overviewRes.reload();
  }
}
