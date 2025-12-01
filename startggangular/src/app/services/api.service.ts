import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8081';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    });
  }

  // Health check
  getHealth(): Observable<any> {
    return this.http.get(`${this.baseUrl}/health`);
  }

  // Auth endpoints
  login(credentials: { emailOrUsername?: string; email?: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, userData);
  }

  // Tournament endpoints
  getTournaments() {
    return this.http.get<any>(`${this.baseUrl}/tournaments`, { headers: this.getHeaders() });
  }

  getTournament(id: string) {
    return this.http.get<any>(`${this.baseUrl}/tournaments/${id}`, { headers: this.getHeaders() });
  }

  createTournament(tournament: any) {
    return this.http.post<any>(`${this.baseUrl}/tournaments`, tournament, { headers: this.getHeaders() });
  }

  updateTournament(id: string, tournament: any) {
    return this.http.put<any>(`${this.baseUrl}/tournaments/${id}`, tournament, { headers: this.getHeaders() });
  }

  deleteTournament(id: string) {
    return this.http.delete<any>(`${this.baseUrl}/tournaments/${id}`, { headers: this.getHeaders() });
  }

  joinTournament(id: string) {
    return this.http.post<any>(`${this.baseUrl}/tournaments/${id}/join`, {}, { headers: this.getHeaders() });
  }

  leaveTournament(id: string) {
    return this.http.delete<any>(`${this.baseUrl}/tournaments/${id}/leave`, { headers: this.getHeaders() });
  }

  getMyTournaments() {
    return this.http.get<any[]>(`${this.baseUrl}/tournaments/my`, { headers: this.getHeaders() });
  }

  getTournamentBySlug(slug: string) {
    return this.http.get<any>(`${this.baseUrl}/tournaments/slug/${slug}`, { headers: this.getHeaders() });
  }

  startTournament(id: string) {
    return this.http.post<any>(`${this.baseUrl}/tournaments/${id}/start`, {}, { headers: this.getHeaders() });
  }

  endTournament(id: string) {
    return this.http.post<any>(`${this.baseUrl}/tournaments/${id}/end`, {}, { headers: this.getHeaders() });
  }

  // Event endpoints
  getEvents() {
    return this.http.get<any>(`${this.baseUrl}/events`, { headers: this.getHeaders() });
  }

  getEvent(id: string) {
    return this.http.get<any>(`${this.baseUrl}/events/${id}`, { headers: this.getHeaders() });
  }

  createEvent(event: any) {
    return this.http.post<any>(`${this.baseUrl}/events`, event, { headers: this.getHeaders() });
  }

  updateEvent(id: string, event: any) {
    return this.http.patch<any>(`${this.baseUrl}/events/${id}`, event, { headers: this.getHeaders() });
  }

  deleteEvent(id: string) {
    return this.http.delete<any>(`${this.baseUrl}/events/${id}`, { headers: this.getHeaders() });
  }

  attendEvent(id: string) {
    return this.http.post<any>(`${this.baseUrl}/events/${id}/attend`, {}, { headers: this.getHeaders() });
  }

  unattendEvent(id: string) {
    return this.http.delete<any>(`${this.baseUrl}/events/${id}/unattend`, { headers: this.getHeaders() });
  }

  getEventAttendees(id: string) {
    return this.http.get<any[]>(`${this.baseUrl}/events/${id}/attendees`, { headers: this.getHeaders() });
  }

  getEventsByTournament(tournamentId: string) {
    return this.http.get<any[]>(`${this.baseUrl}/events/tournament/${tournamentId}`, { headers: this.getHeaders() });
  }

  getEventBySlug(slug: string) {
    return this.http.get<any>(`${this.baseUrl}/events/slug/${slug}`, { headers: this.getHeaders() });
  }

  startEvent(id: string) {
    return this.http.post<any>(`${this.baseUrl}/events/${id}/start`, {}, { headers: this.getHeaders() });
  }

  // Bracket endpoints
  getTournamentBracket(tournamentId: string) {
    return this.http.get<any>(`${this.baseUrl}/tournaments/${tournamentId}/bracket`, { headers: this.getHeaders() });
  }

  getEventBracket(eventId: string) {
    return this.http.get<any>(`${this.baseUrl}/brackets/event/${eventId}`, { headers: this.getHeaders() });
  }

  generateEventBracket(eventId: string) {
    return this.http.post<any>(`${this.baseUrl}/events/${eventId}/generate-bracket`, {}, { headers: this.getHeaders() });
  }

  // Match endpoints
  // Backend expects: PUT /brackets/:stageId/matches/:matchId
  updateMatch(stageId: number, matchId: number, updateData: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/brackets/${stageId}/matches/${matchId}`, updateData, { headers: this.getHeaders() });
  }
}