import { Routes } from '@angular/router';
import { AuthGuardService } from './guards/auth.guard';

export const routes: Routes = [
  // Public routes
  { path: 'login', loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent) },
  
  // Protected routes (require authentication)
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { 
    path: 'dashboard',
    canActivate: [AuthGuardService],
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  { 
    path: 'assessments',
    canActivate: [AuthGuardService],
    loadComponent: () => import('./components/assessment-list/assessment-list.component').then(m => m.AssessmentListComponent)
  },
  { 
    path: 'assessments/:id',
    canActivate: [AuthGuardService],
    loadComponent: () => import('./components/assessment-detail/assessment-detail.component').then(m => m.AssessmentDetailComponent)
  },
  { 
    path: 'new',
    canActivate: [AuthGuardService],
    loadComponent: () => import('./components/assessment-form/assessment-form.component').then(m => m.AssessmentFormComponent)
  },
  { 
    path: 'edit/:id',
    canActivate: [AuthGuardService],
    loadComponent: () => import('./components/assessment-form/assessment-form.component').then(m => m.AssessmentFormComponent)
  }
];
