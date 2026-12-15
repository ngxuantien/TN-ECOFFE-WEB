import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { GalleryImage } from '@features/content/data-access/content-models';

/** Chưa có ảnh trong DB thì hiện ô màu với chú thích, bố cục vẫn đúng thiết kế */
const FALLBACK_CAPTIONS = ['Tầng trệt', 'Quầy pha', 'Ban công', 'Góc làm việc', 'Buổi tối'];

interface Tile {
  url: string | null;
  caption: string;
  /** Class Tailwind ghép sẵn ở đây: class có ký tự [ ] không dùng được với [class.xxx] */
  tileClass: string;
  captionClass: string;
}

@Component({
  selector: 'app-space-gallery',
  imports: [SectionHeading],
  templateUrl: './space-gallery.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpaceGallery {
  readonly images = input<GalleryImage[]>([]);

  protected readonly tiles = computed<Tile[]>(() => {
    const images = this.images();
    const source = images.length
      ? images.slice(0, 5).map((i) => ({ url: i.url as string | null, caption: i.caption ?? '' }))
      : FALLBACK_CAPTIONS.map((caption) => ({ url: null as string | null, caption }));

    return source.map((t, i) => {
      const first = i === 0;
      const darkPlaceholder = !t.url && i === source.length - 1;
      return {
        ...t,
        tileClass: [
          first ? 'col-span-2 row-span-2 p-5' : 'p-4',
          darkPlaceholder ? 'bg-espresso-2 text-on-dark' : 'bg-oat text-ink-2',
        ].join(' '),
        captionClass: [
          first ? 'font-serif text-[22px]' : '',
          t.url ? 'text-white drop-shadow-md' : '',
        ].join(' '),
      };
    });
  });
}
