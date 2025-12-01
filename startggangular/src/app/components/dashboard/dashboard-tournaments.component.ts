import { Component, signal, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TournamentsComponent } from '../tournaments/tournaments.component';
import { TournamentDetailComponent } from '../tournaments/tournament-detail.component';

@Component({
  selector: 'app-dashboard-tournaments',
  standalone: true,
  imports: [CommonModule, TournamentsComponent, TournamentDetailComponent],
  template: `
    <div class="dashboard-tournaments-wrapper">
      <!-- Vista de lista de torneos -->
      @if (!showTournamentDetail()) {
        <app-tournaments 
          (viewTournamentDetails)="onViewTournamentDetails($event)"
          (createTournamentEvent)="onCreateTournament()">
        </app-tournaments>
      }
      
      <!-- Vista de detalles de torneo -->
      @if (showTournamentDetail() && selectedTournamentId()) {
        <div class="tournament-detail-container">
          <div class="tournament-detail-header">
            <button 
              (click)="backToTournaments()" 
              class="btn btn-outline">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Volver a Torneos
            </button>
          </div>
          <app-tournament-detail [tournamentId]="selectedTournamentId() || undefined"></app-tournament-detail>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard-tournaments-wrapper {
      padding: 0;
      margin: 0;
    }
    
    .tournament-detail-container {
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }
    
    .tournament-detail-header {
      padding: 20px;
      border-bottom: 1px solid #e5e7eb;
      background: #f9fafb;
    }
    
    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: none;
    }
    
    .btn-outline {
      background: white;
      color: #6b7280;
      border: 1px solid #d1d5db;
    }
    
    .btn-outline:hover {
      background: #f9fafb;
      color: #374151;
      border-color: #9ca3af;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-container {
      min-height: auto;
      background: transparent;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-header {
      background: transparent;
      color: #333;
      padding: 20px 0;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-header h1 {
      color: #333;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-header p {
      color: #666;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-main {
      padding: 20px 0;
    }
  `]
})
export class DashboardTournamentsComponent {
  @Output() createTournamentRequest = new EventEmitter<void>();
  
  selectedTournamentId = signal<string | null>(null);
  showTournamentDetail = signal<boolean>(false);

  onViewTournamentDetails(tournamentId: string) {
    this.selectedTournamentId.set(tournamentId);
    this.showTournamentDetail.set(true);
  }

  onCreateTournament() {
    this.createTournamentRequest.emit();
  }

  backToTournaments() {
    this.showTournamentDetail.set(false);
    this.selectedTournamentId.set(null);
  }
}