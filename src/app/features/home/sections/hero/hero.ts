import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { StoreInfo, TodayHours, todayHoursLabel } from '@features/store/data-access/store-models';
import { ProductSummary } from '@features/catalog/data-access/catalog-models';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  readonly info = input<StoreInfo | null>(null);
  readonly today = input<TodayHours | null>(null);
  readonly highlight = input<ProductSummary | null>(null);

  protected readonly eyebrow = computed(() => {
    const info = this.info();
    if (!info) return '';
    return info.foundedYear ? `${info.name} · từ ${info.foundedYear}` : info.name;
  });

  protected readonly hoursText = computed(() => {
    const t = this.today();
    return t ? todayHoursLabel(t) : '';
  });
}
