import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ApiError } from '@core/api/api-response';
import { BookingApi } from '@features/booking/data-access/booking-api';
import { ReservationSummary, RESERVATION_STATUS_LABELS } from '@features/booking/data-access/booking-models';
import { RecentLookups } from '@features/tracking/data-access/recent-lookups';
import { Field } from '@shared/components/field/field';
import { formatDateTime } from '@shared/utils/date';
import { normalizePhone, phoneValidator } from '@shared/utils/phone';

const normalizeCode = (code: string) => code.trim().replace(/^#/, '').toUpperCase();

const messageOf = (err: unknown) =>
  err instanceof ApiError ? err.message : 'Đã có lỗi xảy ra, vui lòng thử lại.';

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

  protected readonly form = inject(FormBuilder).nonNullable.group({ phone: ['', phoneValidator] });
  protected readonly cancelCode = new FormControl('', { nonNullable: true });

  protected readonly loading = signal(false);
  protected readonly failure = signal('');
  protected readonly cancelFailure = signal('');
  protected readonly searchedPhone = signal('');
  protected readonly results = signal<ReservationSummary[] | null>(null);
  protected readonly cancelling = signal<ReservationSummary | null>(null);
  private readonly bannerHidden = signal(false);

  protected readonly newCode = computed(() =>
    this.justCreated() && !this.bannerHidden() ? this.code() : undefined,
  );
  protected readonly recentPhones = computed(() => [...new Set(this.recent.items().map((item) => item.phone))]);
  protected readonly savedCode = computed(() => {
    const ending = this.cancelling()?.codeEnding;
    const saved = this.recent.items().find(
      (item) => ending && item.phone === this.searchedPhone() && item.code.endsWith(ending),
    );
    return saved?.code ?? '';
  });

  private openedFromLink = false;

  constructor() {
    effect(() => {
      const code = normalizeCode(this.code() ?? '');
      const saved = this.recent.items().find((item) => item.code === code);
      if (!saved || this.openedFromLink) return;

      this.openedFromLink = true;
      untracked(() => {
        this.form.setValue({ phone: saved.phone });
        this.load(saved.phone);
      });
    });
  }

  protected phoneError(): string | null {
    const { touched, invalid } = this.form.controls.phone;
    return touched && invalid ? 'Số điện thoại gồm 10 số, bắt đầu bằng 0.' : null;
  }

  protected open(phone: string): void {
    this.form.setValue({ phone });
    this.search();
  }

  protected search(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;

    this.openedFromLink = true;
    this.bannerHidden.set(true);
    this.load(normalizePhone(this.form.getRawValue().phone));
  }

  protected askCancel(reservation: ReservationSummary | null): void {
    this.cancelling.set(reservation);
    this.cancelFailure.set('');
    this.cancelCode.reset();
  }

  protected cancel(): void {
    const code = this.savedCode() || normalizeCode(this.cancelCode.value);
    const ending = this.cancelling()?.codeEnding;
    if (this.loading() || !ending) return;
    if (!code.endsWith(ending)) {
      this.cancelFailure.set(`Mã của lượt này kết thúc bằng ${ending}. Bạn kiểm tra lại nhé.`);
      return;
    }

    const phone = this.searchedPhone();
    this.loading.set(true);
    this.cancelFailure.set('');
    this.bookingApi
      .cancel(code, phone)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          if (code === normalizeCode(this.code() ?? '')) this.bannerHidden.set(true);
          this.load(phone);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.cancelFailure.set(messageOf(err));
        },
      });
  }

  private load(phone: string): void {
    this.loading.set(true);
    this.failure.set('');
    this.askCancel(null);
    if (phone !== this.searchedPhone()) this.results.set(null);
    this.searchedPhone.set(phone);

    this.bookingApi
      .lookup(phone)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservations) => {
          this.loading.set(false);
          this.results.set(reservations);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.results.set(null);
          this.failure.set(messageOf(err));
        },
      });
  }
}
