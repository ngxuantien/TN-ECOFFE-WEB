import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { BookingApi } from '@features/booking/data-access/booking-api';
import { TodayHours } from '@features/store/data-access/store-models';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { addDays } from '@shared/utils/date';

const MAX_DAYS_AHEAD = 7;
const PREFERRED_TIME = '19:00';

@Component({
  selector: 'app-booking-cta',
  imports: [SectionHeading],
  templateUrl: './booking-cta.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingCta {
  private readonly router = inject(Router);
  private readonly bookingApi = inject(BookingApi);

  readonly today = input<TodayHours | null>(null);

  protected readonly guestOptions = [1, 2, 3, 4, 5, 6, 7, 8];
  protected readonly guests = signal(2);

  protected readonly minDate = computed(() => this.today()?.date ?? '');
  protected readonly maxDate = computed(() => (this.minDate() ? addDays(this.minDate(), MAX_DAYS_AHEAD) : ''));
  protected readonly date = linkedSignal(() => this.minDate());

  protected readonly availabilityRes = rxResource({
    params: () => this.date() || undefined,
    stream: ({ params }) => this.bookingApi.getAvailability(params),
  });

  protected readonly slots = computed(() => {
    if (!this.availabilityRes.hasValue()) return [];
    const guests = this.guests();
    return this.availabilityRes
      .value()
      .slots.filter((slot) => slot.areas.some((area) => area.remaining >= guests))
      .map((slot) => slot.time);
  });

  protected readonly time = linkedSignal<string[], string>({
    source: this.slots,
    computation: (slots, previous) =>
      [previous?.value, PREFERRED_TIME].find((t) => t && slots.includes(t)) ?? slots.at(0) ?? '',
  });

  protected readonly emptyLabel = computed(() => {
    if (this.availabilityRes.isLoading()) return 'Đang tải…';
    return this.availabilityRes.hasValue() ? 'Hết giờ nhận' : 'Chọn ở bước sau';
  });

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    void this.router.navigate(['/booking'], {
      queryParams: { date: this.date() || null, time: this.time() || null, guests: this.guests() },
    });
  }
}
