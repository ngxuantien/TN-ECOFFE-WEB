import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { CreateOrderRequest, Order, PickupSlots } from './order-models';

@Injectable({ providedIn: 'root' })
export class OrderApi {
  private readonly http = inject(HttpClient);

  getPickupSlots(date: string) {
    return this.http
      .get<ApiResponse<PickupSlots>>('/api/orders/pickup-slots', { params: { date } })
      .pipe(unwrap<PickupSlots>());
  }

  create(request: CreateOrderRequest) {
    return this.http.post<ApiResponse<Order>>('/api/orders', request).pipe(unwrap<Order>());
  }

  lookup(code: string, phone: string) {
    return this.http.post<ApiResponse<Order>>('/api/orders/lookup', { code, phone }).pipe(unwrap<Order>());
  }

  cancel(code: string, phone: string) {
    return this.http.post<ApiResponse<Order>>('/api/orders/cancel', { code, phone }).pipe(unwrap<Order>());
  }
}
