import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ApiError } from '@core/api/api-response';
import { ResponseStatus } from '@core/http/response-status';
import { Seo } from '@core/seo/seo';
import { CartStore } from '@features/cart/data-access/cart-store';
import { CatalogApi } from '@features/catalog/data-access/catalog-api';
import { ProductSummary } from '@features/catalog/data-access/catalog-models';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { ProductCard } from '@shared/components/product-card/product-card';
import { ProductDialog } from '@shared/components/product-dialog/product-dialog';
import { RichText } from '@shared/components/rich-text/rich-text';
import { VndPipe } from '@shared/pipes/vnd-pipe';

@Component({
  selector: 'app-product-page',
  imports: [RouterLink, LucideAngularModule, ProductCard, ProductDialog, RichText, VndPipe],
  templateUrl: './product-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductPage {
  private readonly catalogApi = inject(CatalogApi);
  private readonly store = inject(StoreInfoStore);
  protected readonly cart = inject(CartStore);

  readonly slug = input.required<string>();

  protected readonly detailRes = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.catalogApi.getProduct(params),
  });

  protected readonly detail = computed(() => (this.detailRes.hasValue() ? this.detailRes.value() : null));
  protected readonly notFound = computed(() => {
    const error = this.detailRes.error();
    return error instanceof ApiError && error.status === 404;
  });

  protected readonly image = linkedSignal(() => this.detail()?.images.at(0) ?? null);
  protected readonly isRetail = computed(() => this.detail()?.product.kind === 'retail');
  protected readonly soldOut = computed(() => {
    const product = this.detail()?.product;
    return !product?.isAvailable || product.variants.every((v) => v.stockQuantity === 0);
  });

  protected readonly selectedProduct = signal<ProductSummary | null>(null);

  constructor() {
    const seo = inject(Seo);
    const status = inject(ResponseStatus);
    effect(() => {
      if (this.notFound()) status.notFound();
    });
    effect(() => {
      const detail = this.detail();
      if (!detail) return;
      seo.update({
        title: `${detail.product.name} · ${this.store.name()}`,
        description: detail.product.shortDescription ?? undefined,
        image: detail.product.imageUrl,
      });
    });
  }
}
