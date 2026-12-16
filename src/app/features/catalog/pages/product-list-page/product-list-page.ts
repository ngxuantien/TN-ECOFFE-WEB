import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Params, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { debounceTime } from 'rxjs';
import { CatalogApi } from '@features/catalog/data-access/catalog-api';
import { ProductKind, ProductSort, ProductSummary } from '@features/catalog/data-access/catalog-models';
import { ProductDialog } from '@shared/components/product-dialog/product-dialog';
import { ProductCard } from '@shared/components/product-card/product-card';
import { CartStore } from '@features/cart/data-access/cart-store';

const PAGE_TEXT: Record<ProductKind, { title: string; intro: string; searchLabel: string; example: string; unit: string }> = {
  drink: {
    title: 'Thực đơn đồ uống',
    intro: 'Pha khi bạn đặt. Chọn size, ghi chú ít đá, ít ngọt rồi thêm vào giỏ.',
    searchLabel: 'Tìm món',
    example: 'bac xiu',
    unit: 'món',
  },
  retail: {
    title: 'Cửa hàng',
    intro: 'Cà phê rang mộc, dụng cụ pha và quà tặng, mang hương vị của quán về nhà.',
    searchLabel: 'Tìm sản phẩm',
    example: 'ca phe hat',
    unit: 'sản phẩm',
  },
};

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'default', label: 'Theo danh mục' },
  { value: 'priceAsc', label: 'Giá thấp đến cao' },
  { value: 'priceDesc', label: 'Giá cao đến thấp' },
];

const parseSort = (value?: string): ProductSort =>
  SORT_OPTIONS.find((o) => o.value === value)?.value ?? 'default';

@Component({
  selector: 'app-product-list-page',
  imports: [ProductCard, ProductDialog, LucideAngularModule],
  templateUrl: './product-list-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListPage {
  private readonly catalogApi = inject(CatalogApi);
  protected readonly cart = inject(CartStore);
  private readonly router = inject(Router);

  readonly kind = input.required<ProductKind>();
  readonly category = input(null, { transform: (v?: string) => v || null });
  readonly search = input('', { transform: (v?: string) => (v ?? '').trim().slice(0, 100) });
  readonly isNew = input(false, { transform: (v?: string) => v === 'true' });
  readonly sort = input('default', { transform: parseSort });

  protected readonly text = computed(() => PAGE_TEXT[this.kind()]);
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly selectedProduct = signal<ProductSummary | null>(null);

  protected readonly searchText = linkedSignal<string, string>({
    source: this.search,
    computation: (term, previous) => (previous?.value.trim() === term ? previous.value : term),
  });

  private readonly categoriesRes = rxResource({
    params: () => this.kind(),
    stream: ({ params }) => this.catalogApi.getCategories(params),
  });

  private readonly categories = computed(() => (this.categoriesRes.hasValue() ? this.categoriesRes.value() : []));

  protected readonly productsRes = rxResource({
    params: () => ({ kind: this.kind(), search: this.search(), isNew: this.isNew(), sort: this.sort() }),
    stream: ({ params }) => this.catalogApi.getProducts({ limit: 48, ...params }),
    defaultValue: [],
  });

  protected readonly products = linkedSignal<ProductSummary[] | null, ProductSummary[]>({
    source: () =>
      !this.productsRes.isLoading() && this.productsRes.hasValue() ? this.productsRes.value() : null,
    computation: (next, previous) => next ?? previous?.value ?? [],
  });

  protected readonly filters = computed(() => {
    const all = this.products();
    return [
      { slug: null, name: 'Tất cả', count: all.length },
      ...this.categories().map((c) => ({
        slug: c.slug,
        name: c.name,
        count: all.filter((p) => p.categorySlug === c.slug).length,
      })),
    ];
  });

  protected readonly visibleProducts = computed(() => {
    const slug = this.category();
    return slug ? this.products().filter((p) => p.categorySlug === slug) : this.products();
  });

  constructor() {
    toObservable(this.searchText)
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe((text) => {
        const term = text.trim();
        if (term !== this.search()) this.updateUrl({ search: term || null }, true);
      });
  }

  protected selectCategory(slug: string | null): void {
    this.updateUrl({ category: slug });
  }

  protected toggleNew(): void {
    this.updateUrl({ isNew: this.isNew() ? null : true });
  }

  protected changeSort(value: string): void {
    this.updateUrl({ sort: value === 'default' ? null : value });
  }

  private updateUrl(queryParams: Params, replaceUrl = false): void {
    void this.router.navigate([], {
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl,
      scroll: 'manual',
    });
  }
}
