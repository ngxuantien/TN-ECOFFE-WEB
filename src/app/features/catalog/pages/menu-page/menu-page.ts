import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Params, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { catchError, debounceTime, of } from 'rxjs';
import { CatalogApi } from '@features/catalog/data-access/catalog-api';
import { ProductSort, ProductSummary } from '@features/catalog/data-access/catalog-models';
import { ProductDialog } from '@shared/components/product-dialog/product-dialog';
import { ProductCard } from '@shared/components/product-card/product-card';
import { CartStore } from '@features/cart/data-access/cart-store';

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'default', label: 'Theo danh mục' },
  { value: 'priceAsc', label: 'Giá thấp đến cao' },
  { value: 'priceDesc', label: 'Giá cao đến thấp' },
];

const parseSort = (value?: string): ProductSort =>
  SORT_OPTIONS.find((o) => o.value === value)?.value ?? 'default';

@Component({
  selector: 'app-menu-page',
  imports: [ProductCard, ProductDialog, LucideAngularModule],
  templateUrl: './menu-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuPage {
  private readonly catalogApi = inject(CatalogApi);
  protected readonly cart = inject(CartStore);
  private readonly router = inject(Router);

  readonly category = input(null, { transform: (v?: string) => v || null });
  readonly search = input('', { transform: (v?: string) => (v ?? '').trim().slice(0, 100) });
  readonly isNew = input(false, { transform: (v?: string) => v === 'true' });
  readonly sort = input('default', { transform: parseSort });

  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly selectedProduct = signal<ProductSummary | null>(null);

  protected readonly searchText = linkedSignal<string, string>({
    source: this.search,
    computation: (term, previous) => (previous?.value.trim() === term ? previous.value : term),
  });

  protected readonly categories = toSignal(
    this.catalogApi.getCategories('drink').pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  protected readonly productsRes = rxResource({
    params: () => ({ search: this.search(), isNew: this.isNew(), sort: this.sort() }),
    stream: ({ params }) => this.catalogApi.getProducts({ kind: 'drink', limit: 48, ...params }),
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
