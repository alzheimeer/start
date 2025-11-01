import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="events-container">
      <header class="events-header">
        <div class="header-content">
          <div class="header-text">
            <h1>🎉 Eventos</h1>
            <p>Descubre eventos increíbles en tu área</p>
          </div>
          <button (click)="createEvent()" class="btn btn-primary">
            ➕ Crear Evento
          </button>
        </div>
      </header>
      
      <main class="events-main">
        <div class="events-grid" *ngIf="events.length > 0; else noEvents">
          <div class="event-card" *ngFor="let event of events">
            <div class="event-header">
              <h3>{{ event.name }}</h3>
              <span class="event-status" [class]="'status-' + event.status.toLowerCase()">
                {{ event.status }}
              </span>
            </div>
            
            <div class="event-info">
              <p class="event-description">{{ event.game }} - {{ event.format }}</p>
              <div class="event-meta">
                <div class="meta-item">
                  <span class="meta-label">Torneo:</span>
                  <span class="meta-value">{{ event.tournament?.name }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">Fecha:</span>
                  <span class="meta-value">{{ formatDate(event.startDate) }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">Participantes:</span>
                  <span class="meta-value">{{ event._count?.participants || 0 }}/{{ event.maxEntrants }}</span>
                </div>
                <div class="meta-item" *ngIf="event.entryFee > 0">
                  <span class="meta-label">Cuota:</span>
                  <span class="meta-value">{{ event.entryFee }}</span>
                </div>
              </div>
            </div>
            
            <div class="event-actions">
              <div class="card-actions">
                <button (click)="viewEvent(event.id)" class="btn btn-outline">
                  Ver Detalles
                </button>
                <button (click)="attendEvent(event.id)" class="btn btn-primary">
                  Participar
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <ng-template #noEvents>
          <div class="empty-state">
            <div class="empty-icon">🎮</div>
            <h2>No hay eventos disponibles</h2>
            <p>Organiza el primer evento gaming de la comunidad</p>
            <button (click)="createEvent()" class="btn btn-primary">Crear Primer Evento</button>
          </div>
        </ng-template>
      </main>
    </div>
  `,
  styles: [`
    .events-container {
      min-height: 100vh;
      background: #f8f9fa;
    }
    
    .events-header {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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
    
    .events-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 30px;
    }
    
    .event-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .event-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }
    
    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 15px;
    }
    
    .event-header h3 {
      color: #333;
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      flex: 1;
    }
    
    .event-status {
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
    
    .event-info {
      margin-bottom: 20px;
    }
    
    .event-description {
      color: #666;
      margin: 0 0 15px 0;
      font-size: 14px;
      line-height: 1.5;
    }
    
    .event-meta {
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
    
    .event-actions {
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
      box-shadow: 0 8px 15px rgba(102, 126, 234, 0.3);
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
      
      .events-grid {
        grid-template-columns: 1fr;
      }
      
      .event-actions {
        flex-direction: column;
      }
    }
  `]
})
export class EventsComponent implements OnInit {
  @Output() viewEventDetails = new EventEmitter<string>();
  
  events: any[] = [];
  isLoading = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    console.log('loadEvents called');
    this.isLoading = true;
    this.apiService.getEvents().subscribe({
      next: (response) => {
        console.log('Response received:', response);
        // Handle the backend response structure: { success, message, data }
        this.events = response.data || response;
        console.log('Events assigned:', this.events);
        console.log('Events length:', this.events.length);
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading events:', error);
        this.isLoading = false;
        // Mock data for demonstration
        this.events = [
          {
            id: '1',
            name: 'Gaming Convention 2024',
            description: 'El evento gaming más grande del año con torneos, exhibiciones y más',
            location: 'Centro de Convenciones',
            startDate: new Date(),
            duration: 3,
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

  createEvent() {
    this.router.navigate(['/events/create']);
  }

  viewEvent(id: string) {
    // Check if we're in dashboard context by checking if parent has viewEventDetails output
    if (this.viewEventDetails.observers.length > 0) {
      this.viewEventDetails.emit(id);
    } else {
      this.router.navigate(['/events', id]);
    }
  }

  attendEvent(id: string) {
    this.apiService.attendEvent(id).subscribe({
      next: (response) => {
        console.log('Successfully attending event:', response);
        // Refresh events list
        this.loadEvents();
      },
      error: (error: any) => {
        console.error('Error attending event:', error);
      }
    });
  }
}