import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface SeoData {
  title: string;
  description?: string;
  image?: string | null;
}

/** Đặt <title> và thẻ meta. Chạy cả khi SSR nên Google/Zalo đọc được ngay trong HTML */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  update(data: SeoData): void {
    this.title.setTitle(data.title);
    this.set('name', 'description', data.description);
    this.set('property', 'og:title', data.title);
    this.set('property', 'og:description', data.description);
    this.set('property', 'og:image', data.image ?? undefined);
    this.set('property', 'og:type', 'website');
  }

  private set(attr: 'name' | 'property', key: string, content?: string): void {
    if (content) {
      this.meta.updateTag({ [attr]: key, content });
    } else {
      this.meta.removeTag(`${attr}="${key}"`);
    }
  }
}
