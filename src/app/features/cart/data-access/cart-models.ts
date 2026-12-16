import { ProductKind } from '@features/catalog/data-access/catalog-models';

export const MAX_LINE_QUANTITY = 99;

export interface CartLine {
  key: string;
  productId: string;
  productName: string;
  kind: ProductKind;
  imageUrl: string | null;
  variantId: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  note: string;
}

export type CartLineStatus = 'available' | 'sold_out' | 'not_enough_stock' | 'discontinued';

export interface CartQuoteLine {
  variantId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  stockQuantity: number | null;
  status: CartLineStatus;
}

export interface CartQuote {
  lines: CartQuoteLine[];
  subtotal: number;
}