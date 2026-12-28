import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { GalleryImage } from '@features/content/data-access/content-models';

const FULL_LAYOUT_COUNT = 5;

@Component({
  selector: 'app-space-gallery',
  templateUrl: './space-gallery.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpaceGallery {
  readonly images = input<GalleryImage[]>([]);

  protected readonly tiles = computed(() => this.images().slice(0, FULL_LAYOUT_COUNT));
  protected readonly hasFullLayout = computed(() => this.tiles().length === FULL_LAYOUT_COUNT);
  protected readonly hasWideFirst = computed(() => this.tiles().length % 2 === 1);
}
