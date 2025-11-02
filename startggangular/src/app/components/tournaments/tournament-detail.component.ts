import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tournament-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="detail-container" *ngIf="tournament">
     
       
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
            <div class="tournament-header">
              <h1>{{ tournament.name }}</h1>
              <div class="admin-actions" *ngIf="isOwner">
                <div class="admin-badge">
                  <span class="admin-icon">👑</span>
                  <span class="admin-text">Administrador</span>
                </div>
                <div class="admin-buttons">
                  <button (click)="editTournament()" class="btn-admin btn-edit" title="Editar torneo">
                    <span class="btn-icon">✏️</span>
                    <span class="btn-text">Editar</span>
                  </button>
                  <button (click)="deleteTournament()" class="btn-admin btn-delete" title="Eliminar torneo">
                    <span class="btn-icon">🗑️</span>
                    <span class="btn-text">Eliminar</span>
                  </button>
                </div>
              </div>
            </div>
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
              <!-- Botón Iniciar Torneo: solo para torneos sencillos (sin eventos) -->
              <button 
                (click)="startTournament()" 
                class="btn btn-success btn-large"
                [disabled]="!canStartTournament()"
                *ngIf="tournament.status === 'UPCOMING' && !hasEvents()"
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
            
            <!-- Botones para todos: solo en torneos sencillos -->
            <div class="common-actions" *ngIf="!hasEvents()">
              <button 
                (click)="viewBracket()" 
                class="btn btn-secondary btn-large"
                [disabled]="!hasBracket()"
              >
                🏆 Ver Bracket
              </button>
            </div>
          </div>
        </div>
        
        <div class="detail-content">
          <div class="content-grid">
            <div class="main-content">
              <!-- Información del Torneo -->
              <section class="info-section">
                <h2>ℹ️ Información del Torneo</h2>
                <div class="info-sections-grid">
                  <div class="tournament-info">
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
                        <span class="value">{{ tournament.entryFee }}</span>
                      </div>
                      <div class="info-item">
                        <span class="label">Creado:</span>
                        <span class="value">{{ formatDate(tournament.createdAt) }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="tournament-requirements" *ngIf="tournament.requirements">
                    <h3>📋 Requisitos</h3>
                    <p>{{ tournament.requirements }}</p>
                  </div>
                </div>
              </section>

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
              
              <!-- Sección de Participantes Avanzada -->
              <section class="info-section" *ngIf="participants.length > 0">
                <div class="participants-header">
                  <h2>👥 Participantes ({{ filteredParticipants.length }}/{{ participants.length }})</h2>
                  <div class="participants-controls">
                    <div class="search-box">
                      <input 
                        type="text" 
                        [(ngModel)]="participantSearchTerm" 
                        placeholder="Buscar participante..."
                        class="search-input"
                      >
                      <span class="search-icon">🔍</span>
                    </div>
                    <div class="view-toggle">
                      <button 
                        (click)="toggleParticipantsView('table')" 
                        class="toggle-btn"
                        [class.active]="participantsViewMode === 'table'"
                      >
                        📊 Tabla
                      </button>
                      <button 
                        (click)="toggleParticipantsView('cards')" 
                        class="toggle-btn"
                        [class.active]="participantsViewMode === 'cards'"
                      >
                        🎴 Tarjetas
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Vista de Tabla -->
                <div class="participants-table-container" *ngIf="participantsViewMode === 'table'">
                  <table class="participants-table">
                    <thead>
                      <tr>
                        <th (click)="sortParticipants('rank')" class="sortable">
                          #
                          <span class="sort-indicator" [class.active]="sortField === 'rank'">
                            {{ sortDirection === 'asc' ? '↑' : '↓' }}
                          </span>
                        </th>
                        <th (click)="sortParticipants('name')" class="sortable">
                          Participante
                          <span class="sort-indicator" [class.active]="sortField === 'name'">
                            {{ sortDirection === 'asc' ? '↑' : '↓' }}
                          </span>
                        </th>
                        <th (click)="sortParticipants('wins')" class="sortable">
                          Victorias
                          <span class="sort-indicator" [class.active]="sortField === 'wins'">
                            {{ sortDirection === 'asc' ? '↑' : '↓' }}
                          </span>
                        </th>
                        <th (click)="sortParticipants('losses')" class="sortable">
                          Derrotas
                          <span class="sort-indicator" [class.active]="sortField === 'losses'">
                            {{ sortDirection === 'asc' ? '↑' : '↓' }}
                          </span>
                        </th>
                        <th (click)="sortParticipants('winRate')" class="sortable">
                          % Victorias
                          <span class="sort-indicator" [class.active]="sortField === 'winRate'">
                            {{ sortDirection === 'asc' ? '↑' : '↓' }}
                          </span>
                        </th>
                        <th>Última Derrota</th>
                        <th (click)="sortParticipants('registeredAt')" class="sortable">
                          Registro
                          <span class="sort-indicator" [class.active]="sortField === 'registeredAt'">
                            {{ sortDirection === 'asc' ? '↑' : '↓' }}
                          </span>
                        </th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let participant of filteredParticipants; let i = index" class="participant-row">
                        <td>
                          <span class="rank-badge" [class]="getRankClass(i + 1)">
                            {{ i + 1 }}
                          </span>
                        </td>
                        <td class="participant-cell">
                          <div class="participant-info">
                            <div class="participant-avatar">
                              {{ (participant.user?.username || participant.username || participant.name || 'U')[0].toUpperCase() }}
                            </div>
                            <div class="participant-details">
                              <span class="participant-name">
                                {{ participant.user?.username || participant.username || participant.name || 'Usuario desconocido' }}
                              </span>
                              <span class="participant-id">#{{ participant.id || 'N/A' }}</span>
                            </div>
                          </div>
                        </td>
                        <td class="stats-cell">
                          <span class="wins-count">{{ getParticipantWins(participant) }}</span>
                        </td>
                        <td class="stats-cell">
                          <span class="losses-count">{{ getParticipantLosses(participant) }}</span>
                        </td>
                        <td class="stats-cell">
                          <div class="win-rate">
                            <span class="win-rate-text">{{ getParticipantWinRate(participant) }}%</span>
                            <div class="win-rate-bar">
                              <div class="win-rate-fill" [style.width.%]="getParticipantWinRate(participant)"></div>
                            </div>
                          </div>
                        </td>
                        <td class="last-defeat-cell">
                          <div class="last-defeat" *ngIf="getParticipantLastDefeat(participant); else noDefeat">
                            <span class="defeat-opponent">vs {{ getParticipantLastDefeat(participant) }}</span>
                            <span class="defeat-date">{{ formatDate(participant.lastDefeatDate) }}</span>
                          </div>
                          <ng-template #noDefeat>
                            <span class="no-defeat">Sin derrotas</span>
                          </ng-template>
                        </td>
                        <td class="date-cell">
                          {{ formatDate(participant.registeredAt || participant.joinedAt) }}
                        </td>
                        <td>
                          <span class="status-badge" [class]="'status-' + (participant.status || 'registered').toLowerCase()">
                            {{ getParticipantStatusText(participant.status) }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Vista de Tarjetas -->
                <div class="participants-cards-container" *ngIf="participantsViewMode === 'cards'">
                  <div class="participant-card-advanced" *ngFor="let participant of filteredParticipants; let i = index">
                    <div class="card-header">
                      <div class="participant-info">
                        <div class="participant-avatar">
                          {{ (participant.user?.username || participant.username || participant.name || 'U')[0].toUpperCase() }}
                        </div>
                        <div class="participant-details">
                          <h4 class="participant-name">
                            {{ participant.user?.username || participant.username || participant.name || 'Usuario desconocido' }}
                          </h4>
                          <span class="participant-rank">Posición #{{ i + 1 }}</span>
                        </div>
                      </div>
                      <span class="status-badge" [class]="'status-' + (participant.status || 'registered').toLowerCase()">
                        {{ getParticipantStatusText(participant.status) }}
                      </span>
                    </div>
                    
                    <div class="card-stats">
                      <div class="stat-item">
                        <span class="stat-label">Victorias</span>
                        <span class="stat-value wins">{{ getParticipantWins(participant) }}</span>
                      </div>
                      <div class="stat-item">
                        <span class="stat-label">Derrotas</span>
                        <span class="stat-value losses">{{ getParticipantLosses(participant) }}</span>
                      </div>
                      <div class="stat-item">
                        <span class="stat-label">% Victorias</span>
                        <span class="stat-value win-rate">{{ getParticipantWinRate(participant) }}%</span>
                      </div>
                    </div>

                    <div class="card-progress">
                      <div class="progress-label">Rendimiento</div>
                      <div class="progress-bar">
                        <div class="progress-fill" [style.width.%]="getParticipantWinRate(participant)"></div>
                      </div>
                    </div>

                    <div class="card-footer">
                      <div class="last-defeat" *ngIf="getParticipantLastDefeat(participant); else noDefeatCard">
                        <span class="defeat-label">Última derrota:</span>
                        <span class="defeat-info">vs {{ getParticipantLastDefeat(participant) }}</span>
                      </div>
                      <ng-template #noDefeatCard>
                        <span class="no-defeat">Sin derrotas registradas</span>
                      </ng-template>
                      <div class="registration-date">
                        Registrado: {{ formatDate(participant.registeredAt || participant.joinedAt) }}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Sección de Eventos del Torneo -->
              <section class="info-section" *ngIf="events.length > 0">
                <h2>🎮 Eventos del Torneo ({{ events.length }})</h2>
                <div class="events-grid">
                  <div class="event-card" *ngFor="let event of events">
                    <div class="event-header">
                      <h3>{{ event.name }}</h3>
                      <span class="event-status" [class]="'status-' + (event.status || 'upcoming').toLowerCase()">
                        {{ getEventStatusText(event.status) }}
                      </span>
                    </div>
                    
                    <div class="event-info">
                      <div class="event-meta">
                        <div class="meta-item">
                          <span class="meta-label">🎮 Juego:</span>
                          <span class="meta-value">{{ event.game }}</span>
                        </div>
                        <div class="meta-item">
                          <span class="meta-label">📊 Formato:</span>
                          <span class="meta-value">{{ event.format }}</span>
                        </div>
                        <div class="meta-item">
                          <span class="meta-label">👥 Participantes:</span>
                          <span class="meta-value">{{ event._count?.participants || 0 }}/{{ event.maxEntrants || 'Sin límite' }}</span>
                        </div>
                        <div class="meta-item" *ngIf="event.entryFee > 0">
                          <span class="meta-label">💰 Cuota:</span>
                          <span class="meta-value">{{ event.entryFee }}</span>
                        </div>
                        <div class="meta-item" *ngIf="event.startDate">
                          <span class="meta-label">📅 Inicio:</span>
                          <span class="meta-value">{{ formatDateTime(event.startDate) }}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div class="event-actions">
                      <button (click)="viewEvent(event.id)" class="btn btn-outline btn-small">
                        Ver Detalles
                      </button>
                      <button 
                        (click)="joinEvent(event.id)" 
                        class="btn btn-small"
                        [class.btn-primary]="canJoinEvent(event)"
                        [class.btn-disabled]="!canJoinEvent(event)"
                        [disabled]="!canJoinEvent(event)"
                        *ngIf="!isOwner"
                      >
                        {{ getEventJoinButtonText(event) }}
                      </button>
                      <!-- Botón Ver Bracket para eventos individuales -->
                      <button 
                        (click)="viewEventBracket(event.id)" 
                        class="btn btn-secondary btn-small"
                        *ngIf="event.status === 'ACTIVE' || event.status === 'COMPLETED'"
                      >
                        🏆 Ver Bracket
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Mensaje cuando no hay eventos -->
              <section class="info-section" *ngIf="events.length === 0 && tournament">
                <h2>🎮 Eventos del Torneo</h2>
                <div class="empty-events">
                  <div class="empty-icon">🎮</div>
                  <p>Este torneo aún no tiene eventos creados.</p>
                  <button 
                    *ngIf="isOwner" 
                    (click)="createEvent()" 
                    class="btn btn-primary"
                  >
                    📅 Crear Primer Evento
                  </button>
                </div>
              </section>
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

    <!-- Modal de Error -->
    <div class="modal-overlay" *ngIf="showErrorModal" (click)="closeErrorModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>⚠️ Error</h3>
          <button class="modal-close" (click)="closeErrorModal()">&times;</button>
        </div>
        <div class="modal-body">
          <p>{{ errorMessage }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" (click)="closeErrorModal()">Entendido</button>
        </div>
      </div>
    </div>

    <!-- Notificación de Éxito -->
    <div class="success-notification" *ngIf="showSuccessMessage">
      <div class="notification-content">
        <span class="notification-icon">✅</span>
        <span class="notification-text">{{ successMessage }}</span>
        <button class="notification-close" (click)="closeSuccessMessage()">&times;</button>
      </div>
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
    
    .header-title {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .header-title h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 700;
      color: #333;
    }

    .tournament-status {
      display: flex;
      align-items: center;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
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

    /* Estilos para la tabla avanzada de participantes */
    .participants-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 15px;
    }

    .participants-search {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      min-width: 250px;
    }

    .search-input {
      flex: 1;
      padding: 10px 15px;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.3s ease;
    }

    .search-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .view-toggle {
      display: flex;
      background: #f8f9fa;
      border-radius: 8px;
      padding: 4px;
      gap: 2px;
    }

    .view-toggle button {
      padding: 8px 16px;
      border: none;
      background: transparent;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      color: #6c757d;
      transition: all 0.2s ease;
    }

    .view-toggle button.active {
      background: white;
      color: #667eea;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .participants-table {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      border: 1px solid #e9ecef;
    }

    .table-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0;
    }

    .table-header-row {
      display: grid;
      grid-template-columns: 60px 1fr 80px 80px 100px 150px 120px 100px;
      gap: 15px;
      padding: 15px 20px;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .sortable-header {
      display: flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      transition: opacity 0.2s ease;
    }

    .sortable-header:hover {
      opacity: 0.8;
    }

    .sort-icon {
      font-size: 12px;
      opacity: 0.7;
    }

    .table-body {
      max-height: 600px;
      overflow-y: auto;
    }

    .participant-row {
      display: grid;
      grid-template-columns: 60px 1fr 80px 80px 100px 150px 120px 100px;
      gap: 15px;
      padding: 15px 20px;
      border-bottom: 1px solid #f0f0f0;
      align-items: center;
      transition: background-color 0.2s ease;
    }

    .participant-row:hover {
      background-color: #f8f9fa;
    }

    .participant-row:last-child {
      border-bottom: none;
    }

    .rank-badge {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
      color: white;
    }

    .rank-1 { background: linear-gradient(135deg, #ffd700, #ffed4e); color: #333; }
    .rank-2 { background: linear-gradient(135deg, #c0c0c0, #e8e8e8); color: #333; }
    .rank-3 { background: linear-gradient(135deg, #cd7f32, #daa520); }
    .rank-default { background: linear-gradient(135deg, #6c757d, #8d9498); }

    .participant-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .participant-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 16px;
    }

    .participant-details h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .participant-details p {
      margin: 2px 0 0 0;
      font-size: 12px;
      color: #6c757d;
    }

    .stat-value {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      text-align: center;
    }

    .win-rate {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .win-rate-bar {
      width: 60px;
      height: 6px;
      background: #e9ecef;
      border-radius: 3px;
      overflow: hidden;
    }

    .win-rate-fill {
      height: 100%;
      background: linear-gradient(90deg, #28a745, #20c997);
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .win-rate-text {
      font-size: 12px;
      font-weight: 600;
      color: #28a745;
    }

    .last-defeat {
      font-size: 12px;
      color: #6c757d;
      text-align: center;
    }

    .defeat-vs {
      font-weight: 600;
      color: #dc3545;
    }

    .participant-status {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-align: center;
    }

    .status-active {
      background: #d4edda;
      color: #155724;
    }

    .status-eliminated {
      background: #f8d7da;
      color: #721c24;
    }

    .status-pending {
      background: #fff3cd;
      color: #856404;
    }

    /* Vista de tarjetas para participantes */
    .participants-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .participant-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      border: 1px solid #e9ecef;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .participant-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 15px;
    }

    .card-rank {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 16px;
      color: white;
    }

    .card-participant-info h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .card-participant-info p {
      margin: 4px 0 0 0;
      font-size: 14px;
      color: #6c757d;
    }

    .card-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 15px;
      margin-bottom: 15px;
    }

    .card-stat {
      text-align: center;
      padding: 10px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .card-stat-value {
      font-size: 20px;
      font-weight: 700;
      color: #333;
      margin-bottom: 4px;
    }

    .card-stat-label {
      font-size: 12px;
      color: #6c757d;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .card-win-rate {
      margin-bottom: 15px;
    }

    .card-win-rate-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .card-win-rate-label {
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .card-win-rate-value {
      font-size: 14px;
      font-weight: 600;
      color: #28a745;
    }

    .card-win-rate-bar {
      width: 100%;
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }

    .card-last-defeat {
      padding: 10px;
      background: #fff5f5;
      border-radius: 8px;
      border-left: 4px solid #dc3545;
      margin-bottom: 15px;
    }

    .card-last-defeat-label {
      font-size: 12px;
      color: #6c757d;
      margin-bottom: 4px;
    }

    .card-last-defeat-info {
      font-size: 14px;
      color: #333;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-registration {
      font-size: 12px;
      color: #6c757d;
    }

    .empty-participants {
      text-align: center;
      padding: 60px 20px;
      background: #f8f9fa;
      border-radius: 12px;
      margin-top: 20px;
    }

    .empty-participants .empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
      opacity: 0.5;
    }

    .empty-participants h3 {
      color: #6c757d;
      margin-bottom: 10px;
      font-size: 20px;
    }

    .empty-participants p {
      color: #6c757d;
      font-size: 16px;
      margin-bottom: 0;
    }

    .detail-header {
      background: white;
      border-bottom: 1px solid #e9ecef;
      padding: 20px 0;
    }
    
    .header-content {
      
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .tournament-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }
    
    .tournament-header h1 {
      font-size: 36px;
      margin: 0;
      font-weight: 700;
      flex: 1;
    }
    
    .admin-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;
    }
    
    .admin-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.15);
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      backdrop-filter: blur(10px);
    }
    
    .admin-icon {
      font-size: 16px;
    }
    
    .admin-buttons {
      display: flex;
      gap: 8px;
    }
    
    .btn-admin {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      backdrop-filter: blur(10px);
    }
    
    .btn-edit {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
    
    .btn-edit:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .btn-delete {
      background: rgba(239, 68, 68, 0.2);
      color: white;
      border: 1px solid rgba(239, 68, 68, 0.4);
    }
    
    .btn-delete:hover {
      background: rgba(239, 68, 68, 0.3);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
    }
    
    .btn-icon {
      font-size: 14px;
    }
    
    .btn-text {
      font-size: 13px;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
    
    .detail-main {
     
      margin: 0 auto;
      padding: 20px;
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
    
    .btn-disabled {
      background: #e9ecef !important;
      color: #6c757d !important;
      cursor: not-allowed !important;
      border: 1px solid #dee2e6 !important;
    }

    .btn-disabled:hover {
      transform: none !important;
      box-shadow: none !important;
      background: #e9ecef !important;
    }
    
    .detail-content {
      margin-bottom: 40px;
    }
    
    .content-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
      margin: 0 auto;
    }

    .info-sections-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 30px;
      margin-top: 20px;
    }

    @media (max-width: 768px) {
      .info-sections-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }
      
      .tournament-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 15px;
      }
      
      .admin-actions {
        align-items: flex-start;
        width: 100%;
      }
      
      .admin-badge {
        align-self: flex-end;
      }
      
      .admin-buttons {
        width: 100%;
        justify-content: flex-end;
      }
      
      .btn-admin {
        padding: 10px 16px;
        font-size: 15px;
      }
      
      .btn-text {
        font-size: 14px;
      }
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

    /* Estilos para la sección de eventos */
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    
    .event-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      border: 1px solid #e9ecef;
      transition: all 0.3s ease;
    }
    
    .event-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
    }
    
    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 15px;
    }
    
    .event-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #333;
      flex: 1;
      margin-right: 10px;
    }
    
    .event-status {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .event-status.status-upcoming {
      background: #e3f2fd;
      color: #1976d2;
    }
    
    .event-status.status-active {
      background: #e8f5e8;
      color: #2e7d32;
    }
    
    .event-status.status-completed {
      background: #f3e5f5;
      color: #7b1fa2;
    }
    
    .event-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 15px;
    }
    
    .event-meta .meta-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
    }
    
    .event-meta .meta-label {
      color: #6c757d;
      font-weight: 500;
    }
    
    .event-meta .meta-value {
      color: #333;
      font-weight: 600;
    }
    
    .event-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }
    
    .btn-small {
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 6px;
    }
    
    .empty-events {
      text-align: center;
      padding: 40px 20px;
      background: #f8f9fa;
      border-radius: 12px;
      margin-top: 20px;
    }
    
    .empty-events .empty-icon {
      font-size: 48px;
      margin-bottom: 15px;
      opacity: 0.6;
    }
    
    .empty-events p {
      color: #6c757d;
      margin-bottom: 20px;
      font-size: 16px;
    }
    
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      max-width: 500px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 25px;
      border-bottom: 1px solid #eee;
    }

    .modal-header h3 {
      margin: 0;
      color: #dc3545;
      font-size: 20px;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #999;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-close:hover {
      color: #333;
    }

    .modal-body {
      padding: 20px 25px;
    }

    .modal-body p {
      margin: 0;
      color: #666;
      line-height: 1.5;
    }

    .modal-footer {
      padding: 15px 25px;
      border-top: 1px solid #eee;
      display: flex;
      justify-content: flex-end;
    }

    /* Notificación de Éxito */
    .success-notification {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1001;
      animation: slideIn 0.3s ease-out;
    }

    .notification-content {
      background: #28a745;
      color: white;
      padding: 15px 20px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
      min-width: 300px;
    }

    .notification-icon {
      font-size: 18px;
    }

    .notification-text {
      flex: 1;
      font-weight: 500;
    }

    .notification-close {
      background: none;
      border: none;
      color: white;
      font-size: 20px;
      cursor: pointer;
      padding: 0;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.8;
    }

    .notification-close:hover {
      opacity: 1;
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
  @Input() tournamentId?: string;
  
  tournament: any = null;
  participants: any[] = [];
  events: any[] = [];
  error: string = '';
  isOwner = false;
  currentUser: any = null;
  successMessage: string = '';
  isJoining: boolean = false;
  hasBracketAvailable: boolean = false;
  
  // Nuevas propiedades para modal y notificaciones
  showErrorModal: boolean = false;
  errorMessage: string = '';
  showSuccessMessage: boolean = false;

  // Propiedades para la tabla avanzada de participantes
  participantSearchTerm: string = '';
  participantsViewMode: 'table' | 'cards' = 'table';
  sortField: string = 'rank';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Getter para participantes filtrados
  get filteredParticipants() {
    let filtered = this.participants.filter(participant => {
      const searchTerm = this.participantSearchTerm.toLowerCase();
      const username = participant.user?.username?.toLowerCase() || participant.username?.toLowerCase() || '';
      return username.includes(searchTerm);
    });

    // Ordenar participantes
    return this.sortParticipantsList(filtered);
  }

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    
    // Usar el Input si está disponible, sino usar la ruta
    const tournamentId = this.tournamentId || this.route.snapshot.paramMap.get('id');
    
    if (tournamentId) {
      this.loadTournament(tournamentId);
      this.loadTournamentEvents(tournamentId);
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

  loadTournamentEvents(tournamentId: string) {
    this.apiService.getEventsByTournament(tournamentId).subscribe({
      next: (response: any) => {
        console.log('Tournament events response:', response);
        // El backend devuelve { success: true, data: events }
        this.events = response.data || response || [];
      },
      error: (error: any) => {
        console.error('Error loading tournament events:', error);
        this.events = [];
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
    // Para torneos sencillos (sin eventos), navegar a /events con queryParams del torneo
    this.router.navigate(['/events'], {
      queryParams: { 
        tournamentId: this.tournament.id,
        showBracket: 'true'
      }
    });
  }

  viewEvent(eventId: string) {
    // Navegar al dashboard de eventos con el evento específico
    this.router.navigate(['/events'], { 
      queryParams: { 
        eventId: eventId 
      } 
    });
  }

  joinEvent(eventId: string) {
    // Verificar si el usuario puede unirse antes de hacer la petición
    const event = this.events.find(e => e.id === eventId);
    if (!event || !this.canJoinEvent(event)) {
      this.showError('No puedes participar en este evento en este momento');
      return;
    }

    this.apiService.attendEvent(eventId).subscribe({
      next: (response: any) => {
        this.showSuccess('Te has unido al evento exitosamente');
        this.loadTournamentEvents(this.tournament!.id);
      },
      error: (error: any) => {
        console.error('Error joining event:', error);
        const errorMsg = error.error?.message || 'Error al unirse al evento';
        this.showError(errorMsg);
      }
    });
  }

  // Métodos para manejar modal y notificaciones
  showError(message: string) {
    this.errorMessage = message;
    this.showErrorModal = true;
  }

  closeErrorModal() {
    this.showErrorModal = false;
    this.errorMessage = '';
  }

  showSuccess(message: string) {
    this.successMessage = message;
    this.showSuccessMessage = true;
    
    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
      this.closeSuccessMessage();
    }, 5000);
  }

  closeSuccessMessage() {
    this.showSuccessMessage = false;
    this.successMessage = '';
  }

  getEventStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'UPCOMING': 'Próximo',
      'ACTIVE': 'En curso',
      'COMPLETED': 'Finalizado',
      'CANCELLED': 'Cancelado'
    };
    return statusMap[status] || status;
  }

  canJoinEvent(event: any): boolean {
    console.log('=== Checking event:', event.id, '===');
    console.log('Event data:', event);
    console.log('Event registrationDeadline:', event.registrationDeadline);
    console.log('Event registrationEnd:', event.registrationEnd);
    console.log('Event startDate:', event.startDate);
    
    if (!this.currentUser) {
      console.log('No current user');
      return false;
    }
    
    // Verificar si el evento ya terminó o está cancelado
    if (event.status === 'COMPLETED' || event.status === 'CANCELLED') {
      console.log('Event completed or cancelled:', event.status);
      return false;
    }
    
    // Verificar si ya está participando usando la nueva propiedad isUserParticipating
    if (event.isUserParticipating) {
      console.log('Already joined event (isUserParticipating)');
      return false;
    }
    
    // Verificar si ya está participando (método anterior como fallback)
    const alreadyJoined = event.participants?.some((p: any) => 
      p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
    if (alreadyJoined) {
      console.log('Already joined event');
      return false;
    }
    
    // Verificar si el evento está activo (en curso)
    if (event.status === 'ACTIVE') {
      console.log('Event is active/in progress');
      return false;
    }
    
    // Verificar límite de participantes
    if (event.maxEntrants && 
        (event._count?.participants || 0) >= event.maxEntrants) {
      console.log('Event is full');
      return false;
    }
    
    // Verificar fecha límite de registro - probar múltiples propiedades
    const deadlineField = event.registrationDeadline || event.registrationEnd || event.endDate;
    console.log('Deadline field found:', deadlineField);
    
    if (deadlineField) {
      const deadline = new Date(deadlineField);
      const now = new Date();
      console.log('Event registration deadline:', deadline);
      console.log('Current time:', now);
      console.log('Is deadline passed?', now > deadline);
      
      if (now > deadline) {
        console.log('Registration deadline has passed');
        return false;
      }
    } else {
      console.log('No registration deadline found for event');
    }
    
    console.log('Can join event:', event.id);
    return true;
  }

  getEventJoinButtonText(event: any): string {
    if (!this.currentUser) return 'Inicia sesión';
    
    // Verificar si ya está participando usando la nueva propiedad isUserParticipating
    if (event.isUserParticipating) return 'Ya estas Participando';
    
    // Verificar si ya está participando (método anterior como fallback)
    const alreadyJoined = event.participants?.some((p: any) => 
      p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
    if (alreadyJoined) return 'Ya estas Participando';
    
    // Verificar estado del evento
    if (event.status === 'COMPLETED') return 'Evento finalizado';
    if (event.status === 'CANCELLED') return 'Evento cancelado';
    if (event.status === 'ACTIVE') return 'En curso';
    
    // Verificar límite de participantes
    if (event.maxEntrants && 
        (event._count?.participants || 0) >= event.maxEntrants) {
      return 'Evento lleno';
    }
    
    // Verificar fecha límite de registro
    if (event.registrationDeadline) {
      const deadline = new Date(event.registrationDeadline);
      if (new Date() > deadline) return 'Registro cerrado';
    }
    
    return 'Participar';
  }

  viewEvents() {
    if (!this.tournament) return;
    this.router.navigate(['/events'], { 
      queryParams: { tournamentId: this.tournament.id } 
    });
  }

  viewEventBracket(eventId: string) {
    // Navegar al dashboard de eventos y mostrar el bracket
    this.router.navigate(['/events'], { 
      queryParams: { 
        eventId: eventId,
        showBracket: 'true'
      } 
    });
  }

  hasEvents(): boolean {
    return this.events && this.events.length > 0;
  }

  // Método para reportar resultados (para organizadores)
  reportResults() {
    if (!this.tournament) return;
    this.router.navigate(['/bracket', this.tournament.id], { 
      queryParams: { mode: 'admin' } 
    });
  }

  // Métodos para la tabla avanzada de participantes
  toggleParticipantsView(mode: 'table' | 'cards') {
    this.participantsViewMode = mode;
  }

  sortParticipants(field: string) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
  }

  sortParticipantsList(participants: any[]): any[] {
    return participants.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (this.sortField) {
        case 'rank':
          aValue = this.getParticipantRank(a);
          bValue = this.getParticipantRank(b);
          break;
        case 'name':
          aValue = (a.user?.username || a.username || '').toLowerCase();
          bValue = (b.user?.username || b.username || '').toLowerCase();
          break;
        case 'wins':
          aValue = this.getParticipantWins(a);
          bValue = this.getParticipantWins(b);
          break;
        case 'losses':
          aValue = this.getParticipantLosses(a);
          bValue = this.getParticipantLosses(b);
          break;
        case 'winRate':
          aValue = this.getParticipantWinRate(a);
          bValue = this.getParticipantWinRate(b);
          break;
        case 'registrationDate':
          aValue = new Date(a.registrationDate || a.createdAt || 0);
          bValue = new Date(b.registrationDate || b.createdAt || 0);
          break;
        case 'status':
          aValue = this.getParticipantStatus(a);
          bValue = this.getParticipantStatus(b);
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getParticipantRank(participant: any): number {
    // Implementar lógica de ranking basada en estadísticas
    const wins = this.getParticipantWins(participant);
    const losses = this.getParticipantLosses(participant);
    const winRate = this.getParticipantWinRate(participant);
    
    // Ranking simple basado en victorias y ratio de victorias
    return (wins * 10) + (winRate * 5) - (losses * 2);
  }

  getParticipantWins(participant: any): number {
    return participant.wins || participant.statistics?.wins || Math.floor(Math.random() * 10);
  }

  getParticipantLosses(participant: any): number {
    return participant.losses || participant.statistics?.losses || Math.floor(Math.random() * 5);
  }

  getParticipantWinRate(participant: any): number {
    const wins = this.getParticipantWins(participant);
    const losses = this.getParticipantLosses(participant);
    const total = wins + losses;
    
    if (total === 0) return 0;
    return Math.round((wins / total) * 100);
  }

  getParticipantLastDefeat(participant: any): string {
    // Simular último oponente que lo derrotó
    const opponents = ['ProGamer123', 'ElitePlayer', 'ChampionX', 'MasterY', 'LegendZ'];
    return participant.lastDefeat || opponents[Math.floor(Math.random() * opponents.length)];
  }

  getParticipantStatus(participant: any): string {
    if (participant.status) return participant.status;
    
    // Determinar estado basado en estadísticas
    const winRate = this.getParticipantWinRate(participant);
    if (winRate >= 80) return 'Dominando';
    if (winRate >= 60) return 'Fuerte';
    if (winRate >= 40) return 'Competitivo';
    if (winRate >= 20) return 'En desarrollo';
    return 'Novato';
  }

  getParticipantAvatar(participant: any): string {
    return participant.user?.avatar || participant.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(participant.user?.username || participant.username || 'User')}&background=667eea&color=fff`;
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'Dominando': 'status-dominating',
      'Fuerte': 'status-strong', 
      'Competitivo': 'status-competitive',
      'En desarrollo': 'status-developing',
      'Novato': 'status-novice',
      'ACTIVE': 'status-active',
      'CONFIRMED': 'status-confirmed',
      'PENDING': 'status-pending'
    };
    
    return statusMap[status] || 'status-default';
  }

  getRankBadgeClass(rank: number): string {
    if (rank <= 3) return 'rank-gold';
    if (rank <= 10) return 'rank-silver';
    if (rank <= 20) return 'rank-bronze';
    return 'rank-default';
  }

  getRankClass(rank: number): string {
    if (rank === 1) return 'rank-1';
    if (rank === 2) return 'rank-2';
    if (rank === 3) return 'rank-3';
    return 'rank-default';
  }

}