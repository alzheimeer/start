import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="detail-container" *ngIf="event">
      <main class="detail-main">
        <!-- Header del Evento -->
        <div class="event-header">
          <div class="header-background">
            <div class="gradient-overlay"></div>
          </div>
          
          <div class="header-content">
            <div class="event-title-section">
              <div class="event-status-badge" [class]="'status-' + event.status?.toLowerCase()">
                {{ getStatusText(event.status) }}
              </div>
              <h1 class="event-title">{{ event.name }}</h1>
              <div class="event-subtitle">
                <span class="game-info">🎮 {{ event.game }}</span>
                <span class="date-info">📅 {{ formatDate(event.startDate) }}</span>
              </div>
            </div>

            <!-- Botones de Administración -->
            <div class="admin-actions" *ngIf="isOwner">
              <div class="admin-badge">
                <i class="admin-icon">👑</i>
                <span>Administrador</span>
              </div>
              <div class="admin-buttons">
                <button (click)="editEvent()" class="btn-admin btn-edit">
                  <i class="btn-icon">✏️</i>
                  <span class="btn-text">Editar</span>
                </button>
                <button (click)="deleteEvent()" class="btn-admin btn-delete">
                  <i class="btn-icon">🗑️</i>
                  <span class="btn-text">Eliminar</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Información Rápida -->
          <div class="quick-info">
            <div class="info-card">
              <div class="info-icon">👥</div>
              <div class="info-content">
                <span class="info-label">Participantes</span>
                <span class="info-value">{{ event.currentParticipants || 0 }}/{{ event.maxAttendees || 'Sin límite' }}</span>
              </div>
            </div>
            <div class="info-card" *ngIf="event.location">
              <div class="info-icon">📍</div>
              <div class="info-content">
                <span class="info-label">Ubicación</span>
                <span class="info-value">{{ event.location }}</span>
              </div>
            </div>
            <div class="info-card" *ngIf="event.ticketPrice !== undefined">
              <div class="info-icon">💰</div>
              <div class="info-content">
                <span class="info-label">Precio</span>
                <span class="info-value">{{ event.ticketPrice > 0 ? '$' + event.ticketPrice : 'Gratis' }}</span>
              </div>
            </div>
            <div class="info-card">
              <div class="info-icon">⏰</div>
              <div class="info-content">
                <span class="info-label">Inicio</span>
                <span class="info-value">{{ formatDateTime(event.startDate) }}</span>
              </div>
            </div>
          </div>

          <!-- Botones de Acción -->
          <div class="action-buttons">
            <button 
              (click)="joinEvent()" 
              class="btn btn-primary btn-large"
              [disabled]="!canJoin()"
              *ngIf="!isOwner"
            >
              {{ getJoinButtonText() }}
            </button>
            
            <button 
              (click)="viewBracket()" 
              class="btn btn-secondary btn-large"
              [disabled]="!hasBracket()"
              *ngIf="event.status === 'ACTIVE' || event.status === 'COMPLETED'"
            >
              🏆 Ver Bracket
            </button>
          </div>
        </div>
        
        <!-- Contenido Principal -->
        <div class="detail-content">
          <div class="content-sections">
            <!-- Descripción -->
            <section class="content-card">
              <div class="card-header">
                <h2>📋 Descripción</h2>
              </div>
              <div class="card-content">
                <p class="description-text">{{ event.description || 'Sin descripción disponible.' }}</p>
              </div>
            </section>

            <!-- Grid de Información -->
            <div class="info-grid">
              <!-- Información del Evento -->
              <section class="content-card">
                <div class="card-header">
                  <h2>ℹ️ Información del Evento</h2>
                </div>
                <div class="card-content">
                  <div class="info-list">
                    <div class="info-row">
                      <span class="info-label">👤 Organizador</span>
                      <span class="info-value">{{ event.organizer?.username || 'Desconocido' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">🎯 Tipo</span>
                      <span class="info-value">{{ getEventTypeText(event.eventType) }}</span>
                    </div>
                    <div class="info-row" *ngIf="event.endDate">
                      <span class="info-label">⏰ Duración</span>
                      <span class="info-value">{{ formatDateTime(event.startDate) }} - {{ formatDateTime(event.endDate) }}</span>
                    </div>
                    <div class="info-row" *ngIf="event.maxAttendees">
                      <span class="info-label">👥 Capacidad</span>
                      <span class="info-value">{{ event.maxAttendees }} participantes</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label">📅 Creado</span>
                      <span class="info-value">{{ formatDate(event.createdAt) }}</span>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Agenda (si existe) -->
              <section class="content-card" *ngIf="event.agenda">
                <div class="card-header">
                  <h2>📅 Agenda</h2>
                </div>
                <div class="card-content">
                  <div class="agenda-content">
                    {{ event.agenda }}
                  </div>
                </div>
              </section>
            </div>

            <!-- Requisitos (si existen) -->
            <section class="content-card" *ngIf="event.requirements">
              <div class="card-header">
                <h2>📋 Requisitos</h2>
              </div>
              <div class="card-content">
                <div class="requirements-content">
                  {{ event.requirements }}
                </div>
              </div>
            </section>
            
            <!-- Participantes -->
            <section class="content-card" *ngIf="attendees.length > 0">
              <div class="card-header">
                <h2>👥 Participantes ({{ attendees.length }})</h2>
                <div class="participants-controls">
                  <div class="search-container">
                    <input 
                      type="text" 
                      [(ngModel)]="participantSearchTerm"
                      (input)="filterParticipants()"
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
              
              <div class="card-content">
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
                        <th *ngIf="isOwner">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let attendee of filteredAttendees; let i = index" class="participant-row">
                        <td>
                          <span class="rank-badge" [class]="getRankClass(i + 1)">
                            {{ i + 1 }}
                          </span>
                        </td>
                        <td class="participant-cell">
                          <div class="participant-info">
                            <div class="participant-avatar">
                              {{ getInitials(attendee.username || attendee.name) }}
                            </div>
                            <div class="participant-details">
                              <span class="participant-name">
                                {{ attendee.username || attendee.name || 'Usuario desconocido' }}
                              </span>
                              <span class="participant-id">#{{ attendee.id || 'N/A' }}</span>
                            </div>
                          </div>
                        </td>
                        <td class="stats-cell">
                          <span class="wins-count">{{ getParticipantWins(attendee) }}</span>
                        </td>
                        <td class="stats-cell">
                          <span class="losses-count">{{ getParticipantLosses(attendee) }}</span>
                        </td>
                        <td class="stats-cell">
                          <div class="win-rate">
                            <span class="win-rate-text">{{ getParticipantWinRate(attendee) }}%</span>
                            <div class="win-rate-bar">
                              <div class="win-rate-fill" [style.width.%]="getParticipantWinRate(attendee)"></div>
                            </div>
                          </div>
                        </td>
                        <td class="last-defeat-cell">
                          <div class="last-defeat" *ngIf="getParticipantLastDefeat(attendee); else noDefeat">
                            <span class="defeat-opponent">vs {{ getParticipantLastDefeat(attendee) }}</span>
                            <span class="defeat-date">{{ formatDate(attendee.lastDefeatDate) }}</span>
                          </div>
                          <ng-template #noDefeat>
                            <span class="no-defeat">Sin derrotas</span>
                          </ng-template>
                        </td>
                        <td class="date-cell">
                          {{ formatDate(attendee.registeredAt || attendee.joinedAt || attendee.confirmedAt) }}
                        </td>
                        <td>
                          <span class="status-badge" [class]="'status-' + (attendee.status || 'confirmed').toLowerCase()">
                            {{ getParticipantStatusText(attendee.status) }}
                          </span>
                        </td>
                        <td class="actions-cell" *ngIf="isOwner">
                          <div class="participant-actions">
                            <button class="btn-action btn-remove" (click)="removeParticipant(attendee)" title="Remover participante">
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Vista de Tarjetas -->
                <div class="participants-cards-container" *ngIf="participantsViewMode === 'cards'">
                  <div class="participant-card-advanced" *ngFor="let attendee of filteredAttendees; let i = index">
                    <div class="card-header-participant">
                      <div class="participant-info">
                        <div class="participant-avatar">
                          {{ getInitials(attendee.username || attendee.name) }}
                        </div>
                        <div class="participant-details">
                          <h4 class="participant-name">
                            {{ attendee.username || attendee.name || 'Usuario desconocido' }}
                          </h4>
                          <span class="participant-position">Posición #{{ i + 1 }}</span>
                        </div>
                      </div>
                      <span class="status-badge status-confirmed">
                        ✓ Confirmado
                      </span>
                    </div>
                    
                    <div class="card-info">
                      <div class="info-item">
                        <span class="info-label">Confirmado</span>
                        <span class="info-value">{{ formatDateTime(attendee.confirmedAt) }}</span>
                      </div>
                      <div class="info-item">
                        <span class="info-label">Hace</span>
                        <span class="info-value">{{ getTimeAgo(attendee.confirmedAt) }}</span>
                      </div>
                    </div>

                    <div class="card-actions" *ngIf="isOwner">
                      <button class="btn-card-action btn-remove" (click)="removeParticipant(attendee)">
                        🗑️ Remover
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Estado vacío -->
                <div class="empty-state" *ngIf="filteredAttendees.length === 0 && attendees.length > 0">
                  <div class="empty-icon">🔍</div>
                  <h3>No se encontraron participantes</h3>
                  <p>Intenta con otros términos de búsqueda</p>
                </div>
              </div>
            </section>

            <!-- Mensaje si no hay participantes -->
            <section class="content-card" *ngIf="attendees.length === 0">
              <div class="card-header">
                <h2>👥 Participantes</h2>
              </div>
              <div class="card-content">
                <div class="empty-state">
                  <div class="empty-icon">👤</div>
                  <p class="empty-text">Aún no hay participantes registrados</p>
                  <p class="empty-subtext">¡Sé el primero en unirte a este evento!</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
    
    <div class="loading-container" *ngIf="!event && !error">
      <div class="loading-spinner"></div>
      <p>Cargando evento...</p>
    </div>
    
    <div class="error-container" *ngIf="error">
      <h2>❌ Error</h2>
      <p>{{ error }}</p>
      <button (click)="goBack()" class="btn btn-primary">Volver</button>
    </div>
  `,
  styles: [`
    /* === CONTENEDOR PRINCIPAL === */
    .detail-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }
    
    .detail-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    /* === HEADER DEL EVENTO === */
    .event-header {
      position: relative;
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
    }

    .header-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 200px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .gradient-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%);
    }

    .header-content {
      position: relative;
      z-index: 2;
      padding: 40px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      color: white;
    }

    .event-title-section {
      flex: 1;
    }

    .event-status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 25px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 15px;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .status-upcoming { background: rgba(33, 150, 243, 0.2); color: #2196f3; }
    .status-active { background: rgba(76, 175, 80, 0.2); color: #4caf50; }
    .status-completed { background: rgba(156, 39, 176, 0.2); color: #9c27b0; }
    .status-cancelled { background: rgba(244, 67, 54, 0.2); color: #f44336; }

    .event-title {
      font-size: 42px;
      font-weight: 800;
      margin: 0 0 15px 0;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
      line-height: 1.2;
    }

    .event-subtitle {
      display: flex;
      gap: 30px;
      font-size: 16px;
      opacity: 0.9;
    }

    .game-info, .date-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* === BOTONES DE ADMINISTRACIÓN === */
    .admin-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 15px;
    }

    .admin-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 215, 0, 0.2);
      color: #ffd700;
      padding: 8px 16px;
      border-radius: 25px;
      font-size: 14px;
      font-weight: 600;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 215, 0, 0.3);
    }

    .admin-icon {
      font-size: 16px;
    }

    .admin-buttons {
      display: flex;
      gap: 10px;
    }

    .btn-admin {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      border: none;
      border-radius: 12px;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .btn-edit {
      background: rgba(33, 150, 243, 0.2);
      color: #2196f3;
    }

    .btn-edit:hover {
      background: rgba(33, 150, 243, 0.3);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(33, 150, 243, 0.3);
    }

    .btn-delete {
      background: rgba(244, 67, 54, 0.2);
      color: #f44336;
    }

    .btn-delete:hover {
      background: rgba(244, 67, 54, 0.3);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(244, 67, 54, 0.3);
    }

    .btn-icon {
      font-size: 16px;
    }

    /* === INFORMACIÓN RÁPIDA === */
    .quick-info {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      padding: 30px 40px;
      background: white;
    }

    .info-card {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 12px;
      border-left: 4px solid #667eea;
    }

    .info-icon {
      font-size: 24px;
      width: 50px;
      height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      border-radius: 12px;
    }

    .info-content {
      flex: 1;
    }

    .info-label {
      display: block;
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .info-value {
      display: block;
      font-size: 16px;
      font-weight: 700;
      color: #333;
    }

    /* === BOTONES DE ACCIÓN === */
    .action-buttons {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: center;
      gap: 20px;
      padding: 30px 40px;
      background: white;
      border-top: 1px solid #f0f0f0;
    }

    .btn-large {
      padding: 15px 30px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 12px;
      border: none;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 150px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: #f8f9fa;
      color: #333;
      border: 2px solid #e9ecef;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #e9ecef;
      transform: translateY(-2px);
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .event-meta {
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
    
    .event-type {
      margin-top: 15px;
    }
    
    .type-badge {
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 14px;
      background: rgba(255, 255, 255, 0.3);
    }
    
    .hero-actions {
      flex-shrink: 0;
    }
    
    .owner-actions, .participant-actions {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    
    .btn-large {
      padding: 15px 30px;
      font-size: 16px;
      font-weight: 600;
    }
    
    .btn-small {
      padding: 8px 16px;
      font-size: 12px;
    }
    
    /* Content Cards */
    .content-card {
      background: white;
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .content-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
    }

    .content-card h3 {
      color: #1a1a1a;
      margin: 0 0 20px 0;
      font-size: 20px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .content-card h3::before {
      content: '';
      width: 4px;
      height: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 2px;
    }

    .content-card p {
      color: #666;
      line-height: 1.7;
      margin: 0;
      font-size: 15px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-label {
      font-size: 12px;
      font-weight: 600;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-value {
      font-size: 15px;
      color: #333;
      font-weight: 500;
    }

    /* Participants Section */
    .participants-section {
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      border: 1px solid rgba(0, 0, 0, 0.05);
    }

    .participants-header {
      display: flex;
      align-items: center;
      justify-content: between;
      margin-bottom: 24px;
    }

    .participants-title {
      color: #1a1a1a;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .participants-count {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      margin-left: auto;
    }

    /* Controles de participantes */
    .participants-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-top: 16px;
    }

    .search-container {
      position: relative;
      flex: 1;
      max-width: 300px;
    }

    .search-input {
      width: 100%;
      padding: 12px 16px 12px 40px;
      border: 2px solid #e9ecef;
      border-radius: 25px;
      font-size: 14px;
      transition: all 0.3s ease;
      background: white;
    }

    .search-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: #6c757d;
      font-size: 16px;
    }

    .view-toggle {
      display: flex;
      background: #f8f9fa;
      border-radius: 25px;
      padding: 4px;
      gap: 4px;
    }

    .toggle-btn {
      padding: 8px 16px;
      border: none;
      background: transparent;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      color: #6c757d;
    }

    .toggle-btn.active {
      background: white;
      color: #667eea;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    /* Tabla de participantes */
    .participants-table-container {
      margin-top: 20px;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      border: 1px solid #e9ecef;
    }

    .participants-table {
      width: 100%;
      background: white;
      border-collapse: collapse;
    }

    .participants-table thead {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .participants-table th {
      padding: 16px 20px;
      text-align: left;
      font-weight: 600;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      cursor: pointer;
      transition: background-color 0.2s ease;
      position: relative;
    }

    .participants-table th.sortable:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .sort-indicator {
      margin-left: 8px;
      opacity: 0.5;
      font-size: 12px;
    }

    .sort-indicator.active {
      opacity: 1;
    }

    .participants-table tbody tr {
      border-bottom: 1px solid #f0f0f0;
      transition: background-color 0.2s ease;
    }

    .participants-table tbody tr:hover {
      background-color: #f8f9fa;
    }

    .participants-table tbody tr:last-child {
      border-bottom: none;
    }

    .participants-table td {
      padding: 16px 20px;
      vertical-align: middle;
    }

    .rank-badge {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
      color: white;
    }

    .rank-default { 
      background: linear-gradient(135deg, #6c757d, #8d9498); 
    }

    .rank-gold {
      background: linear-gradient(135deg, #ffd700, #ffed4e);
      color: #8b6914;
    }

    .rank-silver {
      background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
      color: #5a5a5a;
    }

    .rank-bronze {
      background: linear-gradient(135deg, #cd7f32, #e6a85c);
      color: #5d3a16;
    }

    .stats-cell {
      text-align: center;
      font-weight: 600;
    }

    .wins-count {
      color: #28a745;
      font-size: 16px;
    }

    .losses-count {
      color: #dc3545;
      font-size: 16px;
    }

    .win-rate {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .win-rate-text {
      font-size: 14px;
      font-weight: 600;
      color: #333;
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
      transition: width 0.3s ease;
    }

    .last-defeat-cell {
      min-width: 120px;
    }

    .last-defeat {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .defeat-opponent {
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .defeat-date {
      font-size: 12px;
      color: #6c757d;
    }

    .no-defeat {
      font-size: 14px;
      color: #28a745;
      font-weight: 500;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-align: center;
      white-space: nowrap;
    }

    .status-confirmed {
      background: #d4edda;
      color: #155724;
    }

    .status-pending {
      background: #fff3cd;
      color: #856404;
    }

    .status-cancelled {
      background: #f8d7da;
      color: #721c24;
    }

    .status-eliminated {
      background: #f5c6cb;
      color: #721c24;
    }

    .status-winner {
      background: #ffd700;
      color: #8b6914;
    }

    .participant-cell .participant-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .participant-cell .participant-avatar {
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

    .participant-details {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .participant-name {
      font-size: 16px;
      font-weight: 600;
      color: #333;
      margin: 0;
    }

    .participant-id {
      font-size: 12px;
      color: #6c757d;
    }

    .participant-position {
      font-size: 12px;
      color: #6c757d;
    }

    .date-cell {
      font-size: 14px;
    }

    .confirmation-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .confirmation-date {
      font-weight: 500;
      color: #333;
    }

    .confirmation-time {
      font-size: 12px;
      color: #6c757d;
    }

    .status-confirmed {
      background: linear-gradient(135deg, #28a745, #20c997);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .actions-cell {
      text-align: center;
    }

    .btn-action {
      padding: 8px 12px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.3s ease;
      background: #dc3545;
      color: white;
    }

    .btn-action:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(220, 53, 69, 0.3);
    }

    /* Vista de tarjetas */
    .participants-cards-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .participant-card-advanced {
      background: white;
      border-radius: 12px;
      padding: 20px;
      border: 1px solid #e9ecef;
      transition: all 0.3s ease;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .participant-card-advanced:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
      border-color: rgba(102, 126, 234, 0.3);
    }

    .card-header-participant {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .card-header-participant .participant-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .card-header-participant .participant-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 18px;
    }

    .card-header-participant h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .card-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-label {
      font-size: 12px;
      font-weight: 600;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-value {
      font-size: 14px;
      color: #333;
      font-weight: 500;
    }

    .card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .btn-card-action {
      padding: 8px 16px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.3s ease;
      background: #dc3545;
      color: white;
    }

    .btn-card-action:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(220, 53, 69, 0.3);
    }

    /* Estado vacío */
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #6c757d;
    }

    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    .empty-state h3 {
      margin: 0 0 8px 0;
      font-size: 18px;
      font-weight: 600;
    }

    .empty-state p {
      margin: 0;
      font-size: 14px;
    }

    .participants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .participant-card {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 20px;
      border: 1px solid rgba(0, 0, 0, 0.08);
      transition: all 0.3s ease;
    }

    .participant-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
      border-color: rgba(102, 126, 234, 0.3);
    }
    
    .participant-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .participant-name {
      font-weight: 600;
      color: #333;
      font-size: 15px;
      margin: 0;
    }
    
    .participant-date {
      font-size: 13px;
      color: #888;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .participant-date::before {
      content: '📅';
      font-size: 12px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #888;
    }

    .empty-state-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    .empty-state-text {
      font-size: 16px;
      color: #666;
      margin: 0;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .event-header {
        padding: 40px 20px;
      }

      .event-title-section h1 {
        font-size: 28px;
      }

      .event-subtitle {
        font-size: 14px;
      }

      .admin-section {
        position: static;
        margin-top: 20px;
        justify-content: center;
      }

      .admin-badge {
        display: none;
      }

      .admin-buttons {
        flex-direction: row;
        gap: 12px;
      }

      .btn-admin {
        padding: 10px 16px;
        font-size: 13px;
      }

      .quick-info {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        padding: 0 20px;
      }

      .info-card {
        padding: 16px;
      }

      .action-buttons {
        flex-direction: column;
        padding: 0 20px;
      }

      .content-card {
        margin: 0 20px 20px;
        padding: 24px;
      }

      .participants-section {
        margin: 0 20px;
        padding: 24px;
      }

      .participants-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }

    @media (max-width: 480px) {
      .quick-info {
        grid-template-columns: 1fr;
      }

      .info-card h4 {
        font-size: 12px;
      }

      .info-card .value {
        font-size: 16px;
      }
    }
  `]
})
export class EventDetailComponent implements OnInit {
  @Input() eventId?: string;
  @Output() viewBracketDetails = new EventEmitter<string>();
  
  event: any = null;
  attendees: any[] = [];
  error: string = '';
  isOwner = false;
  currentUser: any = null;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    
    // Use eventId from Input if available, otherwise get from route
    const eventId = this.eventId || this.route.snapshot.paramMap.get('id');
    
    if (eventId) {
      this.loadEvent(eventId);
    } else {
      this.error = 'ID de evento no válido';
    }

    // Inicializar la lista filtrada
    this.filteredAttendees = [...this.attendees];
  }

  loadEvent(id: string) {
    this.apiService.getEvent(id).subscribe({
      next: (response) => {
        console.log('Event response:', response);
        // Manejar tanto respuesta directa como respuesta con estructura { success, data }
        let eventData;
        if (response.success && response.data) {
          eventData = response.data;
        } else if (response.id) {
          // Respuesta directa del evento
          eventData = response;
        } else {
          this.error = response.message || 'Error al cargar el evento';
          return;
        }
        
        this.event = eventData;
        this.isOwner = this.currentUser && eventData.tournament?.organizer?.id === this.currentUser.id;
        this.attendees = eventData.participants || [];
        this.filteredAttendees = [...this.attendees];
        this.error = ''; // Limpiar cualquier error previo
      },
      error: (error: any) => {
        console.error('Error loading event:', error);
        this.error = 'Error al cargar el evento';
      }
    });
  }

  attendEvent() {
    if (!this.event?.id) return;
    
    this.apiService.attendEvent(this.event.id).subscribe({
      next: (response) => {
        console.log('Attending event successfully:', response);
        this.loadEvent(this.event.id);
      },
      error: (error: any) => {
        console.error('Error attending event:', error);
      }
    });
  }

  editEvent() {
    this.router.navigate(['/events/edit', this.event.id]);
  }

  deleteEvent() {
    if (!confirm('¿Estás seguro de que quieres eliminar este evento?')) {
      return;
    }
    
    this.apiService.deleteEvent(this.event.id).subscribe({
      next: () => {
        console.log('Event deleted successfully');
        this.router.navigate(['/events']);
      },
      error: (error: any) => {
        console.error('Error deleting event:', error);
      }
    });
  }

  canAttend(): boolean {
    if (!this.event || !this.currentUser) return false;
    
    // Check if already attending
    const alreadyAttending = this.attendees.some(a => a.id === this.currentUser.id);
    if (alreadyAttending) return false;
    
    // Check if event is full
    if (this.event.maxAttendees && 
        this.attendees.length >= this.event.maxAttendees) {
      return false;
    }
    
    // Check if event has already started
    if (this.event.startDate) {
      const startDate = new Date(this.event.startDate);
      if (new Date() > startDate) return false;
    }
    
    return true;
  }

  getAttendButtonText(): string {
    if (!this.currentUser) return 'Inicia sesión para participar';
    
    const alreadyAttending = this.attendees.some(a => a.id === this.currentUser.id);
    if (alreadyAttending) return 'Ya estas participando';
    
    if (this.event?.maxAttendees && 
        this.attendees.length >= this.event.maxAttendees) {
      return 'Evento lleno';
    }
    
    if (this.event?.startDate) {
      const startDate = new Date(this.event.startDate);
      if (new Date() > startDate) return 'Evento iniciado';
    }
    
    return 'Participar';
  }

  getEventTypeText(type: string): string {
    const typeMap: { [key: string]: string } = {
      'TOURNAMENT': 'Torneo',
      'CONVENTION': 'Convención',
      'MEETUP': 'Encuentro',
      'WORKSHOP': 'Taller',
      'EXHIBITION': 'Exhibición',
      'COMPETITION': 'Competencia'
    };
    return typeMap[type] || type;
  }

  isUpcoming(): boolean {
    if (!this.event?.startDate) return false;
    return new Date(this.event.startDate) > new Date();
  }

  getTimeUntilEvent(): string {
    if (!this.event?.startDate) return '';
    
    const now = new Date();
    const eventDate = new Date(this.event.startDate);
    const diff = eventDate.getTime() - now.getTime();
    
    if (diff <= 0) return 'El evento ya comenzó';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return `${days} día${days > 1 ? 's' : ''} y ${hours} hora${hours > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `${hours} hora${hours > 1 ? 's' : ''} y ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    } else {
      return `${minutes} minuto${minutes > 1 ? 's' : ''}`;
    }
  }

  openMaps() {
    if (this.event?.location) {
      const query = encodeURIComponent(this.event.location);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    }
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
    this.router.navigate(['/events']);
  }

  // Nuevos métodos para los botones agregados
  canStartEvent(): boolean {
    if (!this.event || !this.currentUser) return false;
    
    // Solo el creador puede iniciar el evento
    if (!this.isOwner) return false;
    
    // El evento debe estar en estado UPCOMING
    if (this.event.status !== 'UPCOMING') return false;
    
    // Debe tener al menos 2 participantes
    if (this.attendees.length < 2) return false;
    
    return true;
  }

  startEvent() {
    if (!this.event?.id || !this.canStartEvent()) return;
    
    if (!confirm('¿Estás seguro de que quieres iniciar este evento? Esta acción generará los brackets y no se puede deshacer.')) {
      return;
    }
    
    this.apiService.startEvent(this.event.id).subscribe({
      next: (response) => {
        console.log('Event started successfully:', response);
        // Recargar el evento para ver el nuevo estado
        this.loadEvent(this.event.id);
      },
      error: (error: any) => {
        console.error('Error starting event:', error);
        alert('Error al iniciar el evento: ' + (error.error?.message || error.message || 'Error desconocido'));
      }
    });
  }

  canInitializeBrackets(): boolean {
    if (!this.event || !this.currentUser) return false;
    
    // Solo el creador puede inicializar brackets
    if (!this.isOwner) return false;
    
    // El evento debe estar ACTIVE
    if (this.event.status !== 'ACTIVE') return false;
    
    // Debe tener al menos 2 participantes
    if (this.attendees.length < 2) return false;
    
    return true;
  }

  initializeBrackets() {
    if (!this.event?.id || !this.canInitializeBrackets()) return;
    
    if (!confirm('¿Estás seguro de que quieres inicializar los brackets manualmente? Esta acción generará o regenerará los brackets del evento.')) {
      return;
    }
    
    this.apiService.generateEventBracket(this.event.id).subscribe({
      next: (response) => {
        console.log('Brackets initialized successfully:', response);
        alert('Brackets inicializados correctamente. Ahora puedes ver los brackets del evento.');
        // Recargar el evento para ver el nuevo estado
        this.loadEvent(this.event.id);
      },
      error: (error: any) => {
        console.error('Error initializing brackets:', error);
        alert('Error al inicializar brackets: ' + (error.error?.message || error.message || 'Error desconocido'));
      }
    });
  }

  viewBracket() {
    if (!this.event?.id) return;
    
    // Check if we're in a dashboard context (parent component is listening for viewBracketDetails)
    if (this.viewBracketDetails.observed) {
      // Emit event for internal navigation
      this.viewBracketDetails.emit(this.event.id);
    } else {
      // Navigate to separate page
      this.router.navigate(['/events', this.event.id, 'bracket']);
    }
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'UPCOMING': 'Próximo',
      'ACTIVE': 'En curso',
      'COMPLETED': 'Completado',
      'CANCELLED': 'Cancelado',
      'DRAFT': 'Borrador'
    };
    return statusMap[status] || status;
  }

  joinEvent() {
    if (!this.canJoin()) return;
    
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    this.apiService.attendEvent(this.event.id).subscribe({
      next: (response: any) => {
        console.log('Joined event successfully:', response);
        this.loadEvent(this.event.id); // Reload to update participant count
      },
      error: (error: any) => {
        console.error('Error joining event:', error);
        this.error = 'Error al unirse al evento';
      }
    });
  }

  canJoin(): boolean {
    if (!this.currentUser) return false;
    if (this.isOwner) return false;
    
    // Check if already joined
    const alreadyJoined = this.attendees.some(a => a.id === this.currentUser.id);
    if (alreadyJoined) return false;
    
    // Check if event is full
    if (this.event?.maxEntrants && 
        this.event.currentParticipants >= this.event.maxEntrants) {
      return false;
    }
    
    // Check if event has started
    if (this.event?.startDate) {
      const startDate = new Date(this.event.startDate);
      if (new Date() > startDate) return false;
    }
    
    return this.event?.status === 'UPCOMING';
  }

  getJoinButtonText(): string {
    if (!this.currentUser) return 'Inicia sesión para participar';
    
    const alreadyJoined = this.attendees.some(a => a.id === this.currentUser.id);
    if (alreadyJoined) return 'Ya participas';
    
    if (this.event?.maxEntrants && 
        this.event.currentParticipants >= this.event.maxEntrants) {
      return 'Evento lleno';
    }
    
    if (this.event?.startDate) {
      const startDate = new Date(this.event.startDate);
      if (new Date() > startDate) return 'Evento iniciado';
    }
    
    return 'Participar';
  }

  hasBracket(): boolean {
    return this.event?.hasBracket || this.event?.status === 'ACTIVE' || this.event?.status === 'COMPLETED';
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  // Propiedades para la tabla de participantes
  participantsViewMode: 'table' | 'cards' = 'table';
  participantSearchTerm: string = '';
  filteredAttendees: any[] = [];
  sortField: string = 'position';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Métodos para la funcionalidad de la tabla
  toggleParticipantsView(mode: 'table' | 'cards') {
    this.participantsViewMode = mode;
  }

  filterParticipants() {
    if (!this.participantSearchTerm.trim()) {
      this.filteredAttendees = [...this.attendees];
    } else {
      const searchTerm = this.participantSearchTerm.toLowerCase();
      this.filteredAttendees = this.attendees.filter(attendee => 
        (attendee.username || attendee.name || '').toLowerCase().includes(searchTerm)
      );
    }
    this.sortParticipants(this.sortField);
  }

  sortParticipants(field: string) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.filteredAttendees.sort((a, b) => {
      let valueA: any;
      let valueB: any;

      switch (field) {
        case 'name':
          valueA = (a.username || a.name || '').toLowerCase();
          valueB = (b.username || b.name || '').toLowerCase();
          break;
        case 'confirmedAt':
          valueA = new Date(a.confirmedAt || 0).getTime();
          valueB = new Date(b.confirmedAt || 0).getTime();
          break;
        case 'position':
          valueA = this.attendees.indexOf(a);
          valueB = this.attendees.indexOf(b);
          break;
        default:
          return 0;
      }

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }

  getTimeAgo(date: string): string {
    if (!date) return 'Desconocido';
    
    const now = new Date();
    const past = new Date(date);
    const diffInMs = now.getTime() - past.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return 'Ahora mismo';
    if (diffInMinutes < 60) return `${diffInMinutes} min`;
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInDays < 30) return `${diffInDays}d`;
    
    return this.formatDate(date);
  }

  // Métodos auxiliares para las nuevas columnas
  getRankClass(position: number): string {
    if (position === 1) return 'rank-gold';
    if (position === 2) return 'rank-silver';
    if (position === 3) return 'rank-bronze';
    return 'rank-default';
  }

  getParticipantWins(participant: any): number {
    return participant.wins || 0;
  }

  getParticipantLosses(participant: any): number {
    return participant.losses || 0;
  }

  getParticipantWinRate(participant: any): number {
    const wins = this.getParticipantWins(participant);
    const losses = this.getParticipantLosses(participant);
    const total = wins + losses;
    
    if (total === 0) return 0;
    return Math.round((wins / total) * 100);
  }

  getParticipantLastDefeat(participant: any): string | null {
    return participant.lastDefeatOpponent || null;
  }

  getParticipantStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'confirmed': '✓ Confirmado',
      'pending': '⏳ Pendiente',
      'cancelled': '❌ Cancelado',
      'eliminated': '💀 Eliminado',
      'winner': '🏆 Ganador'
    };
    return statusMap[status] || '✓ Confirmado';
  }

  removeParticipant(attendee: any) {
    if (!this.isOwner) return;
    
    if (!confirm(`¿Estás seguro de que quieres remover a ${attendee.username || attendee.name} del evento?`)) {
      return;
    }

    // Aquí iría la lógica para remover el participante
    // Por ahora solo lo removemos del array local
    const index = this.attendees.indexOf(attendee);
    if (index > -1) {
      this.attendees.splice(index, 1);
      this.filterParticipants(); // Actualizar la lista filtrada
    }
  }
}