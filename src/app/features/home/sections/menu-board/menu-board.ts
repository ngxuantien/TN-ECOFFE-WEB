import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CatalogApi } from '@features/catalog/data-access/catalog-api';
import { ProductSummary } from '@features/catalog/data-access/catalog-models';
import { VndPipe } from '@shared/pipes/vnd-pipe';

const ITEMS_PER_CATEGORY = 4;

@Component({
  selector: 'app-menu-board',
  imports: [RouterLink, VndPipe],
  templateUrl: './menu-board.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuBoard {
  private readonly catalogApi = inject(CatalogApi);

  protected readonly productsRes = rxResource({
    stream: () => this.catalogApi.getProducts({ kind: 'drink', limit: 48 }),
  });

  protected readonly groups = computed(() => {
    const groups = new Map<string, ProductSummary[]>();
    for (const product of this.productsRes.hasValue() ? this.productsRes.value() : []) {
      groups.set(product.categoryName, [...(groups.get(product.categoryName) ?? []), product]);
    }
    return [...groups].map(([name, items]) => ({
      name,
      items: items.slice(0, ITEMS_PER_CATEGORY),
    }));
  });
}
