import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface CreateBracketDto {
  name: string;
  tournamentId: number;
  type: 'single_elimination' | 'double_elimination' | 'round_robin';
  participants: string[];
  seeding?: 'natural' | 'random' | 'manual' | 'balanced';
  settings?: {
    seedOrdering?: string[];
    balanceByes?: boolean;
    grandFinal?: 'simple' | 'double';
    skipFirstRound?: boolean;
    matchesChildCount?: number;
    groupCount?: number;
  };
}

export interface UpdateMatchDto {
  result: {
    opponent1?: { score?: number; result?: 'win' | 'loss' };
    opponent2?: { score?: number; result?: 'win' | 'loss' };
  };
}

export interface Participant {
  id: number;
  tournament_id: number;
  name: string;
}

export interface Match {
  id: number;
  number: number;
  stage_id: number;
  group_id: number;
  round_id: number;
  child_count: number;
  status: number;
  opponent1: {
    id: number | null;
    score?: number;
    result?: 'win' | 'loss';
  } | null;
  opponent2: {
    id: number | null;
    score?: number;
    result?: 'win' | 'loss';
  } | null;
}

export interface BracketData {
  participant: Participant[];
  stage: any[];
  group: any[];
  round: any[];
  match: Match[];
}

export interface TournamentInfo {
  id: number;
  name: string;
  type: string;
  participants: Participant[];
  status: 'pending' | 'running' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface TournamentStats {
  totalMatches: number;
  completedMatches: number;
  pendingMatches: number;
  totalParticipants: number;
  currentRound: number;
  totalRounds: number;
  completionPercentage: number;
}

@Injectable({
  providedIn: 'root'
})
export class BracketService {
  private readonly apiUrl = `${environment.apiUrl}/brackets`;
  
  // Estado reactivo para el torneo actual
  private currentTournamentSubject = new BehaviorSubject<TournamentInfo | null>(null);
  public currentTournament$ = this.currentTournamentSubject.asObservable();
  
  private bracketDataSubject = new BehaviorSubject<BracketData | null>(null);
  public bracketData$ = this.bracketDataSubject.asObservable();
  
  private tournamentStatsSubject = new BehaviorSubject<TournamentStats | null>(null);
  public tournamentStats$ = this.tournamentStatsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Crear un nuevo bracket/torneo
   */
  createBracket(bracketData: CreateBracketDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, bracketData).pipe(
      tap((response: any) => {
        if (response.tournament) {
          this.currentTournamentSubject.next(response.tournament);
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Obtener información del torneo
   */
  getTournamentInfo(tournamentId: number): Observable<TournamentInfo> {
    return this.http.get<TournamentInfo>(`${this.apiUrl}/tournament/${tournamentId}`).pipe(
      tap(tournament => this.currentTournamentSubject.next(tournament)),
      catchError(this.handleError)
    );
  }

  /**
   * Obtener datos del bracket para visualización
   */
  getBracketData(tournamentId: number): Observable<BracketData> {
    return this.http.get<BracketData>(`${this.apiUrl}/bracket-data/${tournamentId}`).pipe(
      tap(data => this.bracketDataSubject.next(data)),
      catchError(this.handleError)
    );
  }

  /**
   * Obtener todos los matches de un torneo
   */
  getMatches(tournamentId: number): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}/matches/${tournamentId}`).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Actualizar resultado de un match
   */
  updateMatch(tournamentId: number, matchId: number, updateData: UpdateMatchDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/match/${tournamentId}/${matchId}`, updateData).pipe(
      tap(() => {
        // Refrescar datos del bracket después de actualizar
        this.refreshBracketData(tournamentId);
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Obtener estadísticas del torneo
   */
  getTournamentStats(tournamentId: number): Observable<TournamentStats> {
    return this.http.get<TournamentStats>(`${this.apiUrl}/stats/${tournamentId}`).pipe(
      tap(stats => this.tournamentStatsSubject.next(stats)),
      catchError(this.handleError)
    );
  }

  /**
   * Resetear un torneo
   */
  resetTournament(tournamentId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset/${tournamentId}`, {}).pipe(
      tap(() => {
        // Refrescar datos después del reset
        this.refreshBracketData(tournamentId);
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Refrescar datos del bracket actual
   */
  refreshBracketData(tournamentId: number): void {
    this.getBracketData(tournamentId).subscribe();
    this.getTournamentStats(tournamentId).subscribe();
  }

  /**
   * Limpiar estado del servicio
   */
  clearState(): void {
    this.currentTournamentSubject.next(null);
    this.bracketDataSubject.next(null);
    this.tournamentStatsSubject.next(null);
  }

  /**
   * Obtener el torneo actual
   */
  getCurrentTournament(): TournamentInfo | null {
    return this.currentTournamentSubject.value;
  }

  /**
   * Obtener datos del bracket actual
   */
  getCurrentBracketData(): BracketData | null {
    return this.bracketDataSubject.value;
  }

  /**
   * Obtener estadísticas actuales
   */
  getCurrentStats(): TournamentStats | null {
    return this.tournamentStatsSubject.value;
  }

  /**
   * Validar si un match puede ser actualizado
   */
  canUpdateMatch(match: Match): boolean {
    const hasOpponents = !!match.opponent1?.id && !!match.opponent2?.id;
    const isCompleted = match.status === 4;
    return hasOpponents && !isCompleted;
  }

  /**
   * Obtener el nombre del participante por ID
   */
  getParticipantName(participantId: number | null, bracketData: BracketData): string {
    if (!participantId || !bracketData) return 'TBD';
    
    const participant = bracketData.participant.find(p => p.id === participantId);
    return participant ? participant.name : 'TBD';
  }

  /**
   * Calcular el progreso del torneo
   */
  calculateProgress(stats: TournamentStats): number {
    if (!stats || stats.totalMatches === 0) return 0;
    return Math.round((stats.completedMatches / stats.totalMatches) * 100);
  }

  /**
   * Determinar el estado de un match
   */
  getMatchStatus(match: Match): 'pending' | 'ready' | 'running' | 'completed' {
    switch (match.status) {
      case 1: return 'pending';
      case 2: return 'ready';
      case 3: return 'running';
      case 4: return 'completed';
      default: return 'pending';
    }
  }

  /**
   * Manejo de errores HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Solicitud inválida';
          break;
        case 404:
          errorMessage = 'Recurso no encontrado';
          break;
        case 500:
          errorMessage = 'Error interno del servidor';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.error?.message || error.message}`;
      }
    }
    
    console.error('BracketService Error:', error);
    return throwError(() => new Error(errorMessage));
  }
}
