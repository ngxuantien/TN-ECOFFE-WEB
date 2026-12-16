import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { CartApi } from '@features/cart/data-access/cart-api';
import { CartLine, CartQuoteLine, MAX_LINE_QUANTITY } from '@features/cart/data-access/cart-models';
import { CartStore } from '@features/cart/data-access/cart-store';
import { ProductKind } from '@features/catalog/data-access/catalog-models';
import { VndPipe } from '@shared/pipes/vnd-pipe';

const LOW_STOCK = 5;

const GROUPS: { kind: ProductKind; title: string; summary: string; icon: string }[] = [
  { kind: 'drink', title: 'Đồ uống · pha tại quán', summary: 'Đồ uống', icon: 'coffee' },
  { kind: 'retail', title: 'Sản phẩm đóng gói', summary: 'Sản phẩm', icon: 'handbag' },
];

function getNotice(quote?: CartQuoteLine): string | null {
  switch (quote?.status) {
    case 'discontinued':
      return 'Ngừng bán';
    case 'sold_out':
      return 'Tạm hết';
    case 'not_enough_stock':
      return `Chỉ còn ${quote.stockQuantity}`;
    case 'available':
      return quote.stockQuantity !== null && quote.stockQuantity <= LOW_STOCK
        ? `Chỉ còn ${quote.stockQuantity}`
        : null;
    default:
      return null;
  }
}

function toRow(line: CartLine, quote?: CartQuoteLine) {
  const price = quote && quote.status !== 'discontinued' ? quote.unitPrice : line.unitPrice;
  return {
    ...line,
    total: price * line.quantity,
    buyable: !quote || quote.status === 'available',
    notice: getNotice(quote),
    maxQuantity: Math.min(MAX_LINE_QUANTITY, quote?.stockQuantity ?? MAX_LINE_QUANTITY),
  };
}

@Component({
  selector: 'app-cart-page',
  imports: [RouterLink, LucideAngularModule, VndPipe],
  templateUrl: './cart-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartPage {
  private readonly cartApi = inject(CartApi);
  protected readonly cart = inject(CartStore);

  protected readonly quoteRes = rxResource({
    params: () => (this.cart.lines().length ? this.cart.lines() : undefined),
    stream: ({ params }) => this.cartApi.quote(params),
  });

  protected readonly quotes = linkedSignal<CartQuoteLine[] | null, Map<string, CartQuoteLine> | null>({
    source: () => (this.quoteRes.hasValue() ? this.quoteRes.value().lines : null),
    computation: (lines, previous) =>
      lines ? new Map(lines.map((l) => [l.variantId, l])) : (previous?.value ?? null),
  });

  private readonly rows = computed(() =>
    this.cart.lines().map((l) => toRow(l, this.quotes()?.get(l.variantId))),
  );

  protected readonly groups = computed(() =>
    GROUPS.map((group) => {
      const rows = this.rows().filter((r) => r.kind === group.kind);
      const buyable = rows.filter((r) => r.buyable);
      return {
        ...group,
        rows,
        count: buyable.reduce((sum, r) => sum + r.quantity, 0),
        total: buyable.reduce((sum, r) => sum + r.total, 0),
      };
    }).filter((group) => group.rows.length),
  );

  protected readonly subtotal = computed(() => this.groups().reduce((sum, g) => sum + g.total, 0));
  protected readonly hasUnavailable = computed(() => this.rows().some((r) => !r.buyable));
  protected readonly hasDrinks = computed(() => this.rows().some((r) => r.kind === 'drink'));
}
