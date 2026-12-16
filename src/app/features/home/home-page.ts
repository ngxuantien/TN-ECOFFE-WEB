import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Seo } from '@core/seo/seo';
import { CartStore } from '@features/cart/data-access/cart-store';
import { ProductSummary } from '@features/catalog/data-access/catalog-models';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { ProductDialog } from '@shared/components/product-dialog/product-dialog';
import { HomeApi } from './data-access/home-api';
import { Hero } from './sections/hero/hero';
import { Story } from './sections/story/story';
import { Values } from './sections/values/values';
import { FeaturedProducts } from './sections/featured-products/featured-products';
import { RetailHighlights } from './sections/retail-highlights/retail-highlights';
import { SpaceGallery } from './sections/space-gallery/space-gallery';
import { BookingCta } from './sections/booking-cta/booking-cta';
import { LocationSection } from './sections/location-section/location-section';

@Component({
  selector: 'app-home-page',
  imports: [Hero, Story, Values, FeaturedProducts, RetailHighlights, SpaceGallery, BookingCta, LocationSection, ProductDialog],
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly store = inject(StoreInfoStore);
  protected readonly cart = inject(CartStore);
  protected readonly selectedProduct = signal<ProductSummary | null>(null);

  private readonly homeApi = inject(HomeApi);
  protected readonly homeRes = rxResource({ stream: () => this.homeApi.getHome() });
  protected readonly home = computed(() => (this.homeRes.hasValue() ? this.homeRes.value() : null));

  protected readonly highlight = computed(() => this.home()?.featuredDrinks[0] ?? null);

  protected retry(): void {
    this.homeRes.reload();
    this.store.reload();
  }

  constructor() {
    const seo = inject(Seo);
    effect(() => {
      const info = this.store.info();
      seo.update({
        title: info?.slogan ? `${info.name} · ${info.slogan}` : this.store.name(),
        description: 'Cà phê pha phin, hạt rang mộc và một góc để ngồi lâu. Đặt bàn, gọi món và mua cà phê mang về.',
      });
    });
  }
}
