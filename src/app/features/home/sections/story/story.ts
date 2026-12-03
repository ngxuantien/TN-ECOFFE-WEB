import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-story',
  templateUrl: './story.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Story {
  readonly foundedYear = input<number | null>(null);
  readonly drinkCount = input(0);

  /** Chỉ hiện số liệu có thật; chưa có dữ liệu thì không hiện */
  protected readonly stats = computed(() => {
    const stats: { value: string; label: string }[] = [];
    const year = this.foundedYear();
    const years = year ? new Date().getFullYear() - year : 0;
    if (years > 0) stats.push({ value: `${years}`, label: 'năm phục vụ' });
    if (this.drinkCount() > 0) stats.push({ value: `${this.drinkCount()}`, label: 'món trong thực đơn' });
    return stats;
  });
}
