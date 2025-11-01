import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TournamentService, Tournament } from '../../services/tournament.service';
import { Subscription } from 'rxjs';
import { DashboardAuthModalComponent } from './dashboard-auth-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, DashboardAuthModalComponent],
  template: `
    <div class="min-h-screen bg-gray-100 flex">
      <!-- Sidebar -->
      <aside class="w-64 bg-white shadow-lg">
        <div class="p-6">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <h1 class="text-xl font-bold text-gray-900">Crank Tournament</h1>
              <p class="text-sm text-gray-500">Esports Platform</p>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <nav class="mt-6 flex-1">
          <div class="px-6 py-2">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Principal</h3>
          </div>
          <ul class="mt-2 space-y-1">
            <li>
              <button (click)="navigateTo('dashboard')" 
                      [class]="currentView === 'dashboard' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                      class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                <i class="fas fa-chart-line w-5"></i>
                <span class="font-medium">Dashboard</span>
              </button>
            </li>
            <div *ngIf="currentUser">
              <li>
                <button (click)="navigateTo('tournaments')" 
                        [class]="currentView === 'tournaments' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                        class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                  <i class="fas fa-trophy w-5"></i>
                  <span class="font-medium">Torneos</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('events')" 
                        [class]="currentView === 'events' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                        class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                  <i class="fas fa-calendar-alt w-5"></i>
                  <span class="font-medium">Eventos</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('brackets')" 
                        [class]="currentView === 'brackets' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                        class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                  <i class="fas fa-sitemap w-5"></i>
                  <span class="font-medium">Brackets</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('users')" 
                        [class]="currentView === 'users' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                        class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                  <i class="fas fa-users w-5"></i>
                  <span class="font-medium">Usuarios</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('matches')" 
                        [class]="currentView === 'matches' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                        class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                  <i class="fas fa-gamepad w-5"></i>
                  <span class="font-medium">Partidas</span>
                </button>
              </li>
            </div>
          </ul>

          <div class="px-6 py-2 mt-8" *ngIf="currentUser">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Administración</h3>
          </div>
          <ul class="mt-2 space-y-1" *ngIf="currentUser">
            <li>
              <button (click)="navigateTo('statistics')" 
                      [class]="currentView === 'statistics' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                      class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                <i class="fas fa-chart-bar w-5"></i>
                <span class="font-medium">Estadísticas</span>
              </button>
            </li>
            <li>
              <button (click)="navigateTo('configuration')" 
                      [class]="currentView === 'configuration' ? 'bg-purple-50 border-r-2 border-purple-500 text-purple-700' : 'text-gray-700 hover:bg-gray-50'"
                      class="w-full text-left px-6 py-3 flex items-center space-x-3 transition-colors duration-200">
                <i class="fas fa-cog w-5"></i>
                <span class="font-medium">Configuración</span>
              </button>
            </li>
          </ul>
        </nav>

        <!-- User Section (Bottom of Sidebar) -->
        <div class="p-4 border-t border-gray-200 bg-gray-50">
          <div class="flex items-center" *ngIf="currentUser; else loginPrompt">
            <div class="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
              {{ getUserInitials() }}
            </div>
            <div class="ml-3 flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">{{ getUserFullName() }}</p>
              <p class="text-xs text-gray-500 truncate">{{ currentUser()?.role || 'Usuario' }}</p>
            </div>
          </div>
          <ng-template #loginPrompt>
            <button (click)="showAuthModal()" class="w-full flex items-center justify-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 transition-colors duration-200">
              <i class="fas fa-sign-in-alt mr-2"></i>
              Iniciar Sesión
            </button>
          </ng-template>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
          <div class="flex items-center justify-between px-6 py-4">
            <div class="flex items-center">
              <h1 class="text-2xl font-semibold text-gray-900">{{ getPageTitle() }}</h1>
            </div>
            
            <div class="flex items-center space-x-4">
              <!-- Notifications and actions - only for authenticated users -->
              <div *ngIf="currentUser()" class="flex items-center space-x-3">
                <button class="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <i class="fas fa-bell text-lg"></i>
                </button>
                <button class="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <i class="fas fa-envelope text-lg"></i>
                </button>
                
                <!-- User Profile Dropdown -->
                <div class="relative">
                  <button 
                    (click)="toggleUserDropdown()"
                    class="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-50 transition-colors">
                    <div class="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {{ getUserInitials() }}
                    </div>
                  </button>
                  
                  <!-- Dropdown Menu -->
                  <div *ngIf="showUserDropdown()" 
                       class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <i class="fas fa-user mr-2"></i>
                      Mi Perfil
                    </a>
                    <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <i class="fas fa-cog mr-2"></i>
                      Configuración
                    </a>
                    <hr class="my-1">
                    <button 
                      (click)="logout()"
                      class="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <i class="fas fa-sign-out-alt mr-2"></i>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Login button for unauthenticated users -->
              <div *ngIf="!currentUser()">
                <button 
                  (click)="showAuthModal()"
                  class="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors duration-200 text-sm font-medium">
                  <i class="fas fa-sign-in-alt mr-2"></i>
                  Iniciar Sesión
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Content Area -->
        <main class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <!-- Public Overview for unauthenticated users -->
          <div *ngIf="!currentUser() && currentView === 'dashboard'" class="space-y-6">
            <!-- Active Tournaments -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="activeTournaments().length > 0">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">Torneos Activos</h2>
              <p class="text-gray-600 mb-4">Descubre los torneos más emocionantes que están sucediendo ahora.</p>
              
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div *ngFor="let tournament of activeTournaments()" 
                     class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div class="flex items-center justify-between mb-2">
                    <h3 class="font-semibold text-gray-900 truncate">{{ tournament.name }}</h3>
                    <span [class]="'px-2 py-1 text-xs rounded-full ' + (tournament.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800')">
                      {{ getStatusText(tournament.status) }}
                    </span>
                  </div>
                  <p class="text-sm text-gray-600 mb-2">{{ tournament.game }}</p>
                  <p class="text-sm text-gray-600 mb-3" *ngIf="tournament.description">{{ tournament.description }}</p>
                  <div class="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span><i class="fas fa-users mr-1"></i> {{ tournament.participants }}/{{ tournament.maxParticipants }} participantes</span>
                    <span *ngIf="tournament.endDate"><i class="fas fa-clock mr-1"></i> {{ getTimeRemaining(tournament.endDate) }}</span>
                  </div>
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-purple-600 font-medium" *ngIf="tournament.prize">{{ tournament.prize }}</span>
                    <button 
                      (click)="joinTournament(tournament)"
                      class="bg-purple-600 text-white px-3 py-1 rounded text-xs hover:bg-purple-700 transition-colors">
                      Ver Detalles
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Upcoming Tournaments -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="upcomingTournaments().length > 0">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">Próximos Torneos</h2>
              <p class="text-gray-600 mb-4">No te pierdas estos emocionantes torneos que están por comenzar.</p>
              
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div *ngFor="let tournament of upcomingTournaments()" 
                     class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div class="flex items-center justify-between mb-2">
                    <h3 class="font-semibold text-gray-900 truncate">{{ tournament.name }}</h3>
                    <span class="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {{ getStatusText(tournament.status) }}
                    </span>
                  </div>
                  <p class="text-sm text-gray-600 mb-2">{{ tournament.game }}</p>
                  <p class="text-sm text-gray-600 mb-3" *ngIf="tournament.description">{{ tournament.description }}</p>
                  <div class="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span><i class="fas fa-users mr-1"></i> {{ tournament.participants }}/{{ tournament.maxParticipants }} participantes</span>
                    <span><i class="fas fa-calendar mr-1"></i> {{ getTimeRemaining(tournament.startDate) }}</span>
                  </div>
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-purple-600 font-medium" *ngIf="tournament.prize">{{ tournament.prize }}</span>
                    <button 
                      (click)="joinTournament(tournament)"
                      class="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors">
                      Ver Detalles
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Registration Open Tournaments -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="registrationTournaments().length > 0">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">Inscripciones Abiertas</h2>
              <p class="text-gray-600 mb-4">¡Únete ahora! Estos torneos están aceptando nuevos participantes.</p>
              
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div *ngFor="let tournament of registrationTournaments()" 
                     class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div class="flex items-center justify-between mb-2">
                    <h3 class="font-semibold text-gray-900 truncate">{{ tournament.name }}</h3>
                    <span class="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                      {{ getStatusText(tournament.status) }}
                    </span>
                  </div>
                  <p class="text-sm text-gray-600 mb-2">{{ tournament.game }}</p>
                  <p class="text-sm text-gray-600 mb-3" *ngIf="tournament.description">{{ tournament.description }}</p>
                  <div class="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span><i class="fas fa-users mr-1"></i> {{ tournament.participants }}/{{ tournament.maxParticipants }} participantes</span>
                    <span *ngIf="tournament.registrationDeadline"><i class="fas fa-clock mr-1"></i> {{ getTimeRemaining(tournament.registrationDeadline) }}</span>
                  </div>
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-purple-600 font-medium" *ngIf="tournament.prize">{{ tournament.prize }}</span>
                    <button 
                      (click)="joinTournament(tournament)"
                      class="bg-yellow-600 text-white px-3 py-1 rounded text-xs hover:bg-yellow-700 transition-colors">
                      Inscribirse
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Call to Action -->
            <div class="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg shadow p-6 text-center text-white">
              <h2 class="text-2xl font-bold mb-2">¡Únete a la Comunidad!</h2>
              <p class="mb-4 opacity-90">Crea tu cuenta y participa en torneos emocionantes con premios increíbles.</p>
              <button 
                (click)="showAuthModal()"
                class="bg-white text-purple-600 px-6 py-3 rounded-md hover:bg-gray-100 transition-colors duration-200 font-medium">
                <i class="fas fa-rocket mr-2"></i>
                Comenzar Ahora
              </button>
            </div>
          </div>
          
          <!-- Router Outlet for authenticated content -->
          <router-outlet *ngIf="currentUser() || currentView !== 'dashboard'"></router-outlet>
        </main>
      </div>
      
      <!-- Auth Modal -->
      <app-dashboard-auth-modal 
        *ngIf="showAuthModalFlag()"
        (closeModalEvent)="hideAuthModal()"
        (loginSuccess)="onLoginSuccess()">
      </app-dashboard-auth-modal>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentView = 'dashboard';
  currentUser = signal<any>(null);
  showUserDropdown = signal(false);
  showAuthModalFlag = signal(false);
  
  // Tournament data
  activeTournaments = signal<Tournament[]>([]);
  upcomingTournaments = signal<Tournament[]>([]);
  registrationTournaments = signal<Tournament[]>([]);
  
  // Tournament detail view
  selectedTournamentId = signal<string | null>(null);
  showTournamentDetail = signal<boolean>(false);
  
  // Event detail view
  selectedEventId = signal<string | null>(null);
  showEventDetail = signal<boolean>(false);
  
  private userSubscription?: Subscription;
  private tournamentsSubscription?: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private tournamentService: TournamentService
  ) {}

  ngOnInit() {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });
    
    // Load tournament data
    this.loadTournaments();
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
    if (this.tournamentsSubscription) {
      this.tournamentsSubscription.unsubscribe();
    }
  }

  private loadTournaments() {
    // Load active tournaments
    this.tournamentService.getActiveTournaments().subscribe(tournaments => {
      this.activeTournaments.set(tournaments);
    });
    
    // Load upcoming tournaments
    this.tournamentService.getUpcomingTournaments().subscribe(tournaments => {
      this.upcomingTournaments.set(tournaments);
    });
    
    // Load registration open tournaments
    this.tournamentService.getRegistrationOpenTournaments().subscribe(tournaments => {
      this.registrationTournaments.set(tournaments);
    });
  }

  navigateTo(view: string) {
    // Only allow navigation to protected routes if user is authenticated
    const protectedRoutes = ['tournaments', 'events', 'brackets', 'users', 'matches', 'statistics', 'configuration'];
    
    if (protectedRoutes.includes(view) && !this.currentUser()) {
      this.showAuthModal();
      return;
    }

    this.currentView = view;
    if (view === 'dashboard') {
      this.router.navigate(['/']);
    } else {
      this.router.navigate([`/${view}`]);
    }
  }

  showAuthModal() {
    this.showAuthModalFlag.set(true);
  }

  hideAuthModal() {
    this.showAuthModalFlag.set(false);
  }

  onLoginSuccess() {
    // Modal will close automatically, user data will be updated via subscription
    console.log('Login successful');
  }

  toggleUserDropdown() {
    this.showUserDropdown.set(!this.showUserDropdown());
  }

  getUserInitials(): string {
    const user = this.currentUser();
    if (!user) return '';
    
    if (user.firstName && user.lastName) {
      return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
    } else if (user.username) {
      return user.username.charAt(0).toUpperCase();
    } else if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  }

  getUserFullName(): string {
    const user = this.currentUser();
    if (!user) return '';
    
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    } else if (user.username) {
      return user.username;
    } else if (user.email) {
      return user.email;
    }
    return 'Usuario';
  }

  logout() {
    this.authService.logout();
    this.showUserDropdown.set(false);
    this.currentView = 'dashboard';
    this.router.navigate(['/']);
  }

  getPageTitle(): string {
    const titles: { [key: string]: string } = {
      'dashboard': 'Dashboard',
      'tournaments': 'Torneos',
      'events': 'Eventos',
      'brackets': 'Brackets',
      'users': 'Usuarios',
      'matches': 'Partidas',
      'statistics': 'Estadísticas',
      'configuration': 'Configuración'
    };
    return titles[this.currentView] || 'Dashboard';
  }

  // Tournament helper methods
  getTimeRemaining(dateString: string): string {
    return this.tournamentService.getTimeRemaining(dateString);
  }

  getStatusText(status: Tournament['status']): string {
    return this.tournamentService.getStatusText(status);
  }

  getStatusColor(status: Tournament['status']): string {
    return this.tournamentService.getStatusColor(status);
  }

  joinTournament(tournament: Tournament) {
    if (!this.currentUser()) {
      this.showAuthModal();
      return;
    }
    
    // Here you would implement the actual join tournament logic
    console.log('Joining tournament:', tournament.name);
    // For now, just show a message
    alert(`Te has unido al torneo: ${tournament.name}`);
  }

  // Tournament detail methods
  showTournamentDetails(tournamentId: string) {
    this.selectedTournamentId.set(tournamentId);
    this.showTournamentDetail.set(true);
  }

  hideTournamentDetails() {
    this.selectedTournamentId.set(null);
    this.showTournamentDetail.set(false);
  }

  backToTournaments() {
    this.hideTournamentDetails();
  }

  // Event detail methods
  showEventDetails(eventId: string) {
    this.selectedEventId.set(eventId);
    this.showEventDetail.set(true);
  }

  hideEventDetails() {
    this.selectedEventId.set(null);
    this.showEventDetail.set(false);
  }

  backToEvents() {
    this.hideEventDetails();
  }
}