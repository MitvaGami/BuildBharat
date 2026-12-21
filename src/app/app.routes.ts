
import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { BuilderShellComponent } from './pages/builder/builder-shell/builder-shell.component';
import { ContractorShellComponent } from './pages/contractor/contractor-shell/contractor-shell.component';
import { HomeComponent } from './pages/home/home.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { ServicesComponent } from './pages/services/services.component';
import { AdminShellComponent } from './pages/admin/admin-shell/admin-shell.component';
import { ContactUsComponent } from './pages/contact-us/contact-us.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';

export const routes: Routes = [
  // Public pages
  { path: '', component: HomeComponent },
  { path: 'about-us', component: AboutUsComponent },
  { path: 'services', component: ServicesComponent },
  { path: 'contact-us', component: ContactUsComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Builder pages
  {
    path: 'builder',
    component: BuilderShellComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'BUILDER' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/builder/builder-dashboard/builder-dashboard.component')
            .then(m => m.BuilderDashboardComponent)
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./pages/builder/project-list/project-list.component')
            .then(m => m.ProjectListComponent)
      },
      {
        path: 'projects/new',
        loadComponent: () =>
          import('./pages/builder/project-form/project-form.component')
            .then(m => m.ProjectFormComponent)
      },
      {
        path: 'projects/:id/edit',
        loadComponent: () =>
          import('./pages/builder/project-form/project-form.component')
            .then(m => m.ProjectFormComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/builder/builder-profile/builder-profile.component')
            .then(m => m.BuilderProfileComponent)
      }
    ]
  },

  // Contractor pages
  {
    path: 'contractor',
    component: ContractorShellComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CONTRACTOR' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/contractor/contractor-dashboard/contractor-dashboard.component')
            .then(m => m.ContractorDashboardComponent)
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./pages/contractor/available-projects/available-projects.component')
            .then(m => m.AvailableProjectsComponent)
      },
      {
        path: 'projects/:id/bid',
        loadComponent: () =>
          import('./pages/contractor/place-bid/place-bid.component')
            .then(m => m.PlaceBidComponent)
      },
      {
        path: 'my-bids',
        loadComponent: () =>
          import('./pages/contractor/my-bids/my-bids.component')
            .then(m => m.MyBidsComponent)
      },
      {
        path: 'assigned',
        loadComponent: () =>
          import('./pages/contractor/assigned-projects/assigned-projects.component')
            .then(m => m.AssignedProjectsComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/contractor/contractor-profile/contractor-profile.component')
            .then(m => m.ContractorProfileComponent)
      }
    ]
  },

  // Admin pages
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/admin/admin-dashboard/admin-dashboard.component')
            .then(m => m.AdminDashboardComponent)
      },
      {
        path: 'projects/:id/bids',
        loadComponent: () =>
          import('./pages/admin/bids-ranking/bids-ranking.component')
            .then(m => m.BidsRankingComponent)
      }
    ]
  },

  { path: '**', redirectTo: '' }
];
