import { Category, ProductSummary } from '@features/catalog/data-access/catalog-models';
import { GalleryImage } from '@features/content/data-access/content-models';

export interface HomeData {
  drinkCategories: Category[];
  featuredDrinks: ProductSummary[];
  featuredRetail: ProductSummary[];
  gallery: GalleryImage[];
  drinkCount: number;
}
