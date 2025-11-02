import { Component, OnInit, OnDestroy, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TournamentService, Tournament } from '../../services/tournament.service';
import { Subscription } from 'rxjs';
import { DashboardAuthModalComponent } from './dashboard-auth-modal.component';
import { ThemeToggleComponent } from '../shared/theme-toggle.component';
import { TournamentFormComponent } from '../tournaments/tournament-form.component';
import { DashboardTournamentsComponent } from './dashboard-tournaments.component';
import { DashboardEventsComponent } from './dashboard-events.component';
import { EventFormComponent } from '../events/event-form.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, DashboardAuthModalComponent, ThemeToggleComponent, TournamentFormComponent, DashboardTournamentsComponent, DashboardEventsComponent, EventFormComponent],
  template: `
    <div class="min-h-screen flex relative" style="background-color: var(--primary-bg);">
      
      <!-- Mobile Overlay -->
      <div 
        *ngIf="isSidebarOpen() && isMobile()"
        class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        (click)="closeSidebar()">
      </div>

      <!-- Sidebar -->
      <aside 
        [class]="sidebarClasses()"
        style="background-color: var(--secondary-bg);">
        
        <!-- Mobile Close Button -->
        <div class="lg:hidden flex justify-end p-4">
          <button 
            (click)="closeSidebar()"
            class="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500">
            <i class="fas fa-times text-xl"></i>
          </button>
        </div>

        <div class="p-6 lg:pt-6 pt-0">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <h1 class="text-xl font-bold" style="color: var(--primary-text);">Crank Tournament</h1>
              <p class="text-sm" style="color: var(--secondary-text);">Esports Platform</p>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <nav class="mt-6 flex-1 px-3">
          <div class="px-3 py-2">
            <h3 class="text-xs font-semibold uppercase tracking-wider" style="color: var(--secondary-text);">Principal</h3>
          </div>
          <ul class="mt-2 space-y-1">
            <li>
              <button (click)="navigateTo('dashboard')" 
                      [class.active]="currentView === 'dashboard'"
                      class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                <i class="fas fa-chart-line w-5 text-center"></i>
                <span class="font-medium">Dashboard</span>
              </button>
            </li>
            <div *ngIf="currentUser">
              <li>
                <button (click)="navigateTo('tournaments')" 
                        [class.active]="currentView === 'tournaments'"
                        class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                  <i class="fas fa-trophy w-5 text-center"></i>
                  <span class="font-medium">Torneos</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('events')" 
                        [class.active]="currentView === 'events'"
                        class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                  <i class="fas fa-calendar-alt w-5 text-center"></i>
                  <span class="font-medium">Eventos</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('brackets')" 
                        [class.active]="currentView === 'brackets'"
                        class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                  <i class="fas fa-sitemap w-5 text-center"></i>
                  <span class="font-medium">Brackets</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('users')" 
                        [class.active]="currentView === 'users'"
                        class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                  <i class="fas fa-users w-5 text-center"></i>
                  <span class="font-medium">Usuarios</span>
                </button>
              </li>
              <li>
                <button (click)="navigateTo('matches')" 
                        [class.active]="currentView === 'matches'"
                        class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                  <i class="fas fa-gamepad w-5 text-center"></i>
                  <span class="font-medium">Partidas</span>
                </button>
              </li>
            </div>
          </ul>

          <div class="px-3 py-2 mt-8" *ngIf="currentUser">
            <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Administración</h3>
          </div>
          <ul class="mt-2 space-y-1" *ngIf="currentUser">
            <li>
              <button (click)="navigateTo('statistics')" 
                      [class.active]="currentView === 'statistics'"
                      class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                <i class="fas fa-chart-bar w-5 text-center"></i>
                <span class="font-medium">Estadísticas</span>
              </button>
            </li>
            <li>
              <button (click)="navigateTo('configuration')" 
                      [class.active]="currentView === 'configuration'"
                      class="nav-button w-full text-left px-3 py-3 flex items-center space-x-3 rounded-lg transition-all duration-200">
                <i class="fas fa-cog w-5 text-center"></i>
                <span class="font-medium">Configuración</span>
              </button>
            </li>
          </ul>
        </nav>

        <!-- User Section (Bottom of Sidebar) -->
        <div class="p-4 border-t border-gray-200 bg-gray-50 mt-auto">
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
      <div class="flex-1 flex flex-col overflow-hidden min-w-0">
        <!-- Header -->
        <header style="background-color: var(--secondary-bg); border-color: var(--border-color);" class="shadow-sm border-b sticky top-0 z-30">
          <div class="flex items-center justify-between px-4 lg:px-6 py-4">
            <div class="flex items-center space-x-4">
              <!-- Mobile Hamburger Menu -->
              <button 
                (click)="toggleSidebar()"
                class="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500">
                <i class="fas fa-bars text-xl"></i>
              </button>
              
              <h1 class="header-title text-xl lg:text-2xl font-semibold truncate">{{ getPageTitle() }}</h1>
            </div>
            
            <div class="flex items-center space-x-2 lg:space-x-4">
              <!-- Theme Toggle - always visible -->
              <app-theme-toggle></app-theme-toggle>
              
              <!-- Notifications and actions - only for authenticated users -->
              <div *ngIf="currentUser()" class="flex items-center space-x-2 lg:space-x-3">
                <button style="color: var(--secondary-text);" class="p-2 hover:opacity-75 transition-opacity hidden sm:block">
                  <i class="fas fa-bell text-lg"></i>
                </button>
                <button style="color: var(--secondary-text);" class="p-2 hover:opacity-75 transition-opacity hidden sm:block">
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
                  class="bg-purple-600 text-white px-3 lg:px-4 py-2 rounded-md hover:bg-purple-700 transition-colors duration-200 text-sm font-medium">
                  <i class="fas fa-sign-in-alt mr-1 lg:mr-2"></i>
                  <span class="hidden sm:inline">Iniciar Sesión</span>
                  <span class="sm:hidden">Login</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Content Area -->
        <main class="main-content flex-1 overflow-x-hidden overflow-y-auto p-4 lg:p-6">
          <!-- Public Overview for unauthenticated users -->
          <div *ngIf="!currentUser() && currentView === 'dashboard'" class="space-y-6">
            <!-- Active Tournaments -->
            <div style="background-color: var(--secondary-bg); border-color: var(--border-color);" class="rounded-lg shadow p-6 border" *ngIf="activeTournaments().length > 0">
              <h2 style="color: var(--primary-text);" class="text-xl font-semibold mb-4">Torneos Activos</h2>
              <p style="color: var(--secondary-text);" class="mb-4">Descubre los torneos más emocionantes que están sucediendo ahora.</p>
              
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div *ngFor="let tournament of activeTournaments()" 
                     style="background-color: var(--tertiary-bg); border-color: var(--border-color);" 
                     class="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div class="flex items-center justify-between mb-2">
                    <h3 style="color: var(--primary-text);" class="font-semibold truncate">{{ tournament.name }}</h3>
                    <span [class]="'px-2 py-1 text-xs rounded-full ' + (tournament.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800')">
                      {{ getStatusText(tournament.status) }}
                    </span>
                  </div>
                  <p style="color: var(--secondary-text);" class="text-sm mb-2">{{ tournament.game }}</p>
                  <p style="color: var(--secondary-text);" class="text-sm mb-3" *ngIf="tournament.description">{{ tournament.description }}</p>
                  <div style="color: var(--secondary-text);" class="flex items-center justify-between text-sm mb-3">
                    <span><i class="fas fa-users mr-1"></i> {{ tournament.participants }}/{{ tournament.maxParticipants }} participantes</span>
                    <span *ngIf="tournament.endDate"><i class="fas fa-clock mr-1"></i> {{ getTimeRemaining(tournament.endDate) }}</span>
                  </div>
                  <div class="flex items-center justify-between text-sm">
                    <span style="color: var(--accent-color);" class="font-medium" *ngIf="tournament.prize">{{ tournament.prize }}</span>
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
          
          <!-- Tournament Form View -->
          <div *ngIf="showTournamentForm() && currentUser()">
            <app-tournament-form 
              (backToList)="backToTournamentsList()"
              (tournamentCreated)="backToTournamentsList()">
            </app-tournament-form>
          </div>
          
          <!-- Event Form View -->
          <div *ngIf="showEventForm() && currentUser()">
            <app-event-form 
              (backToList)="backToEventsList()"
              (eventCreated)="backToEventsList()">
            </app-event-form>
          </div>
          
          <!-- Router Outlet for authenticated content -->
          <div *ngIf="!showTournamentForm() && !showEventForm()">
            <!-- Tournaments View -->
            <div *ngIf="currentView === 'tournaments' && currentUser()">
              <app-dashboard-tournaments 
                (createTournamentRequest)="showCreateTournamentForm()">
              </app-dashboard-tournaments>
            </div>
            
            <!-- Events View -->
            <div *ngIf="currentView === 'events' && currentUser()">
              <app-dashboard-events 
                (createEventEvent)="showCreateEventForm()">
              </app-dashboard-events>
            </div>
            
            <!-- Other Views -->
            <router-outlet *ngIf="currentView !== 'tournaments' && currentView !== 'events' && (currentUser() || currentView !== 'dashboard')"></router-outlet>
          </div>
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
    
    .nav-button {
      color: var(--primary-text);
      transition: all 0.2s ease;
    }
    
    .nav-button:hover {
      background-color: var(--tertiary-bg);
      color: var(--primary-text);
    }
    
    .nav-button.active {
      background-color: var(--accent-color);
      color: white;
    }
    
    .main-content {
      background-color: var(--secondary-bg);
    }
    
    .header-title {
      color: var(--primary-text);
    }

    /* Sidebar responsive styles */
    .sidebar-mobile {
      transform: translateX(-100%);
    }
    
    .sidebar-mobile.open {
      transform: translateX(0);
    }
    
    /* Smooth transitions for sidebar */
    aside {
      transition: transform 0.3s ease-in-out;
    }
    
    /* Mobile optimizations */
    @media (max-width: 1023px) {
      .nav-button {
        padding: 0.75rem;
        font-size: 0.875rem;
      }
      
      .nav-button i {
        width: 1.25rem;
        font-size: 1rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentView = 'dashboard';
  currentUser = signal<any>(null);
  showUserDropdown = signal(false);
  showAuthModalFlag = signal(false);
  
  // Sidebar state management with signals
  isSidebarOpen = signal(false);
  isMobile = signal(false);
  
  // Computed property for sidebar classes
  sidebarClasses = computed(() => {
    const baseClasses = 'fixed lg:relative top-0 left-0 z-50 w-64 h-full shadow-lg lg:shadow-none flex flex-col';
    const mobileClasses = this.isMobile() ? 'sidebar-mobile' : '';
    const openClass = this.isSidebarOpen() && this.isMobile() ? 'open' : '';
    
    return `${baseClasses} ${mobileClasses} ${openClass}`.trim();
  });
  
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
  
  // Tournament form view
  showTournamentForm = signal<boolean>(false);
  
  // Event form view
  showEventForm = signal<boolean>(false);
  
  private userSubscription?: Subscription;
  private tournamentsSubscription?: Subscription;
  private resizeSubscription?: Subscription;
  private routerSubscription?: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private tournamentService: TournamentService
  ) {
    // Effect to handle window resize
    effect(() => {
      if (typeof window !== 'undefined') {
        this.checkScreenSize();
        this.setupResizeListener();
      }
    });
  }

  ngOnInit() {
    this.checkScreenSize();
    this.setupResizeListener();
    
    // Subscribe to user changes
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });

    // Subscribe to router events to update currentView
    this.routerSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.updateCurrentViewFromRoute(event.url);
      }
    });

    // Set initial view based on current route
    this.updateCurrentViewFromRoute(this.router.url);

    // Load tournaments
    this.loadTournaments();
  }

  ngOnDestroy() {
    this.userSubscription?.unsubscribe();
    this.tournamentsSubscription?.unsubscribe();
    this.resizeSubscription?.unsubscribe();
    this.routerSubscription?.unsubscribe();
  }

  private updateCurrentViewFromRoute(url: string) {
    if (url.includes('/tournaments')) {
      this.currentView = 'tournaments';
    } else if (url.includes('/events')) {
      this.currentView = 'events';
    } else if (url.includes('/brackets')) {
      this.currentView = 'brackets';
    } else if (url.includes('/users')) {
      this.currentView = 'users';
    } else if (url.includes('/matches')) {
      this.currentView = 'matches';
    } else if (url.includes('/statistics')) {
      this.currentView = 'statistics';
    } else if (url.includes('/configuration')) {
      this.currentView = 'configuration';
    } else {
      this.currentView = 'dashboard';
    }
  }

  private checkScreenSize() {
    if (typeof window !== 'undefined') {
      const isMobileScreen = window.innerWidth < 1024; // lg breakpoint
      this.isMobile.set(isMobileScreen);
      
      // Auto-close sidebar on mobile when screen size changes
      if (isMobileScreen && this.isSidebarOpen()) {
        this.isSidebarOpen.set(false);
      }
    }
  }

  private setupResizeListener() {
    if (typeof window !== 'undefined') {
      this.resizeSubscription = new Subscription();
      const resizeHandler = () => this.checkScreenSize();
      window.addEventListener('resize', resizeHandler);
      
      this.resizeSubscription.add(() => {
        window.removeEventListener('resize', resizeHandler);
      });
    }
  }

  toggleSidebar() {
    this.isSidebarOpen.update(current => !current);
  }

  closeSidebar() {
    this.isSidebarOpen.set(false);
  }

  navigateTo(view: string) {
    this.currentView = view;
    
    // Close sidebar on mobile after navigation
    if (this.isMobile()) {
      this.closeSidebar();
    }
    
    // Reset detail views
    this.showTournamentDetail.set(false);
    this.showEventDetail.set(false);
    
    // Navigate using Angular Router
    switch (view) {
      case 'dashboard':
        this.router.navigate(['/overview']);
        break;
      case 'tournaments':
        this.router.navigate(['/tournaments']);
        break;
      case 'events':
        this.currentView = 'events';
        this.hideCreateTournamentForm();
        this.hideCreateEventForm();
        break;
      case 'brackets':
        this.router.navigate(['/brackets']);
        break;
      case 'users':
        this.router.navigate(['/users']);
        break;
      case 'matches':
        this.router.navigate(['/matches']);
        break;
      case 'statistics':
        this.router.navigate(['/statistics']);
        break;
      case 'configuration':
        this.router.navigate(['/configuration']);
        break;
      default:
        this.router.navigate(['/overview']);
        break;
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

  // Tournament form methods
  showCreateTournamentForm() {
    this.showTournamentForm.set(true);
  }

  hideCreateTournamentForm() {
    this.showTournamentForm.set(false);
  }

  backToTournamentsList() {
    this.hideCreateTournamentForm();
  }

  // Event form methods
  showCreateEventForm() {
    this.showEventForm.set(true);
  }

  hideCreateEventForm() {
    this.showEventForm.set(false);
  }

  backToEventsList() {
    this.hideCreateEventForm();
  }
}