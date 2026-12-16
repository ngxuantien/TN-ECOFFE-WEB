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
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ProductSelection, ProductSummary } from '@features/catalog/data-access/catalog-models';
import { VndPipe } from '@shared/pipes/vnd-pipe';

const MAX_QUANTITY = 20;

@Component({
  selector: 'app-product-dialog',
  imports: [RouterLink, LucideAngularModule, VndPipe],
  templateUrl: './product-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDialog {
  readonly product = input.required<ProductSummary>();
  readonly showDetailLink = input(true);
  readonly added = output<ProductSelection>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly isRetail = computed(() => this.product().kind === 'retail');

  protected readonly variant = linkedSignal(() => {
    const variants = this.product().variants.filter((v) => v.stockQuantity !== 0);
    return variants.find((v) => v.isDefault) ?? variants.at(0);
  });

  protected readonly maxQuantity = computed(() => Math.min(MAX_QUANTITY, this.variant()?.stockQuantity ?? MAX_QUANTITY));

  protected readonly quantity = linkedSignal<number, number>({
    source: this.maxQuantity,
    computation: (max, previous) => Math.min(max, previous?.value ?? 1),
  });
  protected readonly note = signal('');

  protected readonly total = computed(() => (this.variant()?.price ?? 0) * this.quantity());

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected changeQuantity(step: number): void {
    this.quantity.update((q) => Math.min(this.maxQuantity(), Math.max(1, q + step)));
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
