import { Component, OnInit, Output, EventEmitter } from '@angular/core';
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
                  @for (tournament of tournaments; track tournament.id) {
                    <option [value]="tournament.id">
                      {{ tournament.name }}
                    </option>
                  }
                </select>
              </div>
              
              <div class="form-group">
                <label for="game">Juego *</label>
                <select
                  id="game"
                  name="game"
                  [(ngModel)]="event.game"
                  required
                  class="form-control"
                >
                  <option value="">Selecciona un juego</option>
                  <option value="Street Fighter 6">Street Fighter 6</option>
                  <option value="Tekken 8">Tekken 8</option>
                  <option value="Mortal Kombat 1">Mortal Kombat 1</option>
                  <option value="Guilty Gear Strive">Guilty Gear Strive</option>
                  <option value="King of Fighters XV">King of Fighters XV</option>
                  <option value="Dragon Ball FighterZ">Dragon Ball FighterZ</option>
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
                  <option value="">Selecciona tipo</option>
                  <option value="SINGLES">Individuales</option>
                  <option value="DOUBLES">Dobles</option>
                  <option value="TEAMS">Equipos</option>
                  <option value="CREW_BATTLE">Batalla de Crews</option>
                </select>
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
                  <option value="">Selecciona formato</option>
                  <option value="SINGLE_ELIMINATION">Eliminación Simple</option>
                  <option value="DOUBLE_ELIMINATION">Eliminación Doble</option>
                  <option value="ROUND_ROBIN">Round Robin</option>
                  <option value="SWISS">Sistema Suizo</option>
                  <option value="POOLS">Pools</option>
                </select>
              </div>
              
              <div class="form-group">
                <label for="maxEntrants">Máximo Participantes</label>
                <select
                  id="maxEntrants"
                  name="maxEntrants"
                  [(ngModel)]="event.maxEntrants"
                  class="form-control"
                >
                  <option [ngValue]="null">Sin límite</option>
                  <option [ngValue]="8">8 participantes</option>
                  <option [ngValue]="16">16 participantes</option>
                  <option [ngValue]="32">32 participantes</option>
                  <option [ngValue]="64">64 participantes</option>
                  <option [ngValue]="128">128 participantes</option>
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
                <label for="registrationDeadline">Fecha límite de registro *</label>
                <input
                  type="datetime-local"
                  id="registrationDeadline"
                  name="registrationDeadline"
                  [(ngModel)]="event.registrationDeadline"
                  required
                  class="form-control"
                >
              </div>
            </div>
            
            <div class="form-row">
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
    .event-form-container {
      min-height: 100vh;
      background: #f8f9fa;
    }
    
    .page-header {
      background: white;
      border-bottom: 1px solid #e9ecef;
      padding: 20px 0;
    }
    
    .header-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 0 20px;
    }
    
    .header-content h1 {
      color: #333;
      margin: 0 0 8px 0;
      font-size: 28px;
      font-weight: 600;
    }
    
    .header-content p {
      color: #666;
      margin: 0;
      font-size: 16px;
    }
    
    .main-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .form-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    
    .event-form {
      padding: 40px;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #333;
      font-size: 14px;
    }
    
    .form-control {
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
      padding: 12px 16px;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 14px;
      transition: all 0.2s ease;
      background: white;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 3px rgba(0,123,255,0.1);
    }
    
    .form-control:invalid {
      border-color: #dc3545;
    }
    
    .form-help {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      color: #666;
    }
    
    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e9ecef;
    }
    
    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    
    .btn-primary {
      background: #007bff;
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      background: #0056b3;
      transform: translateY(-1px);
    }
    
    .btn-primary:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn-secondary:hover {
      background: #545b62;
      transform: translateY(-1px);
    }
    
    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
        gap: 0;
      }
      
      .header-content {
        padding: 0 16px;
      }
      
      .main-content {
        padding: 20px 16px;
      }
      
      .event-form {
        padding: 20px;
      }
      
      .form-actions {
        flex-direction: column-reverse;
      }
      
      .btn {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})

export class EventFormComponent implements OnInit {
  @Output() backToList = new EventEmitter<void>();
  @Output() eventCreated = new EventEmitter<void>();
  
  event: any = {
    name: '',
    slug: '',
    game: '',
    format: '',
    type: '',
    startDate: '',
    registrationDeadline: '',
    tournamentId: '',
    maxEntrants: null,
    entryFee: 0,
    bracketType: 'SINGLE_ELIMINATION'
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
        // Manejar tanto endDate (legacy) como registrationDeadline (nuevo)
        if (this.event.endDate) {
          this.event.registrationDeadline = new Date(this.event.endDate).toISOString().slice(0, 16);
        } else if (this.event.registrationDeadline) {
          this.event.registrationDeadline = new Date(this.event.registrationDeadline).toISOString().slice(0, 16);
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
    
    // Preparar los datos del evento - solo campos permitidos para actualización
    const eventData: any = {};
    
    // Campos básicos permitidos en CreateEventDto
    if (this.event.name) eventData.name = this.event.name;
    if (this.event.slug) eventData.slug = this.event.slug;
    if (this.event.game) eventData.game = this.event.game;
    if (this.event.format) eventData.format = this.event.format;
    if (this.event.type) eventData.type = this.event.type;
    if (this.event.bracketType) eventData.bracketType = this.event.bracketType;
    if (this.event.startingPhase) eventData.startingPhase = this.event.startingPhase;
    if (this.event.maxEntrants) eventData.maxEntrants = this.event.maxEntrants;
    if (this.event.entryFee !== undefined) eventData.entryFee = this.event.entryFee;
    
    // Solo incluir tournamentId si no estamos en modo edición
    if (!this.isEditMode && this.event.tournamentId) {
      eventData.tournamentId = this.event.tournamentId;
    }
    
    // Campos de fecha con validación
    if (this.event.startDate) {
      eventData.startDate = new Date(this.event.startDate).toISOString();
    }
    if (this.event.registrationDeadline) {
      eventData.registrationDeadline = new Date(this.event.registrationDeadline).toISOString();
    }
    
    // Campos adicionales permitidos en UpdateEventDto
    if (this.isEditMode && this.event.status) {
      eventData.status = this.event.status;
    }
    
    console.log('Sending event data:', eventData);
    
    const request = this.isEditMode 
      ? this.apiService.updateEvent(this.eventId!, eventData)
      : this.apiService.createEvent(eventData);
    
    request.subscribe({
      next: (response) => {
        console.log('Event saved successfully:', response);
        this.eventCreated.emit();
      },
      error: (error: any) => {
        console.error('Error saving event:', error);
        this.isSubmitting = false;
      }
    });
  }

  goBack() {
    this.backToList.emit();
  }
}