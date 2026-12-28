import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

const STEPS = [
  {
    icon: 'flame',
    title: 'Rang vừa',
    text: 'Hạt rang mộc, không tẩm hương liệu, giữ vị đắng và hậu ngọt tự nhiên.',
  },
  {
    icon: 'hourglass',
    title: 'Ủ chậm',
    text: 'Rót một ít nước nóng trước, đợi bột cà phê nở hết rồi mới châm tiếp.',
  },
  {
    icon: 'droplet',
    title: 'Nhỏ giọt',
    text: 'Mỗi phin pha riêng khi bạn gọi, không pha sẵn theo mẻ.',
  },
];

@Component({
  selector: 'app-brew-steps',
  imports: [LucideAngularModule],
  templateUrl: './brew-steps.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrewSteps {
  protected readonly steps = STEPS;
}
