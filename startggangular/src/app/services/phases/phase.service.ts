import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from '../api/api.service';

export interface Phase {
  id: string;
  tournamentId: string;
  name: string;
  type: 'group' | 'bracket' | 'finals';
  status: 'pending' | 'active' | 'completed';
  order: number;
  settings: {
    groupSize?: number;
    advanceCount?: number;
    format?: 'single_elimination' | 'double_elimination' | 'round_robin';
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePhaseRequest {
  tournamentId: string;
  name: string;
  type: 'group' | 'bracket' | 'finals';
  order: number;
  settings: {
    groupSize?: number;
    advanceCount?: number;
    format?: 'single_elimination' | 'double_elimination' | 'round_robin';
  };
}

export interface UpdatePhaseRequest extends Partial<CreatePhaseRequest> {
  status?: 'pending' | 'active' | 'completed';
}

@Injectable({
  providedIn: 'root'
})
export class PhaseService {
  private endpoint = '/phases';

  constructor(private apiService: ApiService) {}

  getPhases(tournamentId: string): Observable<ApiResponse<Phase[]>> {
    return this.apiService.get<ApiResponse<Phase[]>>(`${this.endpoint}/tournament/${tournamentId}`);
  }

  getPhase(id: string): Observable<ApiResponse<Phase>> {
    return this.apiService.get<ApiResponse<Phase>>(`${this.endpoint}/${id}`);
  }

  createPhase(phase: CreatePhaseRequest): Observable<ApiResponse<Phase>> {
    return this.apiService.post<ApiResponse<Phase>>(this.endpoint, phase);
  }

  updatePhase(id: string, phase: UpdatePhaseRequest): Observable<ApiResponse<Phase>> {
    return this.apiService.put<ApiResponse<Phase>>(`${this.endpoint}/${id}`, phase);
  }

  deletePhase(id: string): Observable<ApiResponse<void>> {
    return this.apiService.delete<ApiResponse<void>>(`${this.endpoint}/${id}`);
  }

  startPhase(id: string): Observable<ApiResponse<Phase>> {
    return this.apiService.post<ApiResponse<Phase>>(`${this.endpoint}/${id}/start`, {});
  }

  completePhase(id: string): Observable<ApiResponse<Phase>> {
    return this.apiService.post<ApiResponse<Phase>>(`${this.endpoint}/${id}/complete`, {});
  }

  getPhaseMatches(id: string): Observable<ApiResponse<any[]>> {
    return this.apiService.get<ApiResponse<any[]>>(`${this.endpoint}/${id}/matches`);
  }

  generateBracket(id: string): Observable<ApiResponse<any>> {
    return this.apiService.post<ApiResponse<any>>(`${this.endpoint}/${id}/generate-bracket`, {});
  }

  advanceParticipants(id: string, participantIds: string[]): Observable<ApiResponse<void>> {
    return this.apiService.post<ApiResponse<void>>(`${this.endpoint}/${id}/advance`, { participantIds });
  }
}