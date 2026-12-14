import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { buildTimeSlots, OpeningHour, TodayHours } from '@features/store/data-access/store-models';

@Component({
  selector: 'app-booking-cta',
  imports: [SectionHeading],
  templateUrl: './booking-cta.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingCta {
  private readonly router = inject(Router);

  readonly openingHours = input<OpeningHour[]>([]);
  readonly today = input<TodayHours | null>(null);

  protected readonly guestOptions = [1, 2, 3, 4, 5, 6, 7, 8];

  /** Ngày mặc định lấy từ server (giờ VN), tránh lệch ngày khi server Node chạy giờ UTC */
  protected readonly date = linkedSignal(() => this.today()?.date ?? '');
  protected readonly slots = computed(() => buildTimeSlots(this.openingHours(), this.date()));
  /** Đổi ngày thì danh sách giờ đổi theo, giờ đang chọn tự reset */
  protected readonly time = linkedSignal(() => {
    const slots = this.slots();
    return slots.includes('19:00') ? '19:00' : (slots[0] ?? '');
  });
  protected readonly guests = signal(2);

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    if (!this.date() || !this.time()) return;
    this.router.navigate(['/booking'], {
      queryParams: { date: this.date(), time: this.time(), guests: this.guests() },
    });
  }
}
