import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { Observable } from 'rxjs';
import { ApiError } from '@core/api/api-response';
import { BookingApi } from '@features/booking/data-access/booking-api';
import { Reservation, RESERVATION_STATUS_LABELS } from '@features/booking/data-access/booking-models';
import { RecentLookup, RecentLookups } from '@features/tracking/data-access/recent-lookups';
import { Field } from '@shared/components/field/field';
import { formatDateTime } from '@shared/utils/date';
import { notBlank, phoneValidator } from '@shared/utils/phone';

const MESSAGES = {
  code: 'Vui lòng nhập mã.',
  phone: 'Số điện thoại gồm 10 số, bắt đầu bằng 0.',
};

const normalizeCode = (code: string) => code.trim().replace(/^#/, '').toUpperCase();

@Component({
  selector: 'app-track-page',
  imports: [ReactiveFormsModule, LucideAngularModule, Field],
  templateUrl: './track-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackPage {
  private readonly bookingApi = inject(BookingApi);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly recent = inject(RecentLookups);

  readonly code = input<string>();
  readonly justCreated = input(false, { alias: 'new', transform: (value?: string) => value === '1' });

  protected readonly statusLabels = RESERVATION_STATUS_LABELS;
  protected readonly formatDateTime = formatDateTime;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    code: ['', notBlank],
    phone: ['', phoneValidator],
  });

  protected readonly loading = signal(false);
  protected readonly failure = signal('');
  protected readonly confirming = signal(false);
  protected readonly result = signal<Reservation | null>(null);

  protected readonly newCode = computed(() => {
    const code = this.justCreated() ? this.code() : undefined;
    const current = this.result();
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

  protected open({ code, phone }: RecentLookup): void {
    this.form.setValue({ code, phone });
    this.search();
  }

  protected search(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;

    this.searched = true;
    const { code, phone } = this.form.getRawValue();
    this.result.set(null);
    this.run(this.bookingApi.lookup(normalizeCode(code), phone));
  }

  protected cancel({ code, phone }: Reservation): void {
    this.run(this.bookingApi.cancel(code, phone));
  }

  private run(request: Observable<Reservation>): void {
    this.loading.set(true);
    this.failure.set('');
    this.confirming.set(false);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (reservation) => {
        this.loading.set(false);
        this.result.set(reservation);
        this.recent.add(reservation);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.failure.set(err instanceof ApiError ? err.message : 'Đã có lỗi xảy ra, vui lòng thử lại.');
      },
    });
  }
}
