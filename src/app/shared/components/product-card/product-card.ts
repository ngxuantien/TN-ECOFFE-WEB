import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { VndPipe } from '@shared/pipes/vnd-pipe';

/** Shared không import model của features: tự khai báo đúng các trường thẻ cần.
 *  ProductSummary của catalog có đủ các trường này nên truyền thẳng vào được */
export interface CardProduct {
  name: string;
  slug: string;
  shortDescription: string | null;
  categoryName: string;
  imageUrl: string | null;
  priceFrom: number;
  hasMultiplePrices: boolean;
  variantNames: string[];
  isAvailable: boolean;
  isNew: boolean;
}

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, LucideAngularModule, VndPipe],
  templateUrl: './product-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ProductCard {
  readonly product = input.required<CardProduct>();
  /** drink: ảnh 4:3 + mô tả; retail: ảnh vuông + quy cách (250g · 500g) */
  readonly layout = input<'drink' | 'retail'>('drink');

  protected readonly isRetail = computed(() => this.layout() === 'retail');
}
