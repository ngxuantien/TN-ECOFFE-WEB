import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';

@Component({
  selector: 'app-floating-zalo',
  template: `
    @if (store.zaloUrl(); as url) {
      <a [href]="url" target="_blank" rel="noopener" aria-label="Nhắn Zalo cho quán"
         class="fixed right-5 bottom-6 z-30 flex size-13 items-center justify-center rounded-full border border-line bg-white text-[13px] font-bold text-[#1f5fd1] shadow-[0_6px_18px_rgb(43_29_22/0.18)] max-md:bottom-21">
        Zalo
      </a>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingZalo {
  protected readonly store = inject(StoreInfoStore);
}
