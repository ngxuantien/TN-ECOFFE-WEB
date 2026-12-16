import { afterNextRender, computed, inject, Injectable, signal } from '@angular/core';
import { BrowserStorage } from '@core/platform/browser-storage';
import { ProductSelection } from '@features/catalog/data-access/catalog-models';
import { CartLine, MAX_LINE_QUANTITY } from './cart-models';

const STORAGE_KEY = 'tn-ecoffe.cart.v1';

@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly storage = inject(BrowserStorage);
  private readonly state = signal<CartLine[]>([]);
  private readonly loaded = signal(false);

  readonly lines = this.state.asReadonly();
  readonly ready = this.loaded.asReadonly();
  readonly count = computed(() => this.state().reduce((sum, l) => sum + l.quantity, 0));

  constructor() {
    afterNextRender(() => {
      this.load();
      window.addEventListener('storage', () => this.load());
    });
  }

  add({ product, variant, quantity, note }: ProductSelection): void {
    const key = `${variant.id}|${note.toLowerCase()}`;
    const lines = this.state();
    const existing = lines.find((l) => l.key === key);

    if (existing) {
      const total = Math.min(MAX_LINE_QUANTITY, existing.quantity + quantity);
      this.save(lines.map((l) => (l.key === key ? { ...l, quantity: total } : l)));
      return;
    }

    this.save([
      ...lines,
      {
        key,
        productId: product.id,
        productName: product.name,
        kind: product.kind,
        imageUrl: product.imageUrl,
        variantId: variant.id,
        variantName: variant.name,
        unitPrice: variant.price,
        quantity,
        note,
      },
    ]);
  }

  changeQuantity(key: string, step: number): void {
    const clamp = (quantity: number) => Math.min(MAX_LINE_QUANTITY, Math.max(1, quantity));
    this.save(
      this.state().map((l) => (l.key === key ? { ...l, quantity: clamp(l.quantity + step) } : l)),
    );
  }

  remove(key: string): void {
    this.save(this.state().filter((l) => l.key !== key));
  }

  clear(): void {
    this.save([]);
  }

  private load(): void {
    this.state.set(this.storage.getJson<CartLine[]>(STORAGE_KEY) ?? []);
    this.loaded.set(true);
  }

  private save(lines: CartLine[]): void {
    this.state.set(lines);
    this.storage.setJson(STORAGE_KEY, lines);
  }
}
