import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from '@shared/components/product-card/product-card';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { ProductSummary } from '@features/catalog/data-access/catalog-models';

@Component({
  selector: 'app-retail-highlights',
  imports: [RouterLink, ProductCard, SectionHeading],
  templateUrl: './retail-highlights.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetailHighlights {
  readonly products = input<ProductSummary[]>([]);
  readonly selected = output<ProductSummary>();
}
