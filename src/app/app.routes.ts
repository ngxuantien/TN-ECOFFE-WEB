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
        data: { kind: 'drink' },
        loadComponent: () => import('@features/catalog/pages/product-list-page/product-list-page').then((m) => m.ProductListPage),
      },
      {
        path: 'shop',
        title: withStoreName('Cửa hàng'),
        data: { kind: 'retail' },
        loadComponent: () => import('@features/catalog/pages/product-list-page/product-list-page').then((m) => m.ProductListPage),
      },
      {
        path: 'products/:slug',
        loadComponent: () => import('@features/catalog/pages/product-page/product-page').then((m) => m.ProductPage),
      },
      {
        path: 'cart',
        title: withStoreName('Giỏ hàng'),
        loadComponent: () => import('@features/cart/pages/cart-page/cart-page').then((m) => m.CartPage),
      },
      {
        path: 'checkout',
        title: withStoreName('Đặt đơn'),
        loadComponent: () => import('@features/order/pages/checkout-page/checkout-page').then((m) => m.CheckoutPage),
      },
      {
        path: 'booking',
        title: withStoreName('Đặt bàn'),
        loadComponent: () => import('@features/booking/pages/booking-page/booking-page').then((m) => m.BookingPage),
      },
      {
        path: 'track',
        title: withStoreName('Tra cứu'),
        loadComponent: () => import('@features/tracking/pages/track-page/track-page').then((m) => m.TrackPage),
      },
      {
        path: 'about',
        title: withStoreName('Giới thiệu'),
        loadComponent: () => import('@features/content/pages/about-page/about-page').then((m) => m.AboutPage),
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
