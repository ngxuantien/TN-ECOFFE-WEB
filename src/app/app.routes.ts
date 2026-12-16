import { Routes } from '@angular/router';
import { PublicLayout } from '@layouts/public-layout/public-layout';

const withStoreName = (title: string) => `${title} · Trung Nguyên E-Coffee Gia Viên`;

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', loadComponent: () => import('@features/home/home-page').then((m) => m.HomePage) },
      {
        path: 'menu',
        title: withStoreName('Thực đơn'),
        loadComponent: () => import('@features/catalog/pages/product-list-page/product-list-page').then((m) => m.ProductListPage),
      },
      {
        path: 'products/:slug',
        loadComponent: () => import('@features/catalog/pages/product-page/product-page').then((m) => m.ProductPage),
      },
      {
        path: 'booking',
        title: withStoreName('Đặt bàn'),
        loadComponent: () => import('@features/booking/pages/booking-page/booking-page').then((m) => m.BookingPage),
      },
      {
        path: 'track',
        title: withStoreName('Tra cứu đặt bàn'),
        loadComponent: () => import('@features/tracking/pages/track-page/track-page').then((m) => m.TrackPage),
      },
      {
        path: 'policies/:slug',
        title: withStoreName('Chính sách'),
        loadComponent: () => import('@features/content/pages/policy-page/policy-page').then((m) => m.PolicyPage),
      },
      { path: '**', loadComponent: () => import('@features/not-found/not-found-page').then((m) => m.NotFoundPage) },
    ],
  },
];
