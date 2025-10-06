import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tournament-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="detail-container" *ngIf="tournament">
      <header class="detail-header">
        <div class="header-content">
          <button (click)="goBack()" class="btn btn-outline">← Volver</button>
          <div class="header-actions" *ngIf="isOwner">
            <button (click)="editTournament()" class="btn btn-secondary">
              ✏️ Editar
            </button>
            <button (click)="deleteTournament()" class="btn btn-danger">
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </header>
       
       <!-- Notificaciones -->
       <div class="notifications" *ngIf="successMessage || error">
         <div class="notification success" *ngIf="successMessage">
           <span class="notification-icon">✅</span>
           <span class="notification-text">{{ successMessage }}</span>
           <button class="notification-close" (click)="successMessage = ''">×</button>
         </div>
         <div class="notification error" *ngIf="error">
           <span class="notification-icon">❌</span>
           <span class="notification-text">{{ error }}</span>
           <button class="notification-close" (click)="error = ''">×</button>
         </div>
       </div>
       
       <main class="detail-main">
        <div class="tournament-hero">
          <div class="hero-content">
            <h1>{{ tournament.name }}</h1>
            <div class="tournament-meta">
              <span class="meta-item">
                <strong>🎮 Juego:</strong> {{ tournament.game }}
              </span>
              <span class="meta-item">
                <strong>📅 Fecha:</strong> {{ formatDate(tournament.startDate) }}
              </span>
              <span class="meta-item">
                <strong>👥 Participantes:</strong> {{ tournament.currentParticipants || 0 }}/{{ tournament.maxParticipants }}
              </span>
              <span class="meta-item">
                <strong>🏆 Premio:</strong> {{ tournament.prizePool || 'Por determinar' }}
              </span>
            </div>
            
            <div class="tournament-status">
              <span class="status-badge" [class]="'status-' + tournament.status?.toLowerCase()">
                {{ getStatusText(tournament.status) }}
              </span>
            </div>
          </div>
          
          <div class="hero-actions">
            <!-- Botones para participantes -->
            <div *ngIf="!isOwner" class="participant-actions">
              <button 
                (click)="joinTournament()" 
                class="btn btn-primary btn-large"
                [disabled]="!canJoin()"
              >
                {{ getJoinButtonText() }}
              </button>
            </div>
            
            <!-- Botones para organizadores -->
            <div *ngIf="isOwner" class="organizer-actions">
              <button 
                (click)="startTournament()" 
                class="btn btn-success btn-large"
                [disabled]="!canStartTournament()"
                *ngIf="tournament.status === 'UPCOMING'"
              >
                🚀 Iniciar Torneo
              </button>
              
              <button 
                (click)="createEvent()" 
                class="btn btn-info btn-large"
                *ngIf="tournament.status === 'UPCOMING' || tournament.status === 'ACTIVE'"
              >
                📅 Crear Evento
              </button>
            </div>
            
            <!-- Botones para todos -->
            <div class="common-actions">
              <button 
                (click)="viewBracket()" 
                class="btn btn-secondary btn-large"
                [disabled]="!hasBracket()"
              >
                🏆 Ver Bracket
              </button>
              
              <button 
                (click)="viewEvents()" 
                class="btn btn-outline btn-large"
              >
                📋 Ver Eventos
              </button>
            </div>
          </div>
        </div>
        
        <div class="detail-content">
          <div class="content-grid">
            <div class="main-content">
              <section class="info-section">
                <h2>📋 Descripción</h2>
                <p>{{ tournament.description || 'Sin descripción disponible.' }}</p>
              </section>
              
              <section class="info-section" *ngIf="tournament.rules">
                <h2>📜 Reglas</h2>
                <div class="rules-content">
                  {{ tournament.rules }}
                </div>
              </section>
              
              <section class="info-section" *ngIf="tournament.format">
                <h2>🎯 Formato</h2>
                <p><strong>{{ tournament.format }}</strong></p>
                <p *ngIf="tournament.bracketType">Tipo de bracket: {{ tournament.bracketType }}</p>
              </section>
              
              <section class="info-section" *ngIf="participants.length > 0">
                <h2>👥 Participantes ({{ participants.length }})</h2>
                <div class="participants-grid">
                   <div class="participant-card" *ngFor="let participant of participants">
                     <div class="participant-info">
                       <strong>{{ participant.user?.username || participant.username || participant.name || 'Usuario desconocido' }}</strong>
                       <span class="participant-date">
                         Registrado: {{ formatDate(participant.registeredAt || participant.joinedAt) }}
                       </span>
                       <span class="participant-status" [class]="'status-' + (participant.status || 'registered').toLowerCase()">
                         {{ getParticipantStatusText(participant.status) }}
                       </span>
                     </div>
                   </div>
                 </div>
              </section>
            </div>
            
            <div class="sidebar">
              <div class="info-card">
                <h3>ℹ️ Información del Torneo</h3>
                <div class="info-list">
                  <div class="info-item">
                    <span class="label">Organizador:</span>
                    <span class="value">{{ tournament.organizer?.username || 'Desconocido' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Fecha de inicio:</span>
                    <span class="value">{{ formatDateTime(tournament.startDate) }}</span>
                  </div>
                  <div class="info-item" *ngIf="tournament.endDate">
                    <span class="label">Fecha de fin:</span>
                    <span class="value">{{ formatDateTime(tournament.endDate) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Registro:</span>
                    <span class="value">{{ formatDateTime(tournament.registrationDeadline) }}</span>
                  </div>
                  <div class="info-item" *ngIf="tournament.entryFee">
                    <span class="label">Costo de entrada:</span>
                    <span class="value">\${{ tournament.entryFee }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Creado:</span>
                    <span class="value">{{ formatDate(tournament.createdAt) }}</span>
                  </div>
                </div>
              </div>
              
              <div class="info-card" *ngIf="tournament.requirements">
                <h3>📋 Requisitos</h3>
                <p>{{ tournament.requirements }}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
    
    <div class="loading-container" *ngIf="!tournament && !error">
      <div class="loading-spinner"></div>
      <p>Cargando torneo...</p>
    </div>
    
    <div class="error-container" *ngIf="error">
      <h2>❌ Error</h2>
      <p>{{ error }}</p>
      <button (click)="goBack()" class="btn btn-primary">Volver</button>
    </div>
  `,
  styles: [`
    .detail-container {
       min-height: 100vh;
       background: #f8f9fa;
     }
     
     .notifications {
       position: fixed;
       top: 20px;
       right: 20px;
       z-index: 1000;
       display: flex;
       flex-direction: column;
       gap: 10px;
     }
     
     .notification {
       display: flex;
       align-items: center;
       gap: 10px;
       padding: 15px 20px;
       border-radius: 8px;
       box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
       min-width: 300px;
       animation: slideIn 0.3s ease-out;
     }
     
     .notification.success {
       background: #d4edda;
       border: 1px solid #c3e6cb;
       color: #155724;
     }
     
     .notification.error {
       background: #f8d7da;
       border: 1px solid #f5c6cb;
       color: #721c24;
     }
     
     .notification-icon {
       font-size: 18px;
       flex-shrink: 0;
     }
     
     .notification-text {
       flex: 1;
       font-weight: 500;
     }
     
     .notification-close {
       background: none;
       border: none;
       font-size: 20px;
       cursor: pointer;
       padding: 0;
       width: 24px;
       height: 24px;
       display: flex;
       align-items: center;
       justify-content: center;
       border-radius: 50%;
       transition: background-color 0.2s;
     }
     
     .notification.success .notification-close:hover {
       background: rgba(21, 87, 36, 0.1);
     }
     
     .notification.error .notification-close:hover {
       background: rgba(114, 28, 36, 0.1);
     }
     
     @keyframes slideIn {
       from {
         transform: translateX(100%);
         opacity: 0;
       }
       to {
         transform: translateX(0);
         opacity: 1;
       }
     }
    
    .detail-header {
      background: white;
      border-bottom: 1px solid #e9ecef;
      padding: 20px 0;
    }
    
    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
    
    .detail-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
    
    .tournament-hero {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px;
      padding: 40px;
      margin: 30px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .hero-content h1 {
      font-size: 36px;
      margin: 0 0 20px 0;
      font-weight: 700;
    }
    
    .tournament-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .meta-item {
      background: rgba(255, 255, 255, 0.2);
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
    }
    
    .tournament-status {
      margin-top: 15px;
    }
    
    .status-badge {
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 14px;
    }
    
    .status-upcoming {
      background: #28a745;
      color: white;
    }
    
    .status-active {
      background: #ffc107;
      color: #333;
    }
    
    .status-completed {
      background: #6c757d;
      color: white;
    }
    
    .status-cancelled {
      background: #dc3545;
      color: white;
    }
    
    .hero-actions {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      gap: 15px;
      align-items: stretch;
      min-width: 250px;
    }
    
    .participant-actions,
    .organizer-actions,
    .common-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    
    .organizer-actions {
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      padding-bottom: 15px;
      margin-bottom: 5px;
    }
    
    .btn-large {
      padding: 12px 24px;
      font-size: 1rem;
      font-weight: 600;
      border-radius: 8px;
      min-width: 160px;
      flex: 1;
    }
    
    .btn-success {
      background: linear-gradient(135deg, #28a745, #20c997);
      color: white;
      border: none;
    }
    
    .btn-success:hover:not(:disabled) {
      background: linear-gradient(135deg, #218838, #1ea085);
      transform: translateY(-2px);
    }
    
    .btn-info {
      background: linear-gradient(135deg, #17a2b8, #6f42c1);
      color: white;
      border: none;
    }
    
    .btn-info:hover:not(:disabled) {
      background: linear-gradient(135deg, #138496, #5a2d91);
      transform: translateY(-2px);
    }
    
    .detail-content {
      margin-bottom: 40px;
    }
    
    .content-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 30px;
    }
    
    .info-section {
      background: white;
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
    
    .info-section h2 {
      color: #333;
      margin: 0 0 20px 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    .rules-content {
      white-space: pre-wrap;
      line-height: 1.6;
      color: #555;
    }
    
    .participants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 15px;
    }
    
    .participant-card {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 15px;
      border-left: 4px solid #667eea;
    }
    
    .participant-info strong {
      display: block;
      color: #333;
      margin-bottom: 5px;
    }
    
    .participant-date {
       font-size: 12px;
       color: #666;
       margin-bottom: 5px;
     }
     
     .participant-status {
       font-size: 11px;
       padding: 2px 8px;
       border-radius: 12px;
       font-weight: 600;
       text-transform: uppercase;
     }
     
     .participant-status.status-registered {
       background: #d4edda;
       color: #155724;
     }
     
     .participant-status.status-confirmed {
       background: #cce5ff;
       color: #004085;
     }
     
     .participant-status.status-checked_in {
       background: #fff3cd;
       color: #856404;
     }
     
     .participant-status.status-disqualified {
       background: #f8d7da;
       color: #721c24;
     }
     
     .participant-status.status-eliminated {
       background: #e2e3e5;
       color: #383d41;
     }
    
    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    .info-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
    
    .info-card h3 {
      color: #333;
      margin: 0 0 20px 0;
      font-size: 18px;
      font-weight: 600;
    }
    
    .info-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    
    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 10px;
      border-bottom: 1px solid #f0f0f0;
    }
    
    .info-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    
    .label {
      font-weight: 600;
      color: #555;
      flex-shrink: 0;
      margin-right: 10px;
    }
    
    .value {
      color: #333;
      text-align: right;
      word-break: break-word;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
      display: inline-block;
      text-align: center;
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(102, 126, 234, 0.3);
    }
    
    .btn-secondary {
      background: #f8f9fa;
      color: #333;
      border: 2px solid #e9ecef;
    }
    
    .btn-secondary:hover {
      background: #e9ecef;
    }
    
    .btn-danger {
      background: #dc3545;
      color: white;
    }
    
    .btn-danger:hover {
      background: #c82333;
    }
    
    .btn-outline {
      background: transparent;
      color: #6c757d;
      border: 2px solid #6c757d;
    }
    
    .btn-outline:hover:not(:disabled) {
      background: #6c757d;
      color: white;
      transform: translateY(-2px);
    }
    
    .loading-container, .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      text-align: center;
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 20px;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    @media (max-width: 768px) {
      .tournament-hero {
        flex-direction: column;
        text-align: center;
        gap: 20px;
      }
      
      .hero-content h1 {
        font-size: 28px;
      }
      
      .tournament-meta {
        justify-content: center;
      }
      
      .content-grid {
        grid-template-columns: 1fr;
      }
      
      .header-content {
        flex-direction: column;
        gap: 15px;
      }
      
      .participants-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TournamentDetailComponent implements OnInit {
  tournament: any = null;
  participants: any[] = [];
  error: string = '';
  isOwner = false;
  currentUser: any = null;
  successMessage: string = '';
  isJoining: boolean = false;
  hasBracketAvailable: boolean = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    const tournamentId = this.route.snapshot.paramMap.get('id');
    
    if (tournamentId) {
      this.loadTournament(tournamentId);
    } else {
      this.error = 'ID de torneo no válido';
    }
  }

  loadTournament(id: string) {
    this.apiService.getTournament(id).subscribe({
      next: (response) => {        console.log('Tournament response:', response);
        // El backend puede devolver { success, message, data } o el objeto directo
        const tournamentData = response?.data ?? response;
        if (tournamentData && tournamentData.id) {
          this.tournament = tournamentData;
          this.isOwner = this.currentUser && tournamentData.organizer?.id === this.currentUser.id;
          this.participants = tournamentData.participants || [];
          
          // Verificar si el torneo tiene bracket disponible
          this.checkBracketAvailability(id);
        } else {
          this.error = 'Error al cargar el torneo';
        }
      },
      error: (error) => {
        console.error('Error loading tournament:', error);
        this.error = 'Error al cargar el torneo';
      }
    });
  }

  checkBracketAvailability(tournamentId: string) {
    this.apiService.getTournamentBracket(tournamentId).subscribe({
      next: (response) => {
        this.hasBracketAvailable = response.hasBracket || false;
      },
      error: (error) => {
        console.error('Error checking bracket availability:', error);
        this.hasBracketAvailable = false;
      }
    });
  }

  joinTournament() {
    if (!this.tournament?.id) return;
    
    this.isJoining = true;
    this.error = '';
    this.successMessage = '';
    
    this.apiService.joinTournament(this.tournament.id).subscribe({
      next: (response) => {
        console.log('Joined tournament successfully:', response);
        this.successMessage = response.message || 'Te has unido al torneo exitosamente';
        this.loadTournament(this.tournament.id);
        this.isJoining = false;
        
        // Limpiar mensaje después de 5 segundos
        setTimeout(() => {
          this.successMessage = '';
        }, 5000);
      },
      error: (error) => {
        console.error('Error joining tournament:', error);
        this.error = error.error?.message || 'Error al unirse al torneo';
        this.isJoining = false;
        
        // Limpiar mensaje de error después de 5 segundos
        setTimeout(() => {
          this.error = '';
        }, 5000);
      }
    });
  }

  editTournament() {
    this.router.navigate(['/tournaments/edit', this.tournament.id]);
  }

  deleteTournament() {
    if (!confirm('¿Estás seguro de que quieres eliminar este torneo?')) {
      return;
    }
    
    this.apiService.deleteTournament(this.tournament.id).subscribe({
      next: () => {
        console.log('Tournament deleted successfully');
        this.router.navigate(['/tournaments']);
      },
      error: (error) => {
        console.error('Error deleting tournament:', error);
      }
    });
  }

  canJoin(): boolean {
     if (!this.tournament || !this.currentUser) return false;
     
     // Check if already joined
     const alreadyJoined = this.participants.some(p => p.userId === this.currentUser.id || p.user?.id === this.currentUser.id);
     if (alreadyJoined) return false;
    
    // Check if tournament is full
    if (this.tournament.maxParticipants && 
        this.participants.length >= this.tournament.maxParticipants) {
      return false;
    }
    
    // Check if registration is still open
    if (this.tournament.registrationDeadline) {
      const deadline = new Date(this.tournament.registrationDeadline);
      if (new Date() > deadline) return false;
    }
    
    // Check tournament status
    return this.tournament.status === 'UPCOMING';
  }

  getJoinButtonText(): string {
    if (this.isJoining) return 'Uniéndose...';
    if (!this.currentUser) return 'Inicia sesión para participar';
    
    const alreadyJoined = this.participants.some(p => p.userId === this.currentUser.id || p.user?.id === this.currentUser.id);
    if (alreadyJoined) return 'Ya estás participando';
    
    if (this.tournament?.maxParticipants && 
        this.participants.length >= this.tournament.maxParticipants) {
      return 'Torneo lleno';
    }
    
    if (this.tournament?.registrationDeadline) {
      const deadline = new Date(this.tournament.registrationDeadline);
      if (new Date() > deadline) return 'Registro cerrado';
    }
    
    if (this.tournament?.status !== 'UPCOMING') {
      return 'No disponible';
    }
    
    return 'Unirse al torneo';
  }

  getStatusText(status: string): string {
     const statusMap: { [key: string]: string } = {
       'UPCOMING': 'Próximamente',
       'ACTIVE': 'En curso',
       'COMPLETED': 'Finalizado',
       'CANCELLED': 'Cancelado'
     };
     return statusMap[status] || status;
   }

   getParticipantStatusText(status: string): string {
     const statusMap: { [key: string]: string } = {
       'REGISTERED': 'Registrado',
       'CONFIRMED': 'Confirmado',
       'CHECKED_IN': 'Check-in',
       'DISQUALIFIED': 'Descalificado',
       'ELIMINATED': 'Eliminado'
     };
     return statusMap[status] || 'Registrado';
   }

  formatDate(date: string): string {
    if (!date) return 'No especificada';
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatDateTime(date: string): string {
    if (!date) return 'No especificada';
    return new Date(date).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  goBack() {
    this.router.navigate(['/tournaments']);
  }

  // Nuevas funcionalidades

  canStartTournament(): boolean {
    if (!this.tournament || !this.isOwner) return false;
    return this.tournament.status === 'UPCOMING' && this.participants.length >= 2;
  }

  hasBracket(): boolean {
    return this.hasBracketAvailable;
  }

  startTournament() {
    if (!this.tournament || !this.canStartTournament()) return;

    if (confirm('¿Estás seguro de que quieres iniciar el torneo? Esta acción no se puede deshacer.')) {
      this.apiService.startTournament(this.tournament.id).subscribe({
        next: (response) => {
          this.successMessage = 'Torneo iniciado exitosamente';
          this.loadTournament(this.tournament!.id);
        },
        error: (error) => {
          console.error('Error starting tournament:', error);
          this.error = 'Error al iniciar el torneo';
        }
      });
    }
  }

  createEvent() {
    if (!this.tournament) return;
    this.router.navigate(['/events/create'], { 
      queryParams: { tournamentId: this.tournament.id } 
    });
  }

  viewBracket() {
    if (!this.tournament) return;
    this.router.navigate(['/bracket', this.tournament.id]);
  }

  viewEvents() {
    if (!this.tournament) return;
    this.router.navigate(['/events'], { 
      queryParams: { tournamentId: this.tournament.id } 
    });
  }

  // Método para reportar resultados (para organizadores)
  reportResults() {
    if (!this.tournament) return;
    this.router.navigate(['/bracket', this.tournament.id], { 
      queryParams: { mode: 'admin' } 
    });
  }
}