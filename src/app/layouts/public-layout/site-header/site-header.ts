import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { CartStore } from '@features/cart/data-access/cart-store';
import { StoreInfoStore } from '@features/store/data-access/store-info-store';
import { Logo } from '@shared/components/logo/logo';

const NAV_LINKS = [
  { label: 'Trang chủ', path: '/', exact: true },
  { label: 'Thực đơn', path: '/menu', exact: false },
  { label: 'Cửa hàng', path: '/shop', exact: false },
  { label: 'Đặt bàn', path: '/booking', exact: false },
  { label: 'Giới thiệu', path: '/about', exact: false },
];

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, Logo],
  templateUrl: './site-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sticky top-0 z-20 block' },
})
export class SiteHeader {
  protected readonly store = inject(StoreInfoStore);
  protected readonly cart = inject(CartStore);
  protected readonly links = NAV_LINKS;
  protected readonly menuOpen = signal(false);

  constructor() {
    // Chuyển trang thì tự đóng menu mobile
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }
}
