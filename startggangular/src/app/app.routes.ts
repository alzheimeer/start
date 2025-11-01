import { Routes } from '@angular/router';
import { TestComponent } from './components/test.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AuthGuard } from './guards/auth.guard';
import { DashboardOverviewComponent } from './components/dashboard/dashboard-overview.component';

export const routes: Routes = [
  { 
    path: '', 
    component: DashboardComponent,
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: DashboardOverviewComponent },
      { 
        path: 'tournaments', 
        loadComponent: () => import('./components/dashboard/dashboard-tournaments.component').then(m => m.DashboardTournamentsComponent),
        canActivate: [AuthGuard] 
      },
      { 
        path: 'events', 
        loadComponent: () => import('./components/dashboard/dashboard-events.component').then(m => m.DashboardEventsComponent),
        canActivate: [AuthGuard] 
      },
      { path: 'brackets', component: DashboardOverviewComponent, canActivate: [AuthGuard] },
      { path: 'users', component: DashboardOverviewComponent, canActivate: [AuthGuard] },
      { path: 'matches', component: DashboardOverviewComponent, canActivate: [AuthGuard] },
      { path: 'statistics', component: DashboardOverviewComponent, canActivate: [AuthGuard] },
      { path: 'configuration', component: DashboardOverviewComponent, canActivate: [AuthGuard] }
    ]
  },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'tournaments', 
    loadComponent: () => import('./components/tournaments/tournaments.component').then(m => m.TournamentsComponent),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'tournaments/create', 
    loadComponent: () => import('./components/tournaments/tournament-form.component').then(m => m.TournamentFormComponent),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'tournaments/edit/:id', 
    loadComponent: () => import('./components/tournaments/tournament-form.component').then(m => m.TournamentFormComponent),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'tournaments/:id', 
    loadComponent: () => import('./components/tournaments/tournament-detail.component').then(m => m.TournamentDetailComponent),
    canActivate: [AuthGuard] 
  },
  // Bracket test route
  {
    path: 'bracket-test',
    loadComponent: () => import('./components/bracket-test/bracket-test').then(m => m.BracketTestComponent),
    canActivate: [AuthGuard]
  },
  
  // Bracket viewer routes
  {
    path: 'bracket/:tournamentId',
    loadComponent: () => import('./components/bracket-viewer/bracket-viewer').then(m => m.BracketViewerComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'events', 
    loadComponent: () => import('./components/events/events.component').then(m => m.EventsComponent),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'events/create', 
    loadComponent: () => import('./components/events/event-form.component').then(m => m.EventFormComponent),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'events/edit/:id', 
    loadComponent: () => import('./components/events/event-form.component').then(m => m.EventFormComponent),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'events/:id', 
    loadComponent: () => import('./components/events/event-detail.component').then(m => m.EventDetailComponent),
    canActivate: [AuthGuard] 
  },
  {
    path: 'events/:eventId/bracket',
    loadComponent: () => import('./components/bracket-viewer/bracket-viewer').then(m => m.BracketViewerComponent),
    canActivate: [AuthGuard]
  },
  { path: 'test', component: TestComponent },
  { 
    path: 'websocket-test', 
    loadComponent: () => import('./components/websocket-test/websocket-test.component').then(m => m.WebsocketTestComponent)
  },
  { path: '**', redirectTo: '/' }
];
