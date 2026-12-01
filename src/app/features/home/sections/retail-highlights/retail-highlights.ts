import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from '@shared/ui/product-card/product-card';
import { SectionHeading } from '@shared/ui/section-heading/section-heading';
import { ProductSummary } from '@features/catalog/data-access/catalog-models';

@Component({
  selector: 'app-retail-highlights',
  imports: [RouterLink, ProductCard, SectionHeading],
  templateUrl: './retail-highlights.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetailHighlights {
  readonly products = input<ProductSummary[]>([]);
}
