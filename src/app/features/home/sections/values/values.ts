import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { SectionHeading } from '@shared/components/section-heading/section-heading';

const VALUES = [
  { icon: 'coffee', title: 'Pha phin chậm', text: 'Mỗi ly pha phin riêng khi khách gọi, không pha sẵn theo mẻ.' },
  { icon: 'bean', title: 'Hạt rang mộc', text: 'Rang vừa, không tẩm hương liệu, giữ vị đắng và hậu ngọt tự nhiên.' },
  { icon: 'laptop', title: 'Góc làm việc', text: 'Wifi ổn định, ổ cắm từng bàn, khu yên tĩnh cho người cần tập trung.' },
  { icon: 'calendar', title: 'Đặt trước, không chờ', text: 'Giữ bàn và gọi món online, tới nơi là có chỗ, có ly.' },
];

@Component({
  selector: 'app-values',
  imports: [LucideAngularModule, SectionHeading],
  templateUrl: './values.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Values {
  protected readonly values = VALUES;
}
