import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-field',
  template: `
    <label class="flex flex-col gap-1.5">
      <span class="text-sm font-semibold">
        {{ label() }}
        @if (optional()) {
          <span class="font-normal text-muted">(không bắt buộc)</span>
        }
      </span>
      <ng-content />
    </label>
    @if (error()) {
      <p class="mt-1.5 text-[13px] text-danger" role="alert">{{ error() }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Field {
  readonly label = input.required<string>();
  readonly optional = input(false);
  readonly error = input<string | null>(null);
}
