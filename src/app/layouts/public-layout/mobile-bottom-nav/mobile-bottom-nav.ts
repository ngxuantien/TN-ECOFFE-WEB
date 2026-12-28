import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

const ITEMS = [
  { label: 'Trang chủ', path: '/', icon: 'house' },
  { label: 'Thực đơn', path: '/menu', icon: 'book-open' },
  { label: 'Đặt bàn', path: '/booking', icon: 'calendar' },
  { label: 'Tra cứu', path: '/track', icon: 'search' },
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
}
