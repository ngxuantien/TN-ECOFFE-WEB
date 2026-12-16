import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiError } from '@core/api/api-response';
import { ContentApi } from '@features/content/data-access/content-api';
import { ContactTopic } from '@features/content/data-access/content-models';
import { Field } from '@shared/components/field/field';
import { notBlank, phoneValidator } from '@shared/utils/phone';

const TOPICS: { value: ContactTopic; label: string }[] = [
  { value: 'feedback', label: 'Góp ý' },
  { value: 'order', label: 'Hỏi về đơn hàng' },
  { value: 'event', label: 'Đặt tiệc, sự kiện' },
  { value: 'wholesale', label: 'Mua sỉ' },
  { value: 'other', label: 'Khác' },
];

const MESSAGES = {
  name: 'Vui lòng nhập họ tên.',
  phone: 'Số điện thoại gồm 10 số, bắt đầu bằng 0.',
  email: 'Email không hợp lệ.',
  topic: 'Vui lòng chọn chủ đề.',
  message: 'Vui lòng nhập nội dung.',
};

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, Field],
  templateUrl: './contact-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactForm {
  private readonly api = inject(ContentApi);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly topics = TOPICS;
  protected readonly sending = signal(false);
  protected readonly success = signal('');
  protected readonly failure = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [notBlank, Validators.maxLength(100)]],
    phone: ['', phoneValidator],
    email: ['', Validators.email],
    topic: ['feedback' as ContactTopic],
    message: ['', [notBlank, Validators.maxLength(2000)]],
  });

  protected error(name: keyof typeof MESSAGES): string | null {
    const control = this.form.controls[name];
    return control.touched && control.invalid ? MESSAGES[name] : null;
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.sending()) return;

    this.sending.set(true);
    this.failure.set('');
    this.api
      .sendContact(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (message) => {
          this.sending.set(false);
          this.success.set(message);
        },
        error: (err: unknown) => {
          this.sending.set(false);
          this.failure.set(err instanceof ApiError ? err.message : 'Chưa gửi được, vui lòng thử lại.');
        },
      });
  }
}
