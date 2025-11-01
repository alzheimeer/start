import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tournaments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tournaments-container">
      <header class="tournaments-header">
        <div class="header-content">
          <div class="header-text">
            <h1>🏆 Torneos</h1>
            <p>Descubre y participa en torneos emocionantes</p>
          </div>
          <button (click)="createTournament()" class="btn btn-primary">
            ➕ Crear Torneo
          </button>
        </div>
      </header>
      
      <main class="tournaments-main">
        <div class="tournaments-grid" *ngIf="tournaments.length > 0; else noTournaments">
          <div class="tournament-card" *ngFor="let tournament of tournaments">
            <div class="tournament-header">
              <h3>{{ tournament.name }}</h3>
              <span class="tournament-status" [class]="'status-' + tournament.status.toLowerCase()">
                {{ tournament.status }}
              </span>
            </div>
            
            <div class="tournament-info">
              <p class="tournament-description">{{ tournament.description }}</p>
              <div class="tournament-meta">
                <div class="meta-item">
                  <span class="meta-label">Juego:</span>
                  <span class="meta-value">{{ tournament.game }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">Participantes:</span>
                  <span class="meta-value">{{ tournament.maxParticipants }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">Fecha:</span>
                  <span class="meta-value">{{ formatDate(tournament.startDate) }}</span>
                </div>
              </div>
            </div>
            
            <div class="tournament-actions">
              <div class="card-actions">
                <button (click)="viewTournament(tournament.id)" class="btn btn-outline">
                  Ver Detalles
                </button>
                <button 
                  (click)="joinTournament(tournament.id)" 
                  class="btn"
                  [class.btn-primary]="canJoinTournament(tournament)"
                  [class.btn-success]="isUserParticipating(tournament)"
                  [class.btn-disabled]="!canJoinTournament(tournament) && !isUserParticipating(tournament)"
                  [disabled]="!canJoinTournament(tournament) || joiningTournaments.has(tournament.id)"
                >
                  {{ getJoinButtonText(tournament) }}
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <ng-template #noTournaments>
          <div class="empty-state">
            <div class="empty-icon">🏆</div>
            <h2>No hay torneos disponibles</h2>
            <p>Sé el primero en crear un torneo emocionante</p>
            <button (click)="createTournament()" class="btn btn-primary">Crear Primer Torneo</button>
          </div>
        </ng-template>
      </main>
    </div>
  `,
  styles: [`
    .tournaments-container {
      min-height: 100vh;
      background: #f8f9fa;
    }
    
    .tournaments-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 0;
    }
    
    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .header-text h1 {
      font-size: 36px;
      margin: 0 0 10px 0;
      font-weight: 700;
    }
    
    .header-text p {
      font-size: 16px;
      margin: 0;
      opacity: 0.9;
    }
    
    .tournaments-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .tournaments-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 30px;
    }
    
    .tournament-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .tournament-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }
    
    .tournament-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 15px;
    }
    
    .tournament-header h3 {
      color: #333;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      flex: 1;
    }
    
    .tournament-status {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .status-upcoming {
      background: #e3f2fd;
      color: #1976d2;
    }
    
    .status-active {
      background: #e8f5e8;
      color: #2e7d32;
    }
    
    .status-completed {
      background: #f3e5f5;
      color: #7b1fa2;
    }
    
    .tournament-info {
      margin-bottom: 20px;
    }
    
    .tournament-description {
      color: #666;
      margin: 0 0 15px 0;
      font-size: 14px;
      line-height: 1.5;
    }
    
    .tournament-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .meta-item {
      display: flex;
      justify-content: space-between;
    }
    
    .meta-label {
      color: #666;
      font-size: 14px;
    }
    
    .meta-value {
      color: #333;
      font-size: 14px;
      font-weight: 500;
    }
    
    .tournament-actions {
      margin-top: 20px;
    }
    
    .card-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      flex: 1;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
    }

    .btn-success {
      background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
      color: white;
    }

    .btn-success:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(40, 167, 69, 0.4);
    }

    .btn-disabled {
      background: #e9ecef;
      color: #6c757d;
      cursor: not-allowed;
    }

    .btn-disabled:hover {
      transform: none;
      box-shadow: none;
    }
    
    .btn-secondary {
      background: #f8f9fa;
      color: #333;
      border: 1px solid #e9ecef;
    }
    
    .btn-secondary:hover {
      background: #e9ecef;
    }
    
    .btn-outline {
      background: transparent;
      color: #667eea;
      border: 2px solid #667eea;
    }
    
    .btn-outline:hover {
      background: #667eea;
      color: white;
    }
    
    .empty-state {
      text-align: center;
      padding: 80px 20px;
    }
    
    .empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
    }
    
    .empty-state h2 {
      color: #333;
      margin: 0 0 10px 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    .empty-state p {
      color: #666;
      margin: 0 0 30px 0;
      font-size: 16px;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 15px;
        text-align: center;
      }
      
      .tournaments-grid {
        grid-template-columns: 1fr;
      }
      
      .tournament-actions {
        flex-direction: column;
      }
    }
  `]
})
export class TournamentsComponent implements OnInit {
  @Output() viewTournamentDetails = new EventEmitter<string>();
  
  tournaments: any[] = [];
  isLoading = false;
  currentUser: any = null;
  joiningTournaments: Set<string> = new Set();

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadTournaments();
  }

  loadTournaments() {
    this.isLoading = true;
    this.apiService.getTournaments().subscribe({
      next: (response) => {
        // El backend devuelve { data: [...], meta: {...} }
        this.tournaments = response.data || response || [];
        this.isLoading = false;
        console.log('Torneos cargados:', this.tournaments);
      },
      error: (error: any) => {
        console.error('Error loading tournaments:', error);
        this.isLoading = false;
        // Mock data for demonstration
        this.tournaments = [
          {
            id: '1',
            name: 'Torneo de Prueba',
            description: 'Un torneo de demostración para probar la funcionalidad',
            game: 'Street Fighter 6',
            maxParticipants: 32,
            startDate: new Date(),
            status: 'UPCOMING'
          }
        ];
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  createTournament() {
    this.router.navigate(['/tournaments/create']);
  }

  canJoinTournament(tournament: any): boolean {
    if (!this.currentUser || !tournament) return false;
    
    // Check if already joined
    const alreadyJoined = tournament.participants?.some((p: any) => 
      p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
    if (alreadyJoined) return false;
    
    // Check if tournament is full
    if (tournament.maxParticipants && 
        tournament.participants?.length >= tournament.maxParticipants) {
      return false;
    }
    
    // Check if registration is still open
    if (tournament.registrationDeadline) {
      const deadline = new Date(tournament.registrationDeadline);
      if (new Date() > deadline) return false;
    }
    
    // Check tournament status
    return tournament.status === 'UPCOMING';
  }

  getJoinButtonText(tournament: any): string {
    if (this.joiningTournaments.has(tournament.id)) return 'Uniéndose...';
    if (!this.currentUser) return 'Inicia sesión';
    
    const alreadyJoined = tournament.participants?.some((p: any) => 
      p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
    if (alreadyJoined) return 'Ya participas';
    
    if (tournament.maxParticipants && 
        tournament.participants?.length >= tournament.maxParticipants) {
      return 'Torneo lleno';
    }
    
    if (tournament.registrationDeadline) {
      const deadline = new Date(tournament.registrationDeadline);
      if (new Date() > deadline) return 'Registro cerrado';
    }
    
    if (tournament.status !== 'UPCOMING') {
      return 'No disponible';
    }
    
    return 'Unirse';
  }

  isUserParticipating(tournament: any): boolean {
    if (!this.currentUser || !tournament.participants) return false;
    return tournament.participants.some((p: any) => 
      p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
  }

  viewTournament(id: string) {
    this.viewTournamentDetails.emit(id);
  }

  joinTournament(id: string) {
    if (this.joiningTournaments.has(id)) return;
    
    this.joiningTournaments.add(id);
    this.apiService.joinTournament(id).subscribe({
      next: (response) => {
        console.log('Successfully joined tournament:', response);
        this.joiningTournaments.delete(id);
        // Refresh tournaments list to get updated participant data
        this.loadTournaments();
      },
      error: (error: any) => {
        console.error('Error joining tournament:', error);
        this.joiningTournaments.delete(id);
        alert('Error al unirse al torneo: ' + (error.error?.message || error.message));
      }
    });
  }
}