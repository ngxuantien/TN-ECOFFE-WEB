import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ResponseStatus } from '@core/http/response-status';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="section-y">
      <div class="container-page flex flex-col gap-3">
        <h1 class="title-2">Không có trang này</h1>
        <p class="text-muted">Đường dẫn có thể đã đổi hoặc gõ nhầm.</p>
        <a routerLink="/" class="btn btn-dark mt-4 h-12 self-start px-6">Về trang chủ</a>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  constructor() {
    inject(ResponseStatus).notFound();
  }
}
