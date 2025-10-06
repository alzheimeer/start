import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface MatchResultData {
  matchId: number;
  stageId: number;
  opponent1: {
    id: number;
    name: string;
    score?: number;
    result?: 'win' | 'loss';
  };
  opponent2: {
    id: number;
    name: string;
    score?: number;
    result?: 'win' | 'loss';
  };
}

export interface MatchUpdatePayload {
  opponent1: {
    score: number;
    result: 'win' | 'loss';
  };
  opponent2: {
    score: number;
    result: 'win' | 'loss';
  };
}

@Component({
  selector: 'app-match-result-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" *ngIf="isVisible" (click)="onOverlayClick($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Actualizar Resultado del Match</h3>
          <button class="close-btn" (click)="closeModal()">&times;</button>
        </div>
        
        <div class="modal-body" *ngIf="matchData">
          <div class="match-info">
            <h4>Match {{ matchData.matchId }}</h4>
            <div class="participants">
              <div class="participant">
                <span class="participant-name">{{ matchData.opponent1.name }}</span>
                <span class="vs">VS</span>
                <span class="participant-name">{{ matchData.opponent2.name }}</span>
              </div>
            </div>
          </div>

          <div class="score-inputs">
            <div class="player-score">
              <label>{{ matchData.opponent1.name }}</label>
              <input 
                type="number" 
                min="0" 
                max="99"
                [(ngModel)]="player1Score"
                (ngModelChange)="updateResults()"
                class="score-input"
                placeholder="0">
            </div>
            
            <div class="score-separator">-</div>
            
            <div class="player-score">
              <label>{{ matchData.opponent2.name }}</label>
              <input 
                type="number" 
                min="0" 
                max="99"
                [(ngModel)]="player2Score"
                (ngModelChange)="updateResults()"
                class="score-input"
                placeholder="0">
            </div>
          </div>

          <div class="result-preview" *ngIf="player1Score !== null && player2Score !== null">
            <div class="winner-announcement">
              <span *ngIf="player1Score > player2Score" class="winner">
                🏆 {{ matchData.opponent1.name }} gana {{ player1Score }}-{{ player2Score }}
              </span>
              <span *ngIf="player2Score > player1Score" class="winner">
                🏆 {{ matchData.opponent2.name }} gana {{ player2Score }}-{{ player1Score }}
              </span>
              <span *ngIf="player1Score === player2Score" class="tie">
                ⚖️ Empate {{ player1Score }}-{{ player2Score }}
              </span>
            </div>
          </div>

          <div class="error-message" *ngIf="errorMessage">
            <i class="fas fa-exclamation-triangle"></i>
            {{ errorMessage }}
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModal()">Cancelar</button>
          <button 
            class="btn btn-primary" 
            (click)="saveResult()"
            [disabled]="isLoading">
            <span *ngIf="isLoading" class="loading-spinner"></span>
            {{ isLoading ? 'Guardando...' : 'Guardar Resultado' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./match-result-modal.component.scss']
})
export class MatchResultModalComponent implements OnInit, OnChanges {
  @Input() isVisible: boolean = false;
  @Input() matchData: MatchResultData | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<MatchUpdatePayload>();

  player1Score: number | null = null;
  player2Score: number | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';

  ngOnInit() {
    if (this.matchData) {
      // Usar nullish coalescing para mantener 0 cuando venga del padre y evitar que 0 se convierta en null
      this.player1Score = this.matchData.opponent1.score ?? 0;
      this.player2Score = this.matchData.opponent2.score ?? 0;
    } else {
      // Por defecto, inicializar en 0 para permitir guardar sin necesidad de editar ambos campos
      this.player1Score = 0;
      this.player2Score = 0;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    // Re-inicializar cuando cambie el match seleccionado o la visibilidad
    if (changes['matchData'] && this.matchData) {
      this.player1Score = this.matchData.opponent1.score ?? 0;
      this.player2Score = this.matchData.opponent2.score ?? 0;
    }
  }

  onOverlayClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  closeModal() {
    this.close.emit();
    this.resetForm();
  }

  updateResults() {
    // Coerce values to numbers to avoid string comparison issues
    if (this.player1Score !== null) this.player1Score = Number(this.player1Score);
    if (this.player2Score !== null) this.player2Score = Number(this.player2Score);
    this.errorMessage = '';
  }

  isValidResult(): boolean {
    if (this.player1Score === null || this.player2Score === null) {
      return false;
    }
    
    if (Number.isNaN(this.player1Score) || Number.isNaN(this.player2Score)) {
      return false;
    }

    if (this.player1Score < 0 || this.player2Score < 0) {
      return false;
    }
    
    if (this.player1Score === this.player2Score) {
      return false; // No permitir empates en torneos de eliminación
    }
    
    return true;
  }

  saveResult() {
    console.log('[MODAL DEBUG] saveResult clicked. Scores:', this.player1Score, this.player2Score);
    if (!this.isValidResult()) {
      this.errorMessage = 'Por favor ingresa puntuaciones válidas. No se permiten empates.';
      console.warn('[MODAL DEBUG] Invalid result, showing error message');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const payload: MatchUpdatePayload = {
      opponent1: {
        score: Number(this.player1Score!),
        result: Number(this.player1Score!) > Number(this.player2Score!) ? 'win' : 'loss'
      },
      opponent2: {
        score: Number(this.player2Score!),
        result: Number(this.player2Score!) > Number(this.player1Score!) ? 'win' : 'loss'
      }
    };

    this.save.emit(payload);
    console.log('[MODAL DEBUG] Emitted save event with payload:', payload);
  }

  resetForm() {
    this.player1Score = null;
    this.player2Score = null;
    this.isLoading = false;
    this.errorMessage = '';
  }

  setLoading(loading: boolean) {
    this.isLoading = loading;
  }

  setError(error: string) {
    this.errorMessage = error;
    this.isLoading = false;
  }
}