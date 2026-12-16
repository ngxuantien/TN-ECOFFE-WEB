export type ProductKind = 'drink' | 'retail';
export type ProductSort = 'default' | 'priceAsc' | 'priceDesc';

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  isDefault: boolean;
  stockQuantity: number | null;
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
  variants: ProductVariant[];
  isAvailable: boolean;
  isNew: boolean;
}

export interface ProductImage {
  url: string;
  altText: string | null;
}

export interface ProductDetail {
  product: ProductSummary;
  description: string | null;
  images: ProductImage[];
  related: ProductSummary[];
}

export interface ProductSelection {
  product: ProductSummary;
  variant: ProductVariant;
  quantity: number;
  note: string;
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
