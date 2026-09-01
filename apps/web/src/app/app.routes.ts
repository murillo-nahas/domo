import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    title: 'Domo',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'installments',
    title: 'Parcelas',
    loadComponent: () =>
      import('./pages/installments/installments').then((m) => m.Installments),
  },
  {
    path: 'cards',
    title: 'Cartões',
    loadComponent: () => import('./pages/cards/cards').then((m) => m.Cards),
  },
  {
    path: 'fixed',
    title: 'Fixas e assinaturas',
    loadComponent: () => import('./pages/fixed/fixed').then((m) => m.Fixed),
  },
  {
    path: 'savings',
    title: 'Aportes e reserva',
    loadComponent: () => import('./pages/savings/savings').then((m) => m.Savings),
  },
  {
    path: 'account',
    title: 'Conta',
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
  },
  {
    path: 'login',
    title: 'Entrar',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Criar conta',
    loadComponent: () =>
      import('./pages/register/register').then((m) => m.Register),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
