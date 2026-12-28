import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { OpeningHour, StoreInfo, summarizeWeek, TodayHours } from '@features/store/data-access/store-models';
import { BookingCta } from '../booking-cta/booking-cta';

@Component({
  selector: 'app-location',
  imports: [BookingCta],
  templateUrl: './location-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationSection {
  private readonly sanitizer = inject(DomSanitizer);

  readonly info = input<StoreInfo | null>(null);
  readonly openingHours = input<OpeningHour[]>([]);
  readonly today = input<TodayHours | null>(null);
  readonly zaloUrl = input<string | null>(null);

  protected readonly week = computed(() => summarizeWeek(this.openingHours()));

  protected readonly mapEmbedUrl = computed(() => {
    const url = this.info()?.mapUrl;
    return url?.startsWith('https://www.google.com/maps/embed')
      ? this.sanitizer.bypassSecurityTrustResourceUrl(url)
      : null;
  });

  protected readonly directionsUrl = computed(() => {
    const address = this.info()?.address;
    return address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : null;
  });
}
