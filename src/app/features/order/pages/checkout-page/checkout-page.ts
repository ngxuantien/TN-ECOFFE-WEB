import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, linkedSignal, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ApiError } from '@core/api/api-response';
import { CartApi } from '@features/cart/data-access/cart-api';
import { CartStore } from '@features/cart/data-access/cart-store';
import { OrderApi } from '@features/order/data-access/order-api';
import { PickupSlots } from '@features/order/data-access/order-models';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { RecentLookups } from '@features/tracking/data-access/recent-lookups';
import { Field } from '@shared/components/field/field';
import { VndPipe } from '@shared/pipes/vnd-pipe';
import { dayName, listDays, shortDate } from '@shared/utils/date';
import { notBlank, phoneValidator } from '@shared/utils/phone';

const PICKUP_DAYS = 8;
const PICKUP_NOW = 'now';

const MESSAGES = {
  customerName: 'Vui lòng nhập họ tên.',
  phone: 'Số điện thoại gồm 10 số, bắt đầu bằng 0.',
};

@Component({
  selector: 'app-checkout-page',
  imports: [RouterLink, ReactiveFormsModule, LucideAngularModule, Field, VndPipe],
  templateUrl: './checkout-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutPage {
  private readonly cartApi = inject(CartApi);
  private readonly orderApi = inject(OrderApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly recent = inject(RecentLookups);
  protected readonly store = inject(StoreInfoStore);
  protected readonly cart = inject(CartStore);

  protected readonly pickupNow = PICKUP_NOW;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    customerName: ['', [notBlank, Validators.maxLength(100)]],
    phone: ['', phoneValidator],
    note: ['', Validators.maxLength(300)],
  });

  protected readonly quoteRes = rxResource({
    params: () => (this.cart.lines().length ? this.cart.lines() : undefined),
    stream: ({ params }) => this.cartApi.quote(params),
  });

  protected readonly quote = computed(() => (this.quoteRes.hasValue() ? this.quoteRes.value() : null));
  protected readonly hasUnavailable = computed(() => this.quote()?.lines.some((l) => l.status !== 'available') ?? false);

  protected readonly rows = computed(() => {
    const prices = new Map(this.quote()?.lines.map((l) => [l.variantId, l]));
    return this.cart.lines().map((line) => {
      const quoted = prices.get(line.variantId);
      return {
        ...line,
        total: (quoted?.unitPrice ?? line.unitPrice) * line.quantity,
        available: !quoted || quoted.status === 'available',
      };
    });
  });

  private readonly today = computed(() => this.store.today()?.date ?? '');
  protected readonly days = computed(() =>
    listDays(this.today(), PICKUP_DAYS).map((value) => ({
      value,
      label: `${dayName(value, this.today())}, ${shortDate(value)}`,
    })),
  );
  protected readonly date = linkedSignal(() => this.today());

  protected readonly slotsRes = rxResource({
    params: () => this.date() || undefined,
    stream: ({ params }) => this.orderApi.getPickupSlots(params),
  });
  protected readonly slots = computed(() => (this.slotsRes.hasValue() ? this.slotsRes.value() : null));
  protected readonly time = linkedSignal<PickupSlots | null, string>({
    source: this.slots,
    computation: (slots, previous) => {
      const options = [...(slots?.canPickupNow ? [PICKUP_NOW] : []), ...(slots?.slots ?? [])];
      return options.find((o) => o === previous?.value) ?? options.at(0) ?? '';
    },
  });

  protected readonly sending = signal(false);
  protected readonly failure = signal('');

  protected readonly canSubmit = computed(
    () => !!this.quote() && !this.quoteRes.isLoading() && !this.hasUnavailable() && !!this.time() && !this.sending(),
  );

  protected error(name: keyof typeof MESSAGES): string | null {
    const control = this.form.controls[name];
    return control.touched && control.invalid ? MESSAGES[name] : null;
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    const quote = this.quote();
    if (this.form.invalid || !quote || !this.canSubmit()) return;

    const pickupNow = this.time() === PICKUP_NOW;
    this.sending.set(true);
    this.failure.set('');
    this.orderApi
      .create({
        ...this.form.getRawValue(),
        pickupDate: pickupNow ? null : this.date(),
        pickupTime: pickupNow ? null : this.time(),
        expectedTotal: quote.subtotal,
        items: this.cart.lines().map(({ variantId, quantity, note }) => ({ variantId, quantity, note })),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (order) => {
          this.recent.add(order);
          this.cart.clear();
          void this.router.navigate(['/track'], { queryParams: { code: order.code, new: 1 }, replaceUrl: true });
        },
        error: (err: unknown) => {
          this.sending.set(false);
          this.failure.set(err instanceof ApiError ? err.message : 'Chưa đặt được đơn, vui lòng thử lại.');
          this.quoteRes.reload();
          this.slotsRes.reload();
        },
      });
  }
}
