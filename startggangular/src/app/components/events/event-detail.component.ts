import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="detail-container" *ngIf="event">
      <header class="detail-header">
        <div class="header-content">
          <button (click)="goBack()" class="btn btn-outline">← Volver</button>
          <div class="header-actions" *ngIf="isOwner">
            <button (click)="editEvent()" class="btn btn-secondary">
              ✏️ Editar
            </button>
            <button (click)="deleteEvent()" class="btn btn-danger">
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </header>
      
      <main class="detail-main">
        <div class="event-hero">
          <div class="hero-content">
            <h1>{{ event.name }}</h1>
            <div class="event-meta">
              <span class="meta-item">
                <strong>📍 Ubicación:</strong> {{ event.location }}
              </span>
              <span class="meta-item">
                <strong>📅 Fecha:</strong> {{ formatDate(event.startDate) }}
              </span>
              <span class="meta-item" *ngIf="event.endDate">
                <strong>🕐 Hasta:</strong> {{ formatDate(event.endDate) }}
              </span>
              <span class="meta-item">
                <strong>👥 Participantes:</strong> {{ event.currentAttendees || 0 }}{{ event.maxAttendees ? '/' + event.maxAttendees : '' }}
              </span>
              <span class="meta-item" *ngIf="event.ticketPrice !== undefined">
                <strong>💰 Precio:</strong> {{ event.ticketPrice > 0 ? '$' + event.ticketPrice : 'Gratis' }}
              </span>
            </div>
            
            <div class="event-type">
              <span class="type-badge" [class]="'type-' + event.eventType?.toLowerCase()">
                {{ getEventTypeText(event.eventType) }}
              </span>
            </div>
          </div>
          
          <div class="hero-actions">
            <!-- Botones para el creador del evento -->
            <div *ngIf="isOwner" class="owner-actions">
              <button 
                (click)="startEvent()" 
                class="btn btn-success btn-large"
                [disabled]="!canStartEvent()"
                *ngIf="event.status === 'UPCOMING'"
              >
                🚀 INICIAR EVENTO
              </button>
              
              <button 
                (click)="initializeBrackets()" 
                class="btn btn-warning btn-large"
                [disabled]="!canInitializeBrackets()"
                *ngIf="event.status === 'ACTIVE'"
              >
                🏆 INICIALIZAR BRACKETS
              </button>
              
              <button 
                (click)="viewBracket()" 
                class="btn btn-secondary btn-large"
                *ngIf="event.status === 'ACTIVE' || event.status === 'COMPLETED'"
              >
                🏆 Ver Brackets
              </button>
            </div>
            
            <!-- Botones para participantes -->
            <div *ngIf="!isOwner" class="participant-actions">
              <button 
                (click)="attendEvent()" 
                class="btn btn-primary btn-large"
                [disabled]="!canAttend()"
              >
                {{ getAttendButtonText() }}
              </button>
              
              <button 
                (click)="viewBracket()" 
                class="btn btn-secondary btn-large"
                *ngIf="event.status === 'ACTIVE' || event.status === 'COMPLETED'"
              >
                🏆 Ver Brackets
              </button>
            </div>
          </div>
        </div>
        
        <div class="detail-content">
          <div class="content-grid">
            <div class="main-content">
              <section class="info-section">
                <h2>📋 Descripción</h2>
                <p>{{ event.description || 'Sin descripción disponible.' }}</p>
              </section>
              
              <section class="info-section" *ngIf="event.agenda">
                <h2>📅 Agenda</h2>
                <div class="agenda-content">
                  {{ event.agenda }}
                </div>
              </section>
              
              <section class="info-section" *ngIf="event.requirements">
                <h2>📋 Requisitos</h2>
                <div class="requirements-content">
                  {{ event.requirements }}
                </div>
              </section>
              
              <section class="info-section" *ngIf="attendees.length > 0">
                <h2>👥 Participantes ({{ attendees.length }})</h2>
                <div class="attendees-grid">
                  <div class="attendee-card" *ngFor="let attendee of attendees">
                    <div class="attendee-info">
                      <strong>{{ attendee.username || attendee.name }}</strong>
                      <span class="attendee-date">
                        Confirmado: {{ formatDate(attendee.confirmedAt) }}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
            
            <div class="sidebar">
              <div class="info-card">
                <h3>ℹ️ Información del Evento</h3>
                <div class="info-list">
                  <div class="info-item">
                    <span class="label">Organizador:</span>
                    <span class="value">{{ event.organizer?.username || 'Desconocido' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Tipo:</span>
                    <span class="value">{{ getEventTypeText(event.eventType) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Fecha de inicio:</span>
                    <span class="value">{{ formatDateTime(event.startDate) }}</span>
                  </div>
                  <div class="info-item" *ngIf="event.endDate">
                    <span class="label">Fecha de fin:</span>
                    <span class="value">{{ formatDateTime(event.endDate) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Ubicación:</span>
                    <span class="value">{{ event.location }}</span>
                  </div>
                  <div class="info-item" *ngIf="event.maxAttendees">
                    <span class="label">Capacidad máxima:</span>
                    <span class="value">{{ event.maxAttendees }} participantes</span>
                  </div>
                  <div class="info-item" *ngIf="event.ticketPrice !== undefined">
                    <span class="label">Precio del ticket:</span>
                    <span class="value">{{ event.ticketPrice > 0 ? '$' + event.ticketPrice : 'Gratis' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">Creado:</span>
                    <span class="value">{{ formatDate(event.createdAt) }}</span>
                  </div>
                </div>
              </div>
              
              <div class="info-card" *ngIf="event.location">
                <h3>📍 Ubicación</h3>
                <p><strong>{{ event.location }}</strong></p>
                <button class="btn btn-outline btn-small" (click)="openMaps()">
                  🗺️ Ver en mapas
                </button>
              </div>
              
              <div class="info-card" *ngIf="isUpcoming()">
                <h3>⏰ Tiempo restante</h3>
                <div class="countdown">
                  <p>{{ getTimeUntilEvent() }}</p>
                </div>
              </div>
            </div>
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
    .detail-container {
      min-height: 100vh;
      background: #f8f9fa;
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
    
    .event-hero {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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
    
    .agenda-content, .requirements-content {
      white-space: pre-wrap;
      line-height: 1.6;
      color: #555;
    }
    
    .attendees-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 15px;
    }
    
    .attendee-card {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 15px;
      border-left: 4px solid #f093fb;
    }
    
    .attendee-info strong {
      display: block;
      color: #333;
      margin-bottom: 5px;
    }
    
    .attendee-date {
      font-size: 12px;
      color: #666;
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
    
    .countdown {
      text-align: center;
      font-size: 18px;
      font-weight: 600;
      color: #f093fb;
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
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(240, 147, 251, 0.3);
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
      color: #f093fb;
      border: 2px solid #f093fb;
    }
    
    .btn-outline:hover {
      background: #f093fb;
      color: white;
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
      border-top: 4px solid #f093fb;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 20px;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    @media (max-width: 768px) {
      .event-hero {
        flex-direction: column;
        text-align: center;
        gap: 20px;
      }
      
      .hero-content h1 {
        font-size: 28px;
      }
      
      .event-meta {
        justify-content: center;
      }
      
      .content-grid {
        grid-template-columns: 1fr;
      }
      
      .header-content {
        flex-direction: column;
        gap: 15px;
      }
      
      .attendees-grid {
        grid-template-columns: 1fr;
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
}