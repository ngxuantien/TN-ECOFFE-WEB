import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ContactForm } from '@features/content/components/contact-form/contact-form';
import { ContentApi } from '@features/content/data-access/content-api';
import { LocationSection } from '@features/home/sections/location-section/location-section';
import { SpaceGallery } from '@features/home/sections/space-gallery/space-gallery';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { RichText } from '@shared/components/rich-text/rich-text';
import { SectionHeading } from '@shared/components/section-heading/section-heading';

@Component({
  selector: 'app-about-page',
  imports: [ContactForm, LocationSection, SpaceGallery, RichText, SectionHeading],
  templateUrl: './about-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  private readonly contentApi = inject(ContentApi);
  protected readonly store = inject(StoreInfoStore);

  protected readonly page = toSignal(this.contentApi.getPage('about').pipe(catchError(() => of(null))), {
    initialValue: null,
  });
  protected readonly gallery = toSignal(this.contentApi.getGallery().pipe(catchError(() => of([]))), {
    initialValue: [],
  });
}
