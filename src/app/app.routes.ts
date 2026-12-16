import { Routes } from '@angular/router';
import { PublicLayout } from '@layouts/public-layout/public-layout';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', loadComponent: () => import('@features/home/home-page').then((m) => m.HomePage) },
      { path: 'menu', loadComponent: () => import('@features/catalog/pages/menu-page/menu-page').then((m) => m.MenuPage) },
      { path: 'cart', loadComponent: () => import('@features/cart/pages/cart-page/cart-page').then((m) => m.CartPage) },
      { path: '**', loadComponent: () => import('@features/not-found/not-found-page').then((m) => m.NotFoundPage) },
    ],
  },
];
