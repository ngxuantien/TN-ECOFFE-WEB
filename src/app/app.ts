import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideIconConfig } from 'lucide-angular';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  constructor() {
    // Mặc định cho mọi icon: nét mảnh 1.6 như thiết kế (Lucide gốc là 2)
    const icons = inject(LucideIconConfig);
    icons.strokeWidth = 1.6;
    icons.size = 20;
  }
}
