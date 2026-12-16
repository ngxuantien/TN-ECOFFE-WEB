import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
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
  variants: { name: string }[];
  isAvailable: boolean;
  isNew: boolean;
}

@Component({
  selector: 'app-product-card',
  imports: [NgTemplateOutlet, RouterLink, LucideAngularModule, VndPipe],
  templateUrl: './product-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ProductCard {
  readonly product = input.required<CardProduct>();
  readonly layout = input<'drink' | 'retail'>('drink');
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly selected = output<void>();

  protected readonly isRetail = computed(() => this.layout() === 'retail');
  protected readonly variantNames = computed(() => this.product().variants.map((v) => v.name).join(' · '));
}
