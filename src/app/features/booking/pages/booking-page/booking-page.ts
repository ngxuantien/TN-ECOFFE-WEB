import {
  ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, linkedSignal, signal,
} from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ApiError } from '@core/api/api-response';
import { BookingApi } from '@features/booking/data-access/booking-api';
import { Reservation } from '@features/booking/data-access/booking-models';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { Field } from '@shared/components/field/field';
import { dayName, formatDateTime, listDays, shortDate } from '@shared/utils/date';
import { notBlank, phoneValidator } from '@shared/utils/phone';

const BOOKING_DAYS = 8;
const MAX_GUESTS = 20;
const DEFAULT_GUESTS = 2;

const MESSAGES = {
  customerName: 'Vui lòng nhập họ tên.',
  phone: 'Số điện thoại gồm 10 số, bắt đầu bằng 0.',
};

const clampGuests = (value: number) => Math.min(MAX_GUESTS, Math.max(1, value));

const parseGuests = (value?: string): number => {
  const guests = Number(value);
  return Number.isInteger(guests) && guests > 0 ? clampGuests(guests) : DEFAULT_GUESTS;
};

@Component({
  selector: 'app-booking-page',
  imports: [RouterLink, ReactiveFormsModule, LucideAngularModule, Field],
  templateUrl: './booking-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingPage {
  private readonly api = inject(BookingApi);
  private readonly store = inject(StoreInfoStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly requestedDate = input<string | undefined>(undefined, { alias: 'date' });
  readonly requestedTime = input<string | undefined>(undefined, { alias: 'time' });
  readonly requestedGuests = input(DEFAULT_GUESTS, { alias: 'guests', transform: parseGuests });

  protected readonly maxGuests = MAX_GUESTS;
  protected readonly shortDate = shortDate;
  protected readonly formatDateTime = formatDateTime;

  protected readonly today = computed(() => this.store.today()?.date ?? '');
  protected readonly days = computed(() =>
    listDays(this.today(), BOOKING_DAYS).map((value) => ({ value, name: dayName(value, this.today()) })),
  );
  protected readonly date = linkedSignal(() => {
    const requested = this.requestedDate();
    return requested && this.days().some((d) => d.value === requested) ? requested : this.today();
  });
  protected readonly guests = linkedSignal(() => this.requestedGuests());

  protected readonly availabilityRes = rxResource({
    params: () => this.date() || undefined,
    stream: ({ params }) => this.api.getAvailability(params),
  });
  protected readonly availability = computed(() =>
    this.availabilityRes.hasValue() ? this.availabilityRes.value() : null,
  );

  protected readonly slots = computed(() => {
    const guests = this.guests();
    return (this.availability()?.slots ?? []).map((slot) => ({
      ...slot,
      available: slot.areas.some((a) => a.remaining >= guests),
    }));
  });

  protected readonly time = linkedSignal<{ time: string; available: boolean }[], string>({
    source: this.slots,
    computation: (slots, previous) => {
      const wanted = previous?.value || this.requestedTime();
      return slots.some((s) => s.time === wanted && s.available) ? wanted! : '';
    },
  });

  protected readonly areas = computed(() => {
    const seats = new Map(this.slots().find((s) => s.time === this.time())?.areas.map((a) => [a.areaId, a.remaining]));
    return (this.availability()?.areas ?? []).map((area) => {
      const remaining = this.time() ? (seats.get(area.id) ?? 0) : null;
      return { ...area, remaining, available: remaining !== null && remaining >= this.guests() };
    });
  });

  protected readonly areaId = linkedSignal<{ id: string; available: boolean }[], string>({
    source: this.areas,
    computation: (areas, previous) => {
      const kept = areas.find((a) => a.id === previous?.value && a.available);
      return kept?.id ?? areas.find((a) => a.available)?.id ?? '';
    },
  });
  protected readonly area = computed(() => this.areas().find((a) => a.id === this.areaId()) ?? null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    customerName: ['', [notBlank, Validators.maxLength(100)]],
    phone: ['', phoneValidator],
    note: ['', Validators.maxLength(300)],
  });

  protected readonly sending = signal(false);
  protected readonly failure = signal('');
  protected readonly reservation = signal<Reservation | null>(null);

  protected changeGuests(step: number): void {
    this.guests.update((g) => clampGuests(g + step));
  }

  protected error(name: keyof typeof MESSAGES): string | null {
    const control = this.form.controls[name];
    return control.touched && control.invalid ? MESSAGES[name] : null;
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.areaId() || this.sending()) return;

    this.sending.set(true);
    this.failure.set('');
    this.api
      .create({
        ...this.form.getRawValue(),
        date: this.date(),
        time: this.time(),
        guests: this.guests(),
        areaId: this.areaId(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reservation) => {
          this.sending.set(false);
          this.reservation.set(reservation);
          window.scrollTo({ top: 0 });
        },
        error: (err: unknown) => {
          this.sending.set(false);
          this.failure.set(err instanceof ApiError ? err.message : 'Chưa gửi được yêu cầu, vui lòng thử lại.');
          this.availabilityRes.reload();
        },
      });
  }
}
