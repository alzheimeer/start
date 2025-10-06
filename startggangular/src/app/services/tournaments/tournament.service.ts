import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../api/api.service';

export interface Tournament {
  id: string;
  name: string;
  description?: string;
  game: string;
  startDate: Date;
  endDate?: Date;
  maxParticipants: number;
  currentParticipants: number;
  status: 'draft' | 'registration' | 'active' | 'completed' | 'cancelled';
  format: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  isPublic: boolean;
  prizePool?: number;
  rules?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTournamentRequest {
  name: string;
  description?: string;
  game: string;
  startDate: Date;
  endDate?: Date;
  maxParticipants: number;
  format: 'single_elimination' | 'double_elimination' | 'round_robin' | 'swiss';
  isPublic: boolean;
  prizePool?: number;
  rules?: string;
}

export interface UpdateTournamentRequest extends Partial<CreateTournamentRequest> {
  status?: 'draft' | 'registration' | 'active' | 'completed' | 'cancelled';
}

export interface TournamentFilters {
  game?: string;
  status?: string;
  format?: string;
  isPublic?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable({
  providedIn: 'root'
})
export class TournamentService {
  private endpoint = '/tournaments';

  constructor(private apiService: ApiService) {}

  getTournaments(filters?: TournamentFilters): Observable<PaginatedResponse<Tournament>> {
    return this.apiService.get<PaginatedResponse<Tournament>>(this.endpoint, filters);
  }

  getTournament(id: string): Observable<ApiResponse<Tournament>> {
    return this.apiService.get<ApiResponse<Tournament>>(`${this.endpoint}/${id}`);
  }

  createTournament(tournament: CreateTournamentRequest): Observable<ApiResponse<Tournament>> {
    return this.apiService.post<ApiResponse<Tournament>>(this.endpoint, tournament);
  }

  updateTournament(id: string, tournament: UpdateTournamentRequest): Observable<ApiResponse<Tournament>> {
    return this.apiService.put<ApiResponse<Tournament>>(`${this.endpoint}/${id}`, tournament);
  }

  deleteTournament(id: string): Observable<ApiResponse<void>> {
    return this.apiService.delete<ApiResponse<void>>(`${this.endpoint}/${id}`);
  }

  joinTournament(id: string): Observable<ApiResponse<void>> {
    return this.apiService.post<ApiResponse<void>>(`${this.endpoint}/${id}/join`, {});
  }

  leaveTournament(id: string): Observable<ApiResponse<void>> {
    return this.apiService.post<ApiResponse<void>>(`${this.endpoint}/${id}/leave`, {});
  }

  startTournament(id: string): Observable<ApiResponse<Tournament>> {
    return this.apiService.post<ApiResponse<Tournament>>(`${this.endpoint}/${id}/start`, {});
  }

  getParticipants(id: string): Observable<ApiResponse<any[]>> {
    return this.apiService.get<ApiResponse<any[]>>(`${this.endpoint}/${id}/participants`);
  }

  getBracket(id: string): Observable<ApiResponse<any>> {
    return this.apiService.get<ApiResponse<any>>(`${this.endpoint}/${id}/bracket`);
  }

  getMatches(id: string): Observable<ApiResponse<any[]>> {
    return this.apiService.get<ApiResponse<any[]>>(`${this.endpoint}/${id}/matches`);
  }

  getMyTournaments(): Observable<PaginatedResponse<Tournament>> {
    return this.apiService.get<PaginatedResponse<Tournament>>(`${this.endpoint}/my`);
  }

  getUpcomingTournaments(): Observable<ApiResponse<Tournament[]>> {
    return this.apiService.get<ApiResponse<Tournament[]>>(`${this.endpoint}/upcoming`);
  }

  getFeaturedTournaments(): Observable<ApiResponse<Tournament[]>> {
    return this.apiService.get<ApiResponse<Tournament[]>>(`${this.endpoint}/featured`);
  }
}