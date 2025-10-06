import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { BracketService, CreateBracketDto } from '../../services/bracket';
import { WebsocketService } from '../../services/websocket';

@Component({
  selector: 'app-bracket-test',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bracket-test-container">
      <div class="header">
        <h1>🏆 Sistema de Brackets - Prueba</h1>
        <p>Crea y gestiona torneos con brackets automáticos</p>
      </div>

      <div class="connection-status" [class.connected]="isConnected" [class.disconnected]="!isConnected">
        <i class="fas" [class.fa-wifi]="isConnected" [class.fa-exclamation-triangle]="!isConnected"></i>
        <span>{{ isConnected ? 'Conectado al servidor' : 'Desconectado del servidor' }}</span>
        <button *ngIf="!isConnected" (click)="reconnect()" class="reconnect-btn">
          <i class="fas fa-sync-alt"></i> Reconectar
        </button>
      </div>

      <div class="create-tournament-section">
        <h2>Crear Nuevo Torneo</h2>
        <form (ngSubmit)="createTournament()" #tournamentForm="ngForm">
          <div class="form-group">
            <label for="tournamentName">Nombre del Torneo:</label>
            <input 
              type="text" 
              id="tournamentName" 
              [(ngModel)]="newTournament.name" 
              name="tournamentName"
              placeholder="Ej: Copa de Verano 2024"
              required>
          </div>

          <div class="form-group">
            <label for="tournamentType">Tipo de Torneo:</label>
            <select 
              id="tournamentType" 
              [(ngModel)]="newTournament.type" 
              name="tournamentType"
              required>
              <option value="single_elimination">Eliminación Simple</option>
              <option value="double_elimination">Eliminación Doble</option>
              <option value="round_robin">Round Robin</option>
            </select>
          </div>

          <div class="form-group">
            <label for="seeding">Estrategia de Seeding:</label>
            <select 
              id="seeding" 
              [(ngModel)]="newTournament.seeding" 
              name="seeding">
              <option value="natural">Natural (1,2,3,4...)</option>
              <option value="random">Aleatorio</option>
              <option value="balanced">Balanceado</option>
            </select>
          </div>

          <div class="form-group">
            <label>Participantes (uno por línea):</label>
            <textarea 
              [(ngModel)]="participantsText" 
              name="participants"
              placeholder="Jugador 1&#10;Jugador 2&#10;Jugador 3&#10;Jugador 4&#10;..."
              rows="6"
              required></textarea>
            <small>Mínimo 4 participantes, máximo 64</small>
          </div>

          <button 
            type="submit" 
            [disabled]="!tournamentForm.valid || isCreating"
            class="create-btn">
            <i class="fas" [class.fa-plus]="!isCreating" [class.fa-spinner]="isCreating" [class.fa-spin]="isCreating"></i>
            {{ isCreating ? 'Creando...' : 'Crear Torneo' }}
          </button>
        </form>
      </div>

      <div class="tournaments-list" *ngIf="recentTournaments.length > 0">
        <h2>Torneos Recientes</h2>
        <div class="tournament-cards">
          <div 
            *ngFor="let tournament of recentTournaments" 
            class="tournament-card"
            (click)="viewBracket(tournament.id)">
            <div class="tournament-header">
              <h3>{{ tournament.name }}</h3>
              <span class="tournament-type">{{ getTournamentTypeLabel(tournament.type) }}</span>
            </div>
            <div class="tournament-info">
              <div class="info-item">
                <i class="fas fa-users"></i>
                <span>{{ tournament.participants?.length || 0 }} participantes</span>
              </div>
              <div class="info-item">
                <i class="fas fa-calendar"></i>
                <span>{{ formatDate(tournament.created_at) }}</span>
              </div>
              <div class="info-item">
                <i class="fas fa-trophy"></i>
                <span class="status" [class]="tournament.status">{{ getStatusLabel(tournament.status) }}</span>
              </div>
            </div>
            <button class="view-bracket-btn">
              <i class="fas fa-eye"></i>
              Ver Bracket
            </button>
          </div>
        </div>
      </div>

      <div class="websocket-events" *ngIf="recentEvents.length > 0">
        <h2>Eventos en Tiempo Real</h2>
        <div class="events-list">
          <div 
            *ngFor="let event of recentEvents" 
            class="event-item"
            [class]="event.type">
            <div class="event-icon">
              <i class="fas" [class]="getEventIcon(event.type)"></i>
            </div>
            <div class="event-content">
              <div class="event-message">{{ event.message }}</div>
              <div class="event-time">{{ formatTime(event.timestamp) }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h2>Acciones Rápidas</h2>
        <div class="actions-grid">
          <button (click)="createSampleTournament('single_elimination')" class="action-btn">
            <i class="fas fa-bolt"></i>
            <span>Torneo Rápido (8 jugadores)</span>
          </button>
          <button (click)="createSampleTournament('double_elimination')" class="action-btn">
            <i class="fas fa-shield-alt"></i>
            <span>Doble Eliminación</span>
          </button>
          <button (click)="createSampleTournament('round_robin')" class="action-btn">
            <i class="fas fa-sync"></i>
            <span>Round Robin</span>
          </button>
          <button (click)="clearEvents()" class="action-btn secondary">
            <i class="fas fa-trash"></i>
            <span>Limpiar Eventos</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bracket-test-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .header {
      text-align: center;
      margin-bottom: 30px;
      
      h1 {
        color: #2c3e50;
        margin-bottom: 10px;
        font-size: 2.5rem;
      }
      
      p {
        color: #7f8c8d;
        font-size: 1.1rem;
      }
    }

    .connection-status {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 30px;
      font-weight: 500;
      
      &.connected {
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
      }
      
      &.disconnected {
        background: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
      }
      
      .reconnect-btn {
        background: #dc3545;
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
        
        &:hover {
          background: #c82333;
        }
      }
    }

    .create-tournament-section {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
      
      h2 {
        color: #2c3e50;
        margin-bottom: 20px;
        font-size: 1.5rem;
      }
      
      .form-group {
        margin-bottom: 20px;
        
        label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #34495e;
        }
        
        input, select, textarea {
          width: 100%;
          padding: 12px;
          border: 2px solid #e9ecef;
          border-radius: 6px;
          font-size: 1rem;
          transition: border-color 0.3s ease;
          
          &:focus {
            outline: none;
            border-color: #667eea;
          }
        }
        
        textarea {
          resize: vertical;
          font-family: inherit;
        }
        
        small {
          color: #6c757d;
          font-size: 0.9rem;
        }
      }
      
      .create-btn {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 6px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease;
        display: flex;
        align-items: center;
        gap: 8px;
        
        &:hover:not(:disabled) {
          transform: translateY(-2px);
        }
        
        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
      }
    }

    .tournaments-list {
      margin-bottom: 30px;
      
      h2 {
        color: #2c3e50;
        margin-bottom: 20px;
        font-size: 1.5rem;
      }
      
      .tournament-cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 20px;
      }
      
      .tournament-card {
        background: white;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        
        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        
        .tournament-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 15px;
          
          h3 {
            margin: 0;
            color: #2c3e50;
            font-size: 1.2rem;
          }
          
          .tournament-type {
            background: #e9ecef;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.8rem;
            color: #495057;
          }
        }
        
        .tournament-info {
          margin-bottom: 15px;
          
          .info-item {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;
            font-size: 0.9rem;
            color: #6c757d;
            
            i {
              width: 16px;
            }
            
            .status {
              font-weight: 600;
              
              &.pending { color: #ffc107; }
              &.running { color: #17a2b8; }
              &.completed { color: #28a745; }
            }
          }
        }
        
        .view-bracket-btn {
          background: #667eea;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 0.9rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          
          &:hover {
            background: #5a6fd8;
          }
        }
      }
    }

    .websocket-events {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
      
      h2 {
        color: #2c3e50;
        margin-bottom: 20px;
        font-size: 1.5rem;
      }
      
      .events-list {
        max-height: 300px;
        overflow-y: auto;
      }
      
      .event-item {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 12px;
        border-radius: 8px;
        margin-bottom: 8px;
        
        &.match-update {
          background: #e3f2fd;
          border-left: 4px solid #2196f3;
        }
        
        &.tournament-created {
          background: #e8f5e8;
          border-left: 4px solid #4caf50;
        }
        
        &.tournament-completed {
          background: #fff3e0;
          border-left: 4px solid #ff9800;
        }
        
        &.error {
          background: #ffebee;
          border-left: 4px solid #f44336;
        }
        
        .event-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.1);
          
          i {
            font-size: 0.9rem;
          }
        }
        
        .event-content {
          flex: 1;
          
          .event-message {
            font-weight: 500;
            margin-bottom: 4px;
          }
          
          .event-time {
            font-size: 0.8rem;
            color: #6c757d;
          }
        }
      }
    }

    .quick-actions {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      
      h2 {
        color: #2c3e50;
        margin-bottom: 20px;
        font-size: 1.5rem;
      }
      
      .actions-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
      }
      
      .action-btn {
        background: #667eea;
        color: white;
        border: none;
        padding: 15px 20px;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 0.3s ease;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        
        &:hover {
          background: #5a6fd8;
        }
        
        &.secondary {
          background: #6c757d;
          
          &:hover {
            background: #5a6268;
          }
        }
        
        i {
          font-size: 1.5rem;
        }
        
        span {
          font-size: 0.9rem;
          font-weight: 500;
        }
      }
    }

    @media (max-width: 768px) {
      .bracket-test-container {
        padding: 10px;
      }
      
      .tournament-cards {
        grid-template-columns: 1fr;
      }
      
      .actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class BracketTestComponent implements OnInit, OnDestroy {
  isConnected = false;
  isCreating = false;
  
  newTournament: Partial<CreateBracketDto> = {
    name: '',
    tournamentId: 1,
    type: 'single_elimination',
    participants: [],
    seeding: 'natural'
  };
  
  participantsText = '';
  recentTournaments: any[] = [];
  recentEvents: any[] = [];
  
  private subscriptions: Subscription[] = [];

  constructor(
    private bracketService: BracketService,
    private websocketService: WebsocketService,
    private router: Router
  ) {}

  ngOnInit() {
    // Suscribirse al estado de conexión WebSocket
    this.subscriptions.push(
      this.websocketService.connectionStatus$.subscribe(
        status => this.isConnected = status
      )
    );

    // Suscribirse a eventos WebSocket
    this.subscriptions.push(
      this.websocketService.tournamentCreated$.subscribe(event => {
        if (event) {
          this.addEvent('tournament-created', `Torneo "${event.tournament?.name}" creado exitosamente`, event.timestamp);
          this.loadRecentTournaments();
        }
      })
    );

    this.subscriptions.push(
      this.websocketService.matchUpdate$.subscribe(event => {
        if (event) {
          this.addEvent('match-update', `Match actualizado en torneo ${event.tournamentId}`, event.timestamp);
        }
      })
    );

    this.subscriptions.push(
      this.websocketService.tournamentCompleted$.subscribe(event => {
        if (event) {
          this.addEvent('tournament-completed', `Torneo ${event.tournamentId} completado. Ganador: ${event.winner?.name}`, event.timestamp);
        }
      })
    );

    this.subscriptions.push(
      this.websocketService.error$.subscribe(event => {
        if (event) {
          this.addEvent('error', `Error: ${event.message}`, event.timestamp);
        }
      })
    );

    this.loadRecentTournaments();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  createTournament() {
    if (!this.newTournament.name || !this.participantsText.trim()) {
      return;
    }

    const participants = this.participantsText
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    if (participants.length < 4) {
      alert('Se requieren al menos 4 participantes');
      return;
    }

    if (participants.length > 64) {
      alert('Máximo 64 participantes permitidos');
      return;
    }

    this.isCreating = true;
    
    const bracketData: CreateBracketDto = {
      name: this.newTournament.name!,
      tournamentId: Date.now(), // ID temporal
      type: this.newTournament.type!,
      participants: participants,
      seeding: this.newTournament.seeding
    };

    this.bracketService.createBracket(bracketData).subscribe({
      next: (response) => {
        console.log('Torneo creado:', response);
        this.resetForm();
        this.isCreating = false;
        
        // Navegar al bracket si se creó exitosamente
        if (response.tournament?.id) {
          setTimeout(() => {
            this.viewBracket(response.tournament.id);
          }, 1000);
        }
      },
      error: (error) => {
        console.error('Error creando torneo:', error);
        alert(`Error creando torneo: ${error.message}`);
        this.isCreating = false;
      }
    });
  }

  createSampleTournament(type: 'single_elimination' | 'double_elimination' | 'round_robin') {
    const sampleParticipants = [
      'Jugador Alpha', 'Jugador Beta', 'Jugador Gamma', 'Jugador Delta',
      'Jugador Epsilon', 'Jugador Zeta', 'Jugador Eta', 'Jugador Theta'
    ];

    this.newTournament = {
      name: `Torneo ${this.getTournamentTypeLabel(type)} - ${new Date().toLocaleDateString()}`,
      tournamentId: Date.now(),
      type: type,
      participants: sampleParticipants,
      seeding: 'random'
    };

    this.participantsText = sampleParticipants.join('\n');
    
    // Auto-crear el torneo
    setTimeout(() => {
      this.createTournament();
    }, 100);
  }

  viewBracket(tournamentId: number) {
    this.router.navigate(['/bracket', tournamentId]);
  }

  reconnect() {
    this.websocketService.reconnect();
  }

  clearEvents() {
    this.recentEvents = [];
    this.websocketService.clearEvents();
  }

  private resetForm() {
    this.newTournament = {
      name: '',
      tournamentId: 1,
      type: 'single_elimination',
      participants: [],
      seeding: 'natural'
    };
    this.participantsText = '';
  }

  private loadRecentTournaments() {
    // En una implementación real, esto cargaría desde el servidor
    // Por ahora, usamos datos de ejemplo
    this.recentTournaments = [];
  }

  private addEvent(type: string, message: string, timestamp: string) {
    this.recentEvents.unshift({
      type,
      message,
      timestamp
    });

    // Mantener solo los últimos 20 eventos
    if (this.recentEvents.length > 20) {
      this.recentEvents = this.recentEvents.slice(0, 20);
    }
  }

  getTournamentTypeLabel(type: string): string {
    switch (type) {
      case 'single_elimination': return 'Eliminación Simple';
      case 'double_elimination': return 'Eliminación Doble';
      case 'round_robin': return 'Round Robin';
      default: return type;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'running': return 'En Progreso';
      case 'completed': return 'Completado';
      default: return status;
    }
  }

  getEventIcon(type: string): string {
    switch (type) {
      case 'match-update': return 'fa-sync-alt';
      case 'tournament-created': return 'fa-plus-circle';
      case 'tournament-completed': return 'fa-trophy';
      case 'error': return 'fa-exclamation-triangle';
      default: return 'fa-info-circle';
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString();
  }
}