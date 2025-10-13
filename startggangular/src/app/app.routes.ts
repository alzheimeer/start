import { Routes } from '@angular/router';
import { TestComponent } from './components/test.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { TournamentsComponent } from './components/tournaments/tournaments.component';
import { EventsComponent } from './components/events/events.component';
import { AuthGuard } from './guards/auth.guard';
import { TournamentFormComponent } from './components/tournaments/tournament-form.component';
import { TournamentDetailComponent } from './components/tournaments/tournament-detail.component';
import { EventFormComponent } from './components/events/event-form.component';
import { EventDetailComponent } from './components/events/event-detail.component';
import { BracketViewerComponent } from './components/bracket-viewer/bracket-viewer';
import { BracketTestComponent } from './components/bracket-test/bracket-test';
import { WebsocketTestComponent } from './components/websocket-test/websocket-test.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'tournaments', component: TournamentsComponent, canActivate: [AuthGuard] },
  { path: 'tournaments/create', component: TournamentFormComponent, canActivate: [AuthGuard] },
  { path: 'tournaments/edit/:id', component: TournamentFormComponent, canActivate: [AuthGuard] },
  { path: 'tournaments/:id', component: TournamentDetailComponent, canActivate: [AuthGuard] },
  // Bracket test route
  {
    path: 'bracket-test',
    component: BracketTestComponent,
    canActivate: [AuthGuard]
  },
  
  // Bracket viewer routes
  {
    path: 'bracket/:tournamentId',
    component: BracketViewerComponent,
    canActivate: [AuthGuard]
  },
  { path: 'events', component: EventsComponent, canActivate: [AuthGuard] },
  { path: 'events/create', component: EventFormComponent, canActivate: [AuthGuard] },
  { path: 'events/edit/:id', component: EventFormComponent, canActivate: [AuthGuard] },
  { path: 'events/:id', component: EventDetailComponent, canActivate: [AuthGuard] },
  {
    path: 'events/:eventId/bracket',
    component: BracketViewerComponent,
    canActivate: [AuthGuard]
  },
  { path: 'test', component: TestComponent },
  { path: 'websocket-test', component: WebsocketTestComponent },
  { path: '**', redirectTo: '/login' }
];
