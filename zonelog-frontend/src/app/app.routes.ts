import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';

// Admin Pages
import { AdminUsersComponent } from './pages/admin-users/admin-users';
import { AdminLocationsComponent } from './pages/admin-locations/admin-locations';
import { AdminEquipmentComponent } from './pages/admin-equipment/admin-equipment';
// 👇 NOWY IMPORT ADMINA
import { AdminLoansComponent } from './pages/admin-loans/admin-loans'; 

import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout';

import { authGuard } from './services/auth-guard';
import { adminGuard } from './services/admin-guard';

import { MyLocationsComponent } from './pages/my-locations/my-locations';
import { LocationFormComponent } from './pages/location-form/location-form';
// 👇 NOWY IMPORT USERA
import { MyLoansComponent } from './pages/my-loans/my-loans';

import { ProfileComponent } from './pages/profile/profile';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password';
import { ResetPasswordComponent } from './pages/reset-password/reset-password';

import { CatalogComponent } from './pages/catalog/catalog';
import { LocationDetails } from './pages/location-details/location-details';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'register', component: Register },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },

  { path: 'my-locations', 
    component: MyLocationsComponent, 
    canActivate: [authGuard] 
  },
  { 
    path: 'my-locations/add', 
    component: LocationFormComponent, 
    canActivate: [authGuard] 
  },
  { 
    path: 'my-locations/edit/:id', 
    component: LocationFormComponent, 
    canActivate: [authGuard] 
  },

  // 👇 TUTAJ DODAJEMY TRASĘ DO TWOICH WYPOŻYCZEŃ
  { 
    path: 'my-loans', 
    component: MyLoansComponent, 
    canActivate: [authGuard] 
  },

  { path: 'catalog', component: CatalogComponent },

  { 
    path: 'locations/:id', 
    component: LocationDetails, 
    canActivate: [authGuard] 
  },

  { 
    path: 'admin', 
    component: AdminLayoutComponent,
    canActivate: [authGuard, adminGuard],       
    children: [                      
      { path: 'users', component: AdminUsersComponent },
      { path: 'locations', component: AdminLocationsComponent },
      { path: 'equipment', component: AdminEquipmentComponent },
      
      // 👇 TUTAJ DODAJEMY ZARZĄDZANIE WYPOŻYCZENIAMI DLA ADMINA
      { path: 'loans', component: AdminLoansComponent },

      { path: '', redirectTo: 'users', pathMatch: 'full' } 
    ]
  },
];