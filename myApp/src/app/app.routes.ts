import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/signup/signup.page').then(m => m.SignupPage)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./pages/forgot-password/forgot-password.page').then(m => m.ForgotPasswordPage)
  },
  {
    path: 'choose-role',
    loadComponent: () => import('./pages/choose-role/choose-role.page').then(m => m.ChooseRolePage),
    canActivate: [authGuard]
  },
  {
    path: 'customer-dashboard',
    loadComponent: () => import('./pages/customer-dashboard/customer-dashboard.page').then(m => m.CustomerDashboardPage),
    //canActivate: [authGuard]
  },
  {
    path: 'haulmate-dashboard',
    loadComponent: () => import('./pages/haulmate-dashboard/haulmate-dashboard.page').then(m => m.HaulmateDashboardPage),
   // canActivate: [authGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.page').then(m => m.ProfilePage),
    //canActivate: [authGuard]
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'theme-settings',
    loadComponent: () => import('./pages/theme-settings/theme-settings.page').then(m => m.ThemeSettingsPage)
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
