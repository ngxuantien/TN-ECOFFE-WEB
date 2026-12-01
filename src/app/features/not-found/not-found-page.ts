import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <section class="section-y">
      <div class="container-page flex flex-col gap-3">
        <h1 class="title-2">Trang này chưa có</h1>
        <p class="text-muted">Trang bạn tìm đang được xây dựng hoặc không tồn tại.</p>
        <a routerLink="/" class="btn btn-dark mt-4 h-12 self-start px-6">Về trang chủ</a>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
