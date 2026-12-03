import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { NewsletterForm } from '@features/content/components/newsletter-form/newsletter-form';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, NewsletterForm],
  templateUrl: './site-footer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block bg-espresso text-on-dark-muted' },
})
export class SiteFooter {
  protected readonly store = inject(StoreInfoStore);
  protected readonly year = new Date().getFullYear();

  /** Chỉ hiện mạng xã hội đã cấu hình */
  protected readonly socials = computed(() => {
    const s = this.store.info()?.social;
    const links = [
      { label: 'Facebook', url: s?.facebook ?? null },
      { label: 'Instagram', url: s?.instagram ?? null },
      { label: 'TikTok', url: s?.tiktok ?? null },
      { label: 'Zalo', url: this.store.zaloUrl() },
    ];
    return links.filter((l): l is { label: string; url: string } => !!l.url);
  });
}
