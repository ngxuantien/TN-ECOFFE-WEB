import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { StoreOverview } from './store-models';

@Injectable({ providedIn: 'root' })
export class StoreApi {
  private readonly http = inject(HttpClient);

  getOverview() {
    return this.http.get<ApiResponse<StoreOverview>>('/api/store').pipe(unwrap<StoreOverview>());
  }
}
