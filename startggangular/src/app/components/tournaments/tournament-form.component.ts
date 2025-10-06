import { Component, OnInit } from '@angular/core';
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
                [disabled]="!tournamentForm.form.valid || isSubmitting"
              >
                {{ isSubmitting ? 'Guardando...' : (isEditMode ? 'Actualizar' : 'Crear') }} Torneo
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
export class TournamentFormComponent implements OnInit {
  tournament: any = {
    name: '',
    description: '',
    game: '',
    slug: '',
    format: '',
    type: '',
    maxParticipants: null,
    startDate: '',
    registrationEnd: '',
    entryFee: 0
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
    this.isEditMode = !!this.tournamentId;
    
    if (this.isEditMode && this.tournamentId) {
      this.loadTournament();
    }
  }

  generateSlug() {
    if (this.tournament.name) {
      this.tournament.slug = this.tournament.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single
        .trim();
    }
  }

  loadTournament() {
    if (!this.tournamentId) return;
    
    this.apiService.getTournament(this.tournamentId).subscribe({
      next: (tournamentResponse) => {
        const tournament = tournamentResponse?.data ?? tournamentResponse;
        this.tournament = { ...tournament };
        // Convert dates for datetime-local input
        if (this.tournament.startDate) {
          this.tournament.startDate = new Date(this.tournament.startDate).toISOString().slice(0, 16);
        }
        if (this.tournament.registrationEnd) {
          this.tournament.registrationEnd = new Date(this.tournament.registrationEnd).toISOString().slice(0, 16);
        }
      },
      error: (error) => {
        console.error('Error loading tournament:', error);
        this.router.navigate(['/tournaments']);
      }
    });
  }

  onSubmit() {
    if (this.isSubmitting) return;
    
    this.isSubmitting = true;
    
    // Prepare tournament data
    const tournamentData = { ...this.tournament };
    
    // Convert dates back to ISO format
    if (tournamentData.startDate) {
      tournamentData.startDate = new Date(tournamentData.startDate).toISOString();
    }
    if (tournamentData.registrationEnd) {
      tournamentData.registrationEnd = new Date(tournamentData.registrationEnd).toISOString();
    }
    
    // Ensure maxParticipants is a number
    if (tournamentData.maxParticipants) {
      tournamentData.maxParticipants = Number(tournamentData.maxParticipants);
    }
    
    // Ensure entryFee is a number
    if (tournamentData.entryFee) {
      tournamentData.entryFee = Number(tournamentData.entryFee);
    }
    
    console.log('Sending tournament data:', tournamentData);
    
    const request = this.isEditMode && this.tournamentId
      ? this.apiService.updateTournament(this.tournamentId, tournamentData)
      : this.apiService.createTournament(tournamentData);
    
    request.subscribe({
      next: (response) => {
        console.log('Tournament saved successfully:', response);
        this.router.navigate(['/tournaments']);
      },
      error: (error) => {
        console.error('Error saving tournament:', error);
        this.isSubmitting = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/tournaments']);
  }
}