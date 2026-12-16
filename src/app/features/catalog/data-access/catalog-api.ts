import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, unwrap } from '@core/api/api-response';
import { Category, ProductDetail, ProductKind, ProductQuery, ProductSummary } from './catalog-models';

@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly http = inject(HttpClient);

  getCategories(kind: ProductKind) {
    return this.http.get<ApiResponse<Category[]>>('/api/categories', {params: {kind}}).pipe(unwrap<Category[]>());
  }

  getProduct(slug: string) {
    return this.http
      .get<ApiResponse<ProductDetail>>(`/api/products/${encodeURIComponent(slug)}`)
      .pipe(unwrap<ProductDetail>());
  }

  getProducts(query: ProductQuery) {
    let params = new HttpParams().set('kind', query.kind).set('limit', query.limit ?? 12);
    if (query.category) params = params.set('category', query.category);
    if (query.featured) params = params.set('featured', true);
    if (query.search) params = params.set('search', query.search);
    if (query.isNew) params = params.set('isNew', true);
    if (query.sort && query.sort !== 'default') params = params.set('sort', query.sort);

    return this.http
      .get<ApiResponse<ProductSummary[]>>('/api/products', { params })
      .pipe(unwrap<ProductSummary[]>());
  }
}
