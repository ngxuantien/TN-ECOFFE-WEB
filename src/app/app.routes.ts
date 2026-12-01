import { Routes } from '@angular/router';
import { PublicLayout } from '@layouts/public-layout/public-layout';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', loadComponent: () => import('@features/home/home-page').then((m) => m.HomePage) },
      { path: '**', loadComponent: () => import('@features/not-found/not-found-page').then((m) => m.NotFoundPage) },
    ],
  },
];
