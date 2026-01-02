import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { AdminUsersComponent } from './pages/admin-users/admin-users';

import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout';
import { authGuard } from './services/auth-guard';
import { MyLocationsComponent } from './pages/my-locations/my-locations';
import { LocationFormComponent } from './pages/location-form/location-form';

import { AdminLocationsComponent } from './pages/admin-locations/admin-locations';
import { ProfileComponent } from './pages/profile/profile';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password';
import { ResetPasswordComponent } from './pages/reset-password/reset-password';

import { CatalogComponent } from './pages/catalog/catalog';



export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'register', component: Register },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  {path: 'my-locations', 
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
  { path: 'catalog', component: CatalogComponent },
  { 
    path: 'admin', 
    component: AdminLayoutComponent,
    canActivate: [authGuard],       
    children: [                      
      { path: 'users', component: AdminUsersComponent }, //users
      //Wzór dodawania kolejnych operacji w panelu admina
     { path: 'locations', component: AdminLocationsComponent }, //lokalizacej
    
      // { path: 'equipment', component: AdminEquipmentComponent },
      
      // Domyślne przekierowanie po wejściu na samo admin
      { path: '', redirectTo: 'users', pathMatch: 'full' } 
    ]
  },
];