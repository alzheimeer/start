import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Tournament {
  name: string;
  game: string;
  participants: number;
  status: string;
  date: string;
}

interface QuickAction {
  title: string;
  description: string;
  iconBg: string;
  iconPath: string;
}

interface Statistics {
  activeTournaments: number;
  totalParticipants: number;
  completedMatches: number;
  totalRevenue: string;
}

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
        <div class="flex items-center">
          <div class="flex-1">
            <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wide">Torneos Activos</h3>
            <p class="text-3xl font-bold text-gray-900">{{ statistics().activeTournaments }}</p>
          </div>
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
        <div class="flex items-center">
          <div class="flex-1">
            <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wide">Participantes</h3>
            <p class="text-3xl font-bold text-gray-900">{{ statistics().totalParticipants }}</p>
          </div>
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
        <div class="flex items-center">
          <div class="flex-1">
            <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wide">Partidas Completadas</h3>
            <p class="text-3xl font-bold text-gray-900">{{ statistics().completedMatches }}</p>
          </div>
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
        <div class="flex items-center">
          <div class="flex-1">
            <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wide">Ingresos Totales</h3>
            <p class="text-3xl font-bold text-gray-900">{{ statistics().totalRevenue }}</p>
          </div>
          <div class="flex-shrink-0">
            <div class="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"></path>
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clip-rule="evenodd"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Tournaments Table -->
    <div class="bg-white rounded-lg shadow-md mb-8">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">Torneos Recientes</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Torneo</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Juego</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participantes</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            @for (tournament of recentTournaments(); track tournament.name) {
              <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ tournament.name }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ tournament.game }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ tournament.participants }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [class]="getStatusClass(tournament.status)" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                    {{ tournament.status }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ tournament.date }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      @for (action of quickActions(); track action.title) {
        <button class="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 text-left group">
          <div class="flex items-center">
            <div [class]="action.iconBg" class="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path [attr.d]="action.iconPath"></path>
              </svg>
            </div>
            <div class="ml-4">
              <h3 class="text-sm font-medium text-gray-900 group-hover:text-blue-600">{{ action.title }}</h3>
              <p class="text-xs text-gray-500">{{ action.description }}</p>
            </div>
          </div>
        </button>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      padding: 24px;
    }
  `]
})
export class DashboardOverviewComponent {
  statistics = signal<Statistics>({
    activeTournaments: 24,
    totalParticipants: 1247,
    completedMatches: 3891,
    totalRevenue: '$12,450'
  });

  recentTournaments = signal<Tournament[]>([
    { name: 'Street Fighter 6 Championship', game: 'Street Fighter 6', participants: 64, status: 'En Progreso', date: '2024-01-15' },
    { name: 'Tekken 8 Winter Cup', game: 'Tekken 8', participants: 32, status: 'Finalizado', date: '2024-01-14' },
    { name: 'Mortal Kombat 1 Pro League', game: 'Mortal Kombat 1', participants: 128, status: 'Registrando', date: '2024-01-20' },
    { name: 'Guilty Gear Strive Monthly', game: 'Guilty Gear Strive', participants: 48, status: 'En Progreso', date: '2024-01-13' }
  ]);

  quickActions = signal<QuickAction[]>([
    {
      title: 'Crear Torneo',
      description: 'Nuevo torneo competitivo',
      iconBg: 'bg-blue-500',
      iconPath: 'M12 6v6m0 0v6m0-6h6m-6 0H6'
    },
    {
      title: 'Nuevo Evento',
      description: 'Organizar evento especial',
      iconBg: 'bg-green-500',
      iconPath: 'M8 7V3a1 1 0 012 0v4l-2 0zm0 0v8a1 1 0 002 0V7h0z'
    },
    {
      title: 'Ver Brackets',
      description: 'Revisar eliminatorias',
      iconBg: 'bg-yellow-500',
      iconPath: 'M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z'
    },
    {
      title: 'Gestionar Usuarios',
      description: 'Administrar jugadores',
      iconBg: 'bg-purple-500',
      iconPath: 'M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z'
    }
  ]);

  getStatusClass(status: string): string {
    switch (status) {
      case 'En Progreso':
        return 'bg-yellow-100 text-yellow-800';
      case 'Finalizado':
        return 'bg-green-100 text-green-800';
      case 'Registrando':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}