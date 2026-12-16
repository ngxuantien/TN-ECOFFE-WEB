import { inject, Injectable } from "@angular/core";
import { CartLine, CartQuote } from "./cart-models";
import { HttpClient } from "@angular/common/http";
import { ApiResponse, unwrap } from "@core/api/api-response";

@Injectable({
    providedIn: 'root',
})
export class CartApi {
    private readonly http = inject(HttpClient);

    quote(lines: CartLine[]) {
        const items = lines.map(({ variantId, quantity }) => ({ variantId, quantity }));
        return this.http.post<ApiResponse<CartQuote>>('/api/cart/quote', { items }).pipe(unwrap<CartQuote>());
  }
}