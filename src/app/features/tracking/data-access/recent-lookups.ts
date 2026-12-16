import { afterNextRender, inject, Injectable, signal } from '@angular/core';
import { BrowserStorage } from '@core/platform/browser-storage';

const STORAGE_KEY = 'tn-ecoffe.recent-lookups.v2';
const MAX_ITEMS = 5;

export interface RecentLookup {
  code: string;
  phone: string;
}

@Injectable({ providedIn: 'root' })
export class RecentLookups {
  private readonly storage = inject(BrowserStorage);
  private readonly state = signal<RecentLookup[]>([]);

  readonly items = this.state.asReadonly();

  constructor() {
    afterNextRender(() => this.state.set(this.storage.getJson<RecentLookup[]>(STORAGE_KEY) ?? []));
  }

  add({ code, phone }: RecentLookup): void {
    const others = this.state().filter((item) => item.code !== code);
    this.save([{ code, phone }, ...others].slice(0, MAX_ITEMS));
  }

  clear(): void {
    this.save([]);
  }

  private save(items: RecentLookup[]): void {
    this.state.set(items);
    this.storage.setJson(STORAGE_KEY, items);
  }
}
