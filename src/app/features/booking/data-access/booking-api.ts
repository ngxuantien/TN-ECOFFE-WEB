import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { Availability, CreateReservationRequest, Reservation } from './booking-models';

@Injectable({ providedIn: 'root' })
export class BookingApi {
  private readonly http = inject(HttpClient);

  getAvailability(date: string) {
    return this.http
      .get<ApiResponse<Availability>>('/api/reservations/availability', { params: { date } })
      .pipe(unwrap<Availability>());
  }

  create(request: CreateReservationRequest) {
    return this.http.post<ApiResponse<Reservation>>('/api/reservations', request).pipe(unwrap<Reservation>());
  }

  lookup(code: string, phone: string) {
    return this.http
      .post<ApiResponse<Reservation>>('/api/reservations/lookup', { code, phone })
      .pipe(unwrap<Reservation>());
  }

  cancel(code: string, phone: string) {
    return this.http
      .post<ApiResponse<Reservation>>('/api/reservations/cancel', { code, phone })
      .pipe(unwrap<Reservation>());
  }
}
