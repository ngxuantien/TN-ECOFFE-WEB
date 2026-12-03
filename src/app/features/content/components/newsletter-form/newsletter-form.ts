import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiError } from '@core/api/api-response';
import { ContentApi } from '@features/content/data-access/content-api';

@Component({
  selector: 'app-newsletter-form',
  templateUrl: './newsletter-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsletterForm {
  private readonly api = inject(ContentApi);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly state = signal<'idle' | 'sending' | 'done' | 'error'>('idle');
  protected readonly message = signal('');

  protected submit(event: SubmitEvent, input: HTMLInputElement): void {
    event.preventDefault();
    const email = input.value.trim();

    if (!email || !input.checkValidity()) {
      this.state.set('error');
      this.message.set('Email chưa đúng định dạng.');
      return;
    }

    this.state.set('sending');
    this.api
      .subscribeNewsletter(email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (msg) => {
          this.state.set('done');
          this.message.set(msg);
          input.value = '';
        },
        error: (err: unknown) => {
          this.state.set('error');
          this.message.set(err instanceof ApiError ? err.message : 'Đăng ký chưa thành công, vui lòng thử lại.');
        },
      });
  }
}
