import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { map, Observable } from 'rxjs';
import { ApiError } from '@core/api/api-response';
import { BookingApi } from '@features/booking/data-access/booking-api';
import {
  Reservation, RESERVATION_CODE_PREFIX, RESERVATION_STATUS_LABELS,
} from '@features/booking/data-access/booking-models';
import { OrderApi } from '@features/order/data-access/order-api';
import { Order, ORDER_STATUS_LABELS } from '@features/order/data-access/order-models';
import { RecentLookup, RecentLookups } from '@features/tracking/data-access/recent-lookups';
import { Field } from '@shared/components/field/field';
import { VndPipe } from '@shared/pipes/vnd-pipe';
import { formatDateTime } from '@shared/utils/date';
import { notBlank, phoneValidator } from '@shared/utils/phone';

type TrackResult = { type: 'order'; data: Order } | { type: 'reservation'; data: Reservation };

const MESSAGES = {
  code: 'Vui lòng nhập mã.',
  phone: 'Số điện thoại gồm 10 số, bắt đầu bằng 0.',
};

const normalizeCode = (code: string) => code.trim().replace(/^#/, '').toUpperCase();

@Component({
  selector: 'app-track-page',
  imports: [ReactiveFormsModule, LucideAngularModule, Field, VndPipe],
  templateUrl: './track-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackPage {
  private readonly orderApi = inject(OrderApi);
  private readonly bookingApi = inject(BookingApi);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly recent = inject(RecentLookups);

  readonly code = input<string>();
  readonly justCreated = input(false, { alias: 'new', transform: (value?: string) => value === '1' });

  protected readonly orderLabels = ORDER_STATUS_LABELS;
  protected readonly reservationLabels = RESERVATION_STATUS_LABELS;
  protected readonly formatDateTime = formatDateTime;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    code: ['', notBlank],
    phone: ['', phoneValidator],
  });

  protected readonly loading = signal(false);
  protected readonly failure = signal('');
  protected readonly confirming = signal(false);
  protected readonly result = signal<TrackResult | null>(null);

  protected readonly newCode = computed(() => {
    const code = this.justCreated() ? this.code() : undefined;
    const current = this.result()?.data;
    return current && (current.code !== code || current.status === 'cancelled') ? undefined : code;
  });

  private searched = false;

  constructor() {
    effect(() => {
      const code = this.code();
      if (code) this.form.controls.code.setValue(code);
    });

    effect(() => {
      const code = normalizeCode(this.code() ?? '');
      const saved = this.recent.items().find((item) => item.code === code);
      if (saved && !this.searched) untracked(() => this.open(saved));
    });
  }

  protected error(name: keyof typeof MESSAGES): string | null {
    const control = this.form.controls[name];
    return control.touched && control.invalid ? MESSAGES[name] : null;
  }

  protected isReservation(code: string): boolean {
    return normalizeCode(code).startsWith(RESERVATION_CODE_PREFIX);
  }

  protected open({ code, phone }: RecentLookup): void {
    this.form.setValue({ code, phone });
    this.search();
  }

  protected search(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;

    this.searched = true;
    const { code, phone } = this.form.getRawValue();
    const normalized = normalizeCode(code);
    this.result.set(null);
    this.run(
      this.isReservation(normalized)
        ? this.bookingApi.lookup(normalized, phone).pipe(map((data) => ({ type: 'reservation' as const, data })))
        : this.orderApi.lookup(normalized, phone).pipe(map((data) => ({ type: 'order' as const, data }))),
    );
  }

  protected cancel(current: TrackResult): void {
    const { code, phone } = current.data;
    this.run(
      current.type === 'reservation'
        ? this.bookingApi.cancel(code, phone).pipe(map((data) => ({ type: 'reservation' as const, data })))
        : this.orderApi.cancel(code, phone).pipe(map((data) => ({ type: 'order' as const, data }))),
    );
  }

  private run(request: Observable<TrackResult>): void {
    this.loading.set(true);
    this.failure.set('');
    this.confirming.set(false);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.result.set(result);
        this.recent.add(result.data);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.failure.set(err instanceof ApiError ? err.message : 'Đã có lỗi xảy ra, vui lòng thử lại.');
      },
    });
  }
}
