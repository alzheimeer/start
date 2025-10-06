import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="event-form-container">
      <header class="page-header">
        <div class="header-content">
          <h1>{{ isEditMode ? 'Editar' : 'Crear' }} Evento</h1>
          <p>{{ isEditMode ? 'Modifica los detalles del evento' : 'Organiza un nuevo evento gaming' }}</p>
        </div>
      </header>
      
      <main class="main-content">
        <div class="form-container">
          <form #eventForm="ngForm" (ngSubmit)="onSubmit()" class="event-form">
            <div class="form-row">
              <div class="form-group">
                <label for="name">Nombre del Evento *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  [(ngModel)]="event.name"
                  required
                  class="form-control"
                  placeholder="Ej: Torneo de Street Fighter 6"
                  (input)="generateSlug()"
                >
              </div>
              
              <div class="form-group">
                <label for="slug">Slug *</label>
                <input
                  type="text"
                  id="slug"
                  name="slug"
                  [(ngModel)]="event.slug"
                  required
                  class="form-control"
                  placeholder="ej: torneo-street-fighter-6"
                >
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="tournamentId">Torneo *</label>
                <select
                  id="tournamentId"
                  name="tournamentId"
                  [(ngModel)]="event.tournamentId"
                  required
                  class="form-control"
                >
                  <option value="">Selecciona un torneo</option>
                  <option *ngFor="let tournament of tournaments" [value]="tournament.id">
                    {{ tournament.name }}
                  </option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="game">Juego *</label>
                <input
                  type="text"
                  id="game"
                  name="game"
                  [(ngModel)]="event.game"
                  required
                  class="form-control"
                  placeholder="Ej: Street Fighter 6"
                >
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="format">Formato *</label>
                <select
                  id="format"
                  name="format"
                  [(ngModel)]="event.format"
                  required
                  class="form-control"
                >
                  <option value="">Selecciona un formato</option>
                  <option value="SINGLE_ELIMINATION">Eliminación Simple</option>
                  <option value="DOUBLE_ELIMINATION">Eliminación Doble</option>
                  <option value="ROUND_ROBIN">Round Robin</option>
                  <option value="SWISS">Swiss</option>
                  <option value="POOLS">Pools</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="type">Tipo *</label>
                <select
                  id="type"
                  name="type"
                  [(ngModel)]="event.type"
                  required
                  class="form-control"
                >
                  <option value="">Selecciona un tipo</option>
                  <option value="SINGLES">Singles</option>
                  <option value="DOUBLES">Doubles</option>
                  <option value="TEAMS">Teams</option>
                  <option value="CREW_BATTLE">Crew Battle</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="startDate">Fecha de Inicio *</label>
                <input
                  type="datetime-local"
                  id="startDate"
                  name="startDate"
                  [(ngModel)]="event.startDate"
                  required
                  class="form-control"
                >
              </div>
              
              <div class="form-group">
                <label for="endDate">Fecha de Fin</label>
                <input
                  type="datetime-local"
                  id="endDate"
                  name="endDate"
                  [(ngModel)]="event.endDate"
                  class="form-control"
                >
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="maxEntrants">Máximo de Participantes</label>
                <input
                  type="number"
                  id="maxEntrants"
                  name="maxEntrants"
                  [(ngModel)]="event.maxEntrants"
                  min="2"
                  max="1024"
                  class="form-control"
                  placeholder="Ej: 64"
                >
              </div>
              
              <div class="form-group">
                <label for="entryFee">Cuota de Entrada</label>
                <input
                  type="number"
                  id="entryFee"
                  name="entryFee"
                  [(ngModel)]="event.entryFee"
                  min="0"
                  step="0.01"
                  class="form-control"
                  placeholder="0.00"
                >
              </div>
            </div>
            
            <div class="form-group">
              <label for="bracketType">Tipo de Bracket</label>
              <select
                id="bracketType"
                name="bracketType"
                [(ngModel)]="event.bracketType"
                class="form-control"
              >
                <option value="SINGLE_ELIMINATION">Eliminación Simple</option>
                <option value="DOUBLE_ELIMINATION">Eliminación Doble</option>
                <option value="ROUND_ROBIN">Round Robin</option>
                <option value="SWISS">Swiss</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="startingPhase">Fase Inicial</label>
              <input
                type="text"
                id="startingPhase"
                name="startingPhase"
                [(ngModel)]="event.startingPhase"
                class="form-control"
                placeholder="Ej: Pools, Bracket, etc."
              >
            </div>
            
            <div class="form-actions">
              <button type="button" (click)="goBack()" class="btn btn-secondary">
                Cancelar
              </button>
              <button 
                type="submit" 
                class="btn btn-primary"
                [disabled]="!eventForm.form.valid || isSubmitting"
              >
                {{ isSubmitting ? 'Guardando...' : (isEditMode ? 'Actualizar' : 'Crear') }} Evento
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .form-container {
      min-height: 100vh;
      background: #f8f9fa;
    }
    
    .form-header {
      background: white;
      border-bottom: 1px solid #e9ecef;
      padding: 20px 0;
    }
    
    .header-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .header-content h1 {
      color: #333;
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    
    .form-main {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .form-card {
      background: white;
      border-radius: 12px;
      padding: 40px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }
    
    .form-group {
      margin-bottom: 25px;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    
    label {
      display: block;
      margin-bottom: 8px;
      color: #333;
      font-weight: 600;
      font-size: 14px;
    }
    
    .form-control {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.3s ease;
      box-sizing: border-box;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .form-control:invalid {
      border-color: #dc3545;
    }
    
    textarea.form-control {
      resize: vertical;
      min-height: 100px;
    }
    
    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      margin-top: 40px;
      padding-top: 30px;
      border-top: 1px solid #e9ecef;
    }
    
    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 120px;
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
    
    .btn-outline {
      background: transparent;
      color: #667eea;
      border: 2px solid #667eea;
    }
    
    .btn-outline:hover {
      background: #667eea;
      color: white;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 15px;
        text-align: center;
      }
      
      .form-card {
        padding: 30px 20px;
      }
      
      .form-row {
        grid-template-columns: 1fr;
      }
      
      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class EventFormComponent implements OnInit {
  event: any = {
    name: '',
    slug: '',
    game: '',
    format: '',
    type: '',
    startDate: '',
    endDate: '',
    tournamentId: '',
    maxEntrants: null,
    entryFee: 0,
    bracketType: 'SINGLE_ELIMINATION',
    startingPhase: ''
  };
  
  tournaments: any[] = [];
  isEditMode = false;
  isSubmitting = false;
  eventId: string | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.eventId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.eventId;
    
    this.loadTournaments();
    
    if (this.isEditMode && this.eventId) {
      this.loadEvent(this.eventId);
    }
  }
  
  loadTournaments() {
    this.apiService.getTournaments().subscribe({
      next: (response: any) => {
        this.tournaments = response.data || [];
      },
      error: (error: any) => {
        console.error('Error loading tournaments:', error);
      }
    });
  }
  
  generateSlug() {
    if (this.event.name) {
      this.event.slug = this.event.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
    }
  }

  loadEvent(eventId: string) {
    this.apiService.getEvent(eventId).subscribe({
      next: (response) => {
        this.event = response.data || response;
        
        // Convertir fechas para el input datetime-local
        if (this.event.startDate) {
          this.event.startDate = new Date(this.event.startDate).toISOString().slice(0, 16);
        }
        if (this.event.endDate) {
          this.event.endDate = new Date(this.event.endDate).toISOString().slice(0, 16);
        }
        
        // Asegurar que los campos requeridos tengan valores por defecto
        if (!this.event.bracketType) {
          this.event.bracketType = 'SINGLE_ELIMINATION';
        }
        if (!this.event.entryFee) {
          this.event.entryFee = 0;
        }
      },
      error: (error: any) => {
        console.error('Error loading event:', error);
        this.router.navigate(['/events']);
      }
    });
  }

  onSubmit() {
    if (this.isSubmitting) return;
    
    this.isSubmitting = true;
    
    // Preparar los datos del evento
    const eventData = { ...this.event };
    
    // Convertir fechas a formato ISO si existen
    if (eventData.startDate) {
      eventData.startDate = new Date(eventData.startDate).toISOString();
    }
    if (eventData.endDate) {
      eventData.endDate = new Date(eventData.endDate).toISOString();
    }
    
    // Limpiar campos vacíos opcionales
    if (!eventData.endDate) delete eventData.endDate;
    if (!eventData.maxEntrants) delete eventData.maxEntrants;
    if (!eventData.entryFee) eventData.entryFee = 0;
    if (!eventData.startingPhase) delete eventData.startingPhase;
    if (!eventData.bracketType) delete eventData.bracketType;
    
    console.log('Sending event data:', eventData);
    
    const request = this.isEditMode 
      ? this.apiService.updateEvent(this.eventId!, eventData)
      : this.apiService.createEvent(eventData);
    
    request.subscribe({
      next: (response) => {
        console.log('Event saved successfully:', response);
        this.router.navigate(['/events']);
      },
      error: (error: any) => {
        console.error('Error saving event:', error);
        this.isSubmitting = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/events']);
  }
}