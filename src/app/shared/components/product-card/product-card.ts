import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { VndPipe } from '@shared/pipes/vnd-pipe';

export interface CardProduct {
  name: string;
  slug: string;
  shortDescription: string | null;
  categoryName: string;
  imageUrl: string | null;
  priceFrom: number;
  hasMultiplePrices: boolean;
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
}
