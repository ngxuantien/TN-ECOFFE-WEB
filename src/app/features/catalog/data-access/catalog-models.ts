export type ProductKind = 'drink' | 'retail';
export type ProductSort = 'default' | 'priceAsc' | 'priceDesc';

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductSummary {
  id: string;
  kind: ProductKind;
  name: string;
  slug: string;
  shortDescription: string | null;
  categoryName: string;
  categorySlug: string;
  imageUrl: string | null;
  priceFrom: number;
  hasMultiplePrices: boolean;
  variantNames: string[];
  isAvailable: boolean;
  isNew: boolean;
}

export interface ProductQuery {
  kind: ProductKind;
  category?: string;
  featured?: boolean;
  limit?: number;
  search?: string;
  isNew?: boolean;
  sort?: ProductSort;
}
