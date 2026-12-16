import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { ProductCard } from '@shared/components/product-card/product-card';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { CatalogApi } from '@features/catalog/data-access/catalog-api';
import { Category, ProductSummary } from '@features/catalog/data-access/catalog-models';

@Component({
  selector: 'app-featured-products',
  imports: [RouterLink, LucideAngularModule, ProductCard, SectionHeading],
  templateUrl: './featured-products.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturedProducts {
  private readonly catalogApi = inject(CatalogApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = input<Category[]>([]);
  readonly featured = input<ProductSummary[]>([]);
  readonly failed = input(false);
  readonly selected = output<ProductSummary>();
  readonly retry = output<void>();

  private readonly failedSlug = signal<string | null>(null);
  protected readonly showError = computed(() =>
    this.activeSlug() === null ? this.failed() : this.failedSlug() === this.activeSlug(),
  );

  /** null = tab "Nổi bật" (dữ liệu có sẵn từ /api/home) */
  protected readonly activeSlug = signal<string | null>(null);
  protected readonly loading = signal(false);

  /** Lưu lại món của từng danh mục: bấm lại tab cũ không phải gọi API lần nữa */
  private readonly cache = signal<Record<string, ProductSummary[]>>({});

  protected readonly items = computed(() => {
    const slug = this.activeSlug();
    return slug === null ? this.featured() : (this.cache()[slug] ?? []);
  });

  protected tryAgain(): void {
    const slug = this.activeSlug();
    if (slug === null) this.retry.emit();
    else this.select(slug);
  }

  protected select(slug: string | null): void {
    this.activeSlug.set(slug);
    if (slug === null || this.cache()[slug]) return;

    this.failedSlug.set(null);
    this.loading.set(true);
    this.catalogApi
      .getProducts({ kind: 'drink', category: slug, limit: 4 })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (items) => this.cache.update((c) => ({ ...c, [slug]: items })),
        error: () => this.failedSlug.set(slug),
      });
  }
}
