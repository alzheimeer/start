import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse, PaginatedResponse } from '../api/api.service';

export interface Event {
  id: string;
  name: string;
  slug: string;
  game: string;
  format: string;
  type: string;
  status: 'UPCOMING' | 'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  bracketType: string;
  startingPhase?: string;
  startDate: Date;
  endDate?: Date;
  registrationDeadline?: Date;
  maxEntrants?: number;
  entryFee?: number;
  tournamentId: string;
  tournament?: any;
  participants?: any[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEventRequest {
  name: string;
  slug: string;
  game: string;
  format: string;
  type: string;
  bracketType?: string;
  startingPhase?: string;
  startDate: string;
  registrationDeadline?: string;
  maxEntrants?: number;
  entryFee?: number;
  tournamentId: string;
}

export interface UpdateEventRequest extends Partial<CreateEventRequest> {
  status?: 'UPCOMING' | 'ACTIVE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private endpoint = '/events';

  constructor(private apiService: ApiService) {}

  getEvents(): Observable<PaginatedResponse<Event>> {
    return this.apiService.get<PaginatedResponse<Event>>(this.endpoint);
  }

  getEvent(id: string): Observable<ApiResponse<Event>> {
    return this.apiService.get<ApiResponse<Event>>(`${this.endpoint}/${id}`);
  }

  createEvent(event: CreateEventRequest): Observable<ApiResponse<Event>> {
    return this.apiService.post<ApiResponse<Event>>(this.endpoint, event);
  }

  updateEvent(id: string, event: UpdateEventRequest): Observable<ApiResponse<Event>> {
    return this.apiService.patch<ApiResponse<Event>>(`${this.endpoint}/${id}`, event);
  }

  deleteEvent(id: string): Observable<ApiResponse<void>> {
    return this.apiService.delete<ApiResponse<void>>(`${this.endpoint}/${id}`);
  }

  attendEvent(id: string): Observable<ApiResponse<any>> {
    return this.apiService.post<ApiResponse<any>>(`${this.endpoint}/${id}/attend`, {});
  }

  unattendEvent(id: string): Observable<ApiResponse<any>> {
    return this.apiService.delete<ApiResponse<any>>(`${this.endpoint}/${id}/unattend`);
  }

  getEventsByTournament(tournamentId: string): Observable<ApiResponse<Event[]>> {
    return this.apiService.get<ApiResponse<Event[]>>(`${this.endpoint}/tournament/${tournamentId}`);
  }

  getEventBySlug(slug: string): Observable<ApiResponse<Event>> {
    return this.apiService.get<ApiResponse<Event>>(`${this.endpoint}/slug/${slug}`);
  }

  startEvent(id: string): Observable<ApiResponse<Event>> {
    return this.apiService.post<ApiResponse<Event>>(`${this.endpoint}/${id}/start`, {});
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
}