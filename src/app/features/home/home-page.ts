import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Seo } from '@core/seo/seo';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { HomeApi } from './data-access/home-api';
import { Hero } from './sections/hero/hero';
import { SpaceGallery } from './sections/space-gallery/space-gallery';
import { LocationSection } from './sections/location-section/location-section';
import { MenuBoard } from './sections/menu-board/menu-board';
import { BrewSteps } from './sections/brew-steps/brew-steps';

@Component({
  selector: 'app-home-page',
  imports: [Hero, SpaceGallery, LocationSection, MenuBoard, BrewSteps],
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly store = inject(StoreInfoStore);

  private readonly homeApi = inject(HomeApi);
  protected readonly homeRes = rxResource({ stream: () => this.homeApi.getHome() });
  protected readonly home = computed(() => (this.homeRes.hasValue() ? this.homeRes.value() : null));

  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const info = this.store.info();
      seo.update({
        title: info?.slogan ? `${info.name} · ${info.slogan}` : this.store.name(),
        description: 'Cà phê pha phin, hạt rang mộc và một góc để ngồi lâu. Xem thực đơn và đặt bàn trước.',
      });
    });
  }
}
