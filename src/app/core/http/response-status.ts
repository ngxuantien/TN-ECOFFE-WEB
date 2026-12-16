import { inject, Injectable, RESPONSE_INIT } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ResponseStatus {
  private readonly response = inject(RESPONSE_INIT, { optional: true });

  notFound(): void {
    if (this.response) this.response.status = 404;
  }
}
