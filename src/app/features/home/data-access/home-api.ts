import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { HomeData } from './home-models';

@Injectable({ providedIn: 'root' })
export class HomeApi {
  private readonly http = inject(HttpClient);

  getHome() {
    return this.http.get<ApiResponse<HomeData>>('/api/home').pipe(unwrap<HomeData>());
  }
}
