import { Routes } from '@angular/router';

/** Toutes les pages sont chargées à la demande (lazy loading) */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/splash/splash.component').then((m) => m.SplashComponent)
  },
  {
    path: 'accueil',
    title: 'صلاتي · Prières',
    loadComponent: () => import('./features/accueil/accueil.component').then((m) => m.AccueilComponent)
  },
  {
    path: 'qibla',
    title: 'صلاتي · Qibla',
    loadComponent: () => import('./features/qibla/qibla.component').then((m) => m.QiblaComponent)
  },
  {
    path: 'coran',
    title: 'صلاتي · Coran',
    loadComponent: () => import('./features/coran/coran.component').then((m) => m.CoranComponent)
  },
  {
    path: 'coran/:numero',
    title: 'صلاتي · Coran',
    loadComponent: () => import('./features/coran/coran.component').then((m) => m.CoranComponent)
  },
  {
    path: 'tasbih',
    title: 'صلاتي · Tasbih',
    loadComponent: () => import('./features/tasbih/tasbih.component').then((m) => m.TasbihComponent)
  },
  {
    path: 'adhkar',
    title: 'صلاتي · Adhkar',
    loadComponent: () => import('./features/adhkar/adhkar.component').then((m) => m.AdhkarComponent)
  },
  {
    path: 'calendrier',
    title: 'صلاتي · Calendrier',
    loadComponent: () => import('./features/calendrier/calendrier.component').then((m) => m.CalendrierComponent)
  },
  {
    path: 'ramadan',
    title: 'صلاتي · Ramadan',
    loadComponent: () => import('./features/ramadan/ramadan.component').then((m) => m.RamadanComponent)
  },
  {
    path: 'comparer',
    title: 'صلاتي · Comparer',
    loadComponent: () => import('./features/comparer/comparer.component').then((m) => m.ComparerComponent)
  },
  {
    path: 'a-propos',
    title: 'صلاتي · À propos',
    loadComponent: () => import('./features/a-propos/a-propos.component').then((m) => m.AProposComponent)
  },
  {
    path: 'parametres',
    title: 'صلاتي · Paramètres',
    loadComponent: () => import('./features/parametres/parametres.component').then((m) => m.ParametresComponent)
  },
  { path: '**', redirectTo: 'accueil' }
];
