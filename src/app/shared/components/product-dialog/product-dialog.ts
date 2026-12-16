import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ProductSelection, ProductSummary } from '@features/catalog/data-access/catalog-models';
import { VndPipe } from '@shared/pipes/vnd-pipe';

const MAX_QUANTITY = 20;

@Component({
  selector: 'app-product-dialog',
  imports: [LucideAngularModule, VndPipe],
  templateUrl: './product-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDialog {
  readonly product = input.required<ProductSummary>();
  readonly added = output<ProductSelection>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly maxQuantity = MAX_QUANTITY;

  protected readonly variant = linkedSignal(() => {
    const variants = this.product().variants;
    return variants.find((v) => v.isDefault) ?? variants.at(0);
  });

  protected readonly quantity = signal(1);
  protected readonly note = signal('');

  protected readonly total = computed(() => (this.variant()?.price ?? 0) * this.quantity());

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected changeQuantity(step: number): void {
    this.quantity.update((q) => Math.min(MAX_QUANTITY, Math.max(1, q + step)));
  }

  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected submit(): void {
    const variant = this.variant();
    if (!variant) return;

    this.added.emit({
      product: this.product(),
      variant,
      quantity: this.quantity(),
      note: this.note().trim(),
    });
    this.close();
  }
}
