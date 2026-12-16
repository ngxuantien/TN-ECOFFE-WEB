import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { CartStore } from '@features/cart/data-access/cart-store';

const ITEMS = [
  { label: 'Trang chủ', path: '/', icon: 'house' },
  { label: 'Thực đơn', path: '/menu', icon: 'book-open' },
  { label: 'Giỏ hàng', path: '/cart', icon: 'shopping-cart' },
  { label: 'Cửa hàng', path: '/shop', icon: 'handbag' },
  { label: 'Đặt bàn', path: '/booking', icon: 'calendar' },
];

@Component({
  selector: 'app-mobile-bottom-nav',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './mobile-bottom-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Ẩn/hiện bằng CSS (md:hidden): server không biết màn hình rộng bao nhiêu
  host: {
    class: 'fixed inset-x-0 bottom-0 z-20 block border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden',
  },
})
export class MobileBottomNav {
  protected readonly items = ITEMS;
  protected readonly cart = inject(CartStore);
}
