import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './site-header/site-header';
import { SiteFooter } from './site-footer/site-footer';
import { MobileBottomNav } from './mobile-bottom-nav/mobile-bottom-nav';
import { FloatingZalo } from './floating-zalo/floating-zalo';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, SiteHeader, SiteFooter, MobileBottomNav, FloatingZalo],
  templateUrl: './public-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // max-md:pb-16: chừa chỗ cho thanh điều hướng dưới trên mobile
  host: { class: 'flex min-h-dvh flex-col max-md:pb-16' },
})
export class PublicLayout {}
