import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Block = { type: 'heading' | 'paragraph'; text: string } | { type: 'list'; items: string[] };

function parseBlocks(content: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
    paragraph = [];
  };

  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flush();
    } else if (/^#{1,6} /.test(line)) {
      flush();
      blocks.push({ type: 'heading', text: line.replace(/^#+ /, '') });
    } else if (line.startsWith('- ')) {
      flush();
      const last = blocks.at(-1);
      if (last?.type === 'list') last.items.push(line.slice(2));
      else blocks.push({ type: 'list', items: [line.slice(2)] });
    } else {
      paragraph.push(line);
    }
  }
  flush();

  return blocks;
}

@Component({
  selector: 'app-rich-text',
  template: `
    @for (block of blocks(); track $index) {
      @switch (block.type) {
        @case ('heading') {
          <h2 class="mt-3 text-xl font-semibold first:mt-0">{{ block.text }}</h2>
        }
        @case ('paragraph') {
          <p class="leading-[1.75] text-ink-2">{{ block.text }}</p>
        }
        @case ('list') {
          <ul class="flex list-disc flex-col gap-1.5 pl-5 leading-[1.75] text-ink-2">
            @for (item of block.items; track $index) {
              <li>{{ item }}</li>
            }
          </ul>
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
})
export class RichText {
  readonly content = input.required<string>();

  protected readonly blocks = computed(() => parseBlocks(this.content()));
}
