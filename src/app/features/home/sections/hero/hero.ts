import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoreInfo, TodayHours, todayHoursLabel } from '@features/store/data-access/store-models';

const HERO_IMAGE_URL =
  'https://res.cloudinary.com/royod3rm/image/upload/f_auto,q_auto/v1797407770/Screenshot_2026-12-16_145556.png';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  templateUrl: './hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  readonly info = input<StoreInfo | null>(null);
  readonly today = input<TodayHours | null>(null);

  protected readonly heroImageUrl = HERO_IMAGE_URL;

  protected readonly hoursText = computed(() => {
    const today = this.today();
    return today ? todayHoursLabel(today) : '';
  });

  protected readonly telUrl = computed(() => {
    const phone = this.info()?.phone;
    return phone ? `tel:${phone.replace(/\s/g, '')}` : null;
  })
}
