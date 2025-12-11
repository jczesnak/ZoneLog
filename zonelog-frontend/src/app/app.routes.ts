import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { AdminUsersComponent } from './pages/admin-users/admin-users';

import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout';
import { authGuard } from './services/auth-guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  
  { 
    path: 'admin', 
    component: AdminLayoutComponent,
    canActivate: [authGuard],       
    children: [                      
      { path: 'users', component: AdminUsersComponent }, //users
      //Wzór dodawania kolejnych operacji w panelu admina
      // { path: 'locations', component: AdminLocationsComponent },
      // { path: 'equipment', component: AdminEquipmentComponent },
      
      // Domyślne przekierowanie po wejściu na samo admin
      { path: '', redirectTo: 'users', pathMatch: 'full' } 
    ]
  },
];