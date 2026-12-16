import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-section-heading',
  template: `
    <span class="eyebrow text-accent-ink">
      {{ eyebrow() }}
    </span>
    <h2 class="title-2">{{ title() }}</h2>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col gap-3.5',
    '[class.items-center]': "align() === 'center'",
    '[class.text-center]': "align() === 'center'",
  },
})
export class SectionHeading {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly align = input<'start' | 'center'>('start');
}
