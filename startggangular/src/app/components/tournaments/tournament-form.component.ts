import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-tournament-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="form-container">
      <header class="form-header">
        <div class="header-content">
          <h1>{{ isEditMode ? 'Editar Torneo' : 'Crear Torneo' }}</h1>
          <button (click)="goBack()" class="btn btn-outline">← Volver</button>
        </div>
      </header>
      
      <main class="form-main">
        <div class="form-card">
          <form (ngSubmit)="onSubmit()" #tournamentForm="ngForm">
            <!-- Selector de tipo de torneo -->
            <div class="form-group tournament-type-selector">
              <label>Tipo de Torneo *</label>
              <div class="tournament-type-options">
                <div class="type-option" 
                     [class.selected]="tournament.tournamentType === 'simple'"
                     (click)="selectTournamentType('simple')">
                  <div class="type-icon">🏆</div>
                  <h3>Torneo Sencillo</h3>
                  <p>Un torneo directo sin eventos internos. Ideal para competencias rápidas y directas.</p>
                  <ul>
                    <li>✓ Configuración rápida</li>
                    <li>✓ Un solo bracket</li>
                    <li>✓ Gestión simplificada</li>
                  </ul>
                </div>
                
                <div class="type-option" 
                     [class.selected]="tournament.tournamentType === 'complex'"
                     (click)="selectTournamentType('complex')">
                  <div class="type-icon">🎯</div>
                  <h3>Torneo con Eventos</h3>
                  <p>Un torneo grande que puede contener múltiples eventos. Perfecto para competencias extensas.</p>
                  <ul>
                    <li>✓ Múltiples eventos</li>
                    <li>✓ Diferentes juegos</li>
                    <li>✓ Gestión avanzada</li>
                  </ul>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="name">Nombre del Torneo *</label>
              <input
                type="text"
                id="name"
                name="name"
                [(ngModel)]="tournament.name"
                required
                class="form-control"
                placeholder="Ej: Torneo Street Fighter 6"
                (input)="generateSlug()"
              >
            </div>
            
            <div class="form-group">
              <label for="slug">Slug (URL) *</label>
              <input
                type="text"
                id="slug"
                name="slug"
                [(ngModel)]="tournament.slug"
                required
                class="form-control"
                placeholder="torneo-street-fighter-6"
                pattern="^[a-z0-9-]+$"
              >
              <small class="form-help">Solo letras minúsculas, números y guiones. Se genera automáticamente.</small>
            </div>
            
            <div class="form-group">
              <label for="description">Descripción</label>
              <textarea
                id="description"
                name="description"
                [(ngModel)]="tournament.description"
                class="form-control"
                rows="4"
                placeholder="Describe tu torneo..."
              ></textarea>
            </div>
            
            <!-- Campos específicos para torneo sencillo -->
            @if (tournament.tournamentType === 'simple') {
              <div class="simple-tournament-fields">
                <div class="form-row">
                  <div class="form-group">
                    <label for="game">Juego *</label>
                    <select
                      id="game"
                      name="game"
                      [(ngModel)]="tournament.game"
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
                    <label for="format">Formato *</label>
                    <select
                      id="format"
                      name="format"
                      [(ngModel)]="tournament.format"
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
                </div>
                
                <div class="form-row">
                  <div class="form-group">
                    <label for="type">Tipo *</label>
                    <select
                      id="type"
                      name="type"
                      [(ngModel)]="tournament.type"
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
                  
                  <div class="form-group">
                    <label for="maxParticipants">Máximo Participantes *</label>
                    <select
                      id="maxParticipants"
                      name="maxParticipants"
                      [(ngModel)]="tournament.maxParticipants"
                      required
                      class="form-control"
                    >
                      <option [ngValue]="null">Selecciona</option>
                      <option [ngValue]="8">8 participantes</option>
                      <option [ngValue]="16">16 participantes</option>
                      <option [ngValue]="32">32 participantes</option>
                      <option [ngValue]="64">64 participantes</option>
                      <option [ngValue]="128">128 participantes</option>
                    </select>
                  </div>
                </div>
              </div>
            }
            
            <!-- Campos de fecha para torneo sencillo -->
            @if (tournament.tournamentType === 'simple') {
              <div class="form-row">
                <div class="form-group">
                  <label for="startDate">Fecha de Inicio *</label>
                  <input
                    type="datetime-local"
                    id="startDate"
                    name="startDate"
                    [(ngModel)]="tournament.startDate"
                    required
                    class="form-control"
                  >
                </div>
                
                <div class="form-group">
                  <label for="registrationEnd">Fecha Límite de Registro</label>
                  <input
                    type="datetime-local"
                    id="registrationEnd"
                    name="registrationEnd"
                    [(ngModel)]="tournament.registrationEnd"
                    class="form-control"
                  >
                </div>
              </div>
            }
            
            <!-- Campos de fecha para torneo con eventos -->
            @if (tournament.tournamentType === 'complex') {
              <div class="form-row">
                <div class="form-group">
                  <label for="startDate">Fecha de Inicio *</label>
                  <input
                    type="datetime-local"
                    id="startDate"
                    name="startDate"
                    [(ngModel)]="tournament.startDate"
                    required
                    class="form-control"
                  >
                </div>
                
                <div class="form-group">
                  <label for="endDate">Fecha de Finalización *</label>
                  <input
                    type="datetime-local"
                    id="endDate"
                    name="endDate"
                    [(ngModel)]="tournament.endDate"
                    required
                    class="form-control"
                  >
                </div>
              </div>
            }
            
            <div class="form-group">
              <label for="entryFee">Cuota de Entrada</label>
              <input
                type="number"
                id="entryFee"
                name="entryFee"
                [(ngModel)]="tournament.entryFee"
                min="0"
                step="0.01"
                class="form-control"
                placeholder="0.00"
              >
            </div>
            
            <div class="form-actions">
              <button type="button" (click)="goBack()" class="btn btn-secondary">
                Cancelar
              </button>
              <button 
                type="submit" 
                class="btn btn-primary"
                [disabled]="!isFormValid() || isSubmitting"
              >
                @if (isSubmitting) {
                  Guardando...
                } @else {
                  {{ isEditMode ? 'Actualizar' : 'Crear' }} Torneo
                }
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px 0;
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
      font-size: 28px;
      margin: 0;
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
    
    .tournament-type-selector {
      margin-bottom: 30px;
    }
    
    .tournament-type-selector label {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin-bottom: 15px;
      display: block;
    }
    
    .tournament-type-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    
    .type-option {
      border: 2px solid #e9ecef;
      border-radius: 12px;
      padding: 25px;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #f8f9fa;
    }
    
    .type-option:hover {
      border-color: #667eea;
      background: #fff;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
    }
    
    .type-option.selected {
      border-color: #667eea;
      background: #fff;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
    }
    
    .type-icon {
      font-size: 32px;
      text-align: center;
      margin-bottom: 15px;
    }
    
    .type-option h3 {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin: 0 0 10px 0;
      text-align: center;
    }
    
    .type-option p {
      font-size: 14px;
      color: #666;
      margin: 0 0 15px 0;
      text-align: center;
      line-height: 1.4;
    }
    
    .type-option ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    
    .type-option li {
      font-size: 13px;
      color: #555;
      margin-bottom: 5px;
      padding-left: 0;
    }
    
    .simple-tournament-fields {
      border: 2px solid #e9ecef;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      background: #f8f9fa;
    }
    
    .form-group {
      margin-bottom: 25px;
    }
    
    .form-group label {
      display: block;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
      font-size: 14px;
    }
    
    .form-control {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.3s ease;
      background: white;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .form-control:invalid {
      border-color: #dc3545;
    }
    
    .form-help {
      font-size: 12px;
      color: #666;
      margin-top: 5px;
      display: block;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 25px;
    }
    
    .form-row .form-group {
      margin-bottom: 0;
    }
    
    /* Ajuste específico para campos de fecha */
    .form-row .form-group input[type="datetime-local"] {
      max-width: 280px;
      width: 100%;
    }
    
    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      margin-top: 30px;
      padding-top: 20px;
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
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 120px;
    }
    
    .btn-primary {
      background: #667eea;
      color: white;
    }
    
    .btn-primary:hover:not(:disabled) {
      background: #5a6fd8;
      transform: translateY(-1px);
    }
    
    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    
    .btn-secondary:hover {
      background: #5a6268;
      transform: translateY(-1px);
    }
    
    .btn-outline {
      background: transparent;
      color: white;
      border: 2px solid white;
    }
    
    .btn-outline:hover {
      background: white;
      color: #667eea;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 15px;
        text-align: center;
      }
      
      .form-main {
        padding: 20px 15px;
      }
      
      .form-card {
        padding: 25px 20px;
      }
      
      .tournament-type-options {
        grid-template-columns: 1fr;
      }
      
      .form-row {
        grid-template-columns: 1fr;
        gap: 0;
      }
      
      .form-row .form-group {
        margin-bottom: 25px;
      }
      
      /* Ajuste específico para campos de fecha en móvil */
      .form-row .form-group input[type="datetime-local"] {
        max-width: 100%;
        width: 100%;
      }
      
      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class TournamentFormComponent implements OnInit {
  @Output() backToList = new EventEmitter<void>();
  @Output() tournamentCreated = new EventEmitter<void>();
  
  tournament: any = {
    name: '',
    description: '',
    game: '',
    slug: '',
    format: '',
    type: '',
    maxParticipants: null,
    startDate: '',
    endDate: '',
    registrationEnd: '',
    entryFee: 0,
    tournamentType: 'simple' // Nuevo campo para el tipo de torneo
  };
  
  isEditMode = false;
  isSubmitting = false;
  tournamentId: string | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.tournamentId = this.route.snapshot.paramMap.get('id');
    if (this.tournamentId) {
      this.isEditMode = true;
      this.loadTournament();
    }
  }

  selectTournamentType(type: 'simple' | 'complex') {
    this.tournament.tournamentType = type;
    
    // Limpiar campos específicos cuando se cambia el tipo
    if (type === 'complex') {
      this.tournament.game = '';
      this.tournament.format = '';
      this.tournament.type = '';
      this.tournament.maxParticipants = null;
    }
  }

  generateSlug() {
    if (this.tournament.name) {
      this.tournament.slug = this.tournament.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
    }
  }

  isFormValid(): boolean {
    const baseValid = this.tournament.name && this.tournament.slug && this.tournament.startDate;
    
    if (this.tournament.tournamentType === 'simple') {
      return baseValid && 
             this.tournament.game && 
             this.tournament.format && 
             this.tournament.type && 
             this.tournament.maxParticipants;
    }
    
    // Para torneos con eventos, requerir fecha de finalización
    if (this.tournament.tournamentType === 'complex') {
      return baseValid && this.tournament.endDate;
    }
    
    return baseValid;
  }

  loadTournament() {
    if (!this.tournamentId) return;
    
    this.apiService.getTournament(this.tournamentId).subscribe({
      next: (response) => {
        this.tournament = response.data || response;
        // Determinar el tipo de torneo basado en si tiene campos específicos
        if (this.tournament.game && this.tournament.format && this.tournament.type) {
          this.tournament.tournamentType = 'simple';
        } else {
          this.tournament.tournamentType = 'complex';
        }
        
        // Formatear fechas para datetime-local
        if (this.tournament.startDate) {
          this.tournament.startDate = new Date(this.tournament.startDate).toISOString().slice(0, 16);
        }
        if (this.tournament.registrationEnd) {
          this.tournament.registrationEnd = new Date(this.tournament.registrationEnd).toISOString().slice(0, 16);
        }
      },
      error: (error) => {
        console.error('Error loading tournament:', error);
        alert('Error al cargar el torneo');
      }
    });
  }

  onSubmit() {
    if (!this.isFormValid() || this.isSubmitting) return;
    
    this.isSubmitting = true;
    
    // Preparar datos según el tipo de torneo
    const tournamentData = { ...this.tournament };
    
    // Limpiar campos vacíos para evitar errores de validación
    Object.keys(tournamentData).forEach(key => {
      if (tournamentData[key] === '' || tournamentData[key] === null) {
        delete tournamentData[key];
      }
    });
    
    // Mapear el tipo de torneo del frontend al backend
    if (tournamentData.tournamentType === 'simple') {
      tournamentData.tournamentType = 'SIMPLE';
    } else if (tournamentData.tournamentType === 'complex') {
      tournamentData.tournamentType = 'COMPLEX';
      // Para torneos complejos, no enviar campos específicos de juego
      delete tournamentData.game;
      delete tournamentData.format;
      delete tournamentData.type;
      delete tournamentData.maxParticipants;
    }
    
    const request = this.isEditMode 
      ? this.apiService.updateTournament(this.tournamentId!, tournamentData)
      : this.apiService.createTournament(tournamentData);
    
    request.subscribe({
      next: (response) => {
        console.log('Tournament saved:', response);
        this.tournamentCreated.emit();
      },
      error: (error) => {
        console.error('Error saving tournament:', error);
        alert('Error al guardar el torneo: ' + (error.error?.message || error.message));
        this.isSubmitting = false;
      }
    });
  }

  goBack() {
    this.backToList.emit();
  }
}