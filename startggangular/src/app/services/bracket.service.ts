import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService, ApiResponse } from './api/api.service';

export interface BracketNode {
  id: string;
  phaseId: string;
  round: number;
  position: number;
  participant1?: {
    id: string;
    name: string;
    seed?: number;
  };
  participant2?: {
    id: string;
    name: string;
    seed?: number;
  };
  winner?: {
    id: string;
    name: string;
  };
  score?: {
    participant1Score: number;
    participant2Score: number;
  };
  status: 'pending' | 'active' | 'completed';
  scheduledAt?: Date;
  completedAt?: Date;
}

export interface Bracket {
  id: string;
  tournamentId: string;
  phaseId: string;
  format: 'single_elimination' | 'double_elimination' | 'round_robin';
  nodes: BracketNode[];
  totalRounds: number;
  currentRound: number;
  status: 'pending' | 'active' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateMatchRequest {
  participant1Score: number;
  participant2Score: number;
  winnerId: string;
}

@Injectable({
  providedIn: 'root'
})
export class BracketService {
  private endpoint = '/brackets';

  constructor(private apiService: ApiService) {}

  getBracket(tournamentId: string, phaseId?: string): Observable<ApiResponse<Bracket>> {
    const params = phaseId ? { phaseId } : {};
    return this.apiService.get<ApiResponse<Bracket>>(`${this.endpoint}/tournament/${tournamentId}`, params);
  }

  getEventBracket(eventId: string, phaseId?: string): Observable<ApiResponse<Bracket>> {
    const params = phaseId ? { phaseId } : {};
    return this.apiService.get<ApiResponse<Bracket>>(`${this.endpoint}/event/${eventId}`, params);
  }

  getBracketById(id: string): Observable<ApiResponse<Bracket>> {
    return this.apiService.get<ApiResponse<Bracket>>(`${this.endpoint}/${id}`);
  }

  generateBracket(tournamentId: string, phaseId: string): Observable<ApiResponse<Bracket>> {
    return this.apiService.post<ApiResponse<Bracket>>(`${this.endpoint}/generate`, {
      tournamentId,
      phaseId
    });
  }

  generateEventBracket(eventId: string, phaseId: string): Observable<ApiResponse<Bracket>> {
    return this.apiService.post<ApiResponse<Bracket>>(`${this.endpoint}/generate-event`, {
      eventId,
      phaseId
    });
  }

  updateMatch(bracketId: string, nodeId: string, matchData: UpdateMatchRequest): Observable<ApiResponse<BracketNode>> {
    return this.apiService.put<ApiResponse<BracketNode>>(`${this.endpoint}/${bracketId}/nodes/${nodeId}`, matchData);
  }

  advanceWinner(bracketId: string, nodeId: string): Observable<ApiResponse<Bracket>> {
    return this.apiService.post<ApiResponse<Bracket>>(`${this.endpoint}/${bracketId}/nodes/${nodeId}/advance`, {});
  }

  resetMatch(bracketId: string, nodeId: string): Observable<ApiResponse<BracketNode>> {
    return this.apiService.post<ApiResponse<BracketNode>>(`${this.endpoint}/${bracketId}/nodes/${nodeId}/reset`, {});
  }

  getMatchHistory(bracketId: string, nodeId: string): Observable<ApiResponse<any[]>> {
    return this.apiService.get<ApiResponse<any[]>>(`${this.endpoint}/${bracketId}/nodes/${nodeId}/history`);
  }

  // Utility methods for bracket visualization
  getBracketStructure(bracket: Bracket): any {
    const rounds: { [key: number]: BracketNode[] } = {};
    
    bracket.nodes.forEach(node => {
      if (!rounds[node.round]) {
        rounds[node.round] = [];
      }
      rounds[node.round].push(node);
    });

    // Sort nodes by position within each round
    Object.keys(rounds).forEach(roundKey => {
      rounds[parseInt(roundKey)].sort((a, b) => a.position - b.position);
    });

    return rounds;
  }

  getNextMatches(bracket: Bracket): BracketNode[] {
    return bracket.nodes.filter(node => 
      node.status === 'pending' && 
      node.participant1 && 
      node.participant2
    );
  }

  getActiveMatches(bracket: Bracket): BracketNode[] {
    return bracket.nodes.filter(node => node.status === 'active');
  }

  getCompletedMatches(bracket: Bracket): BracketNode[] {
    return bracket.nodes.filter(node => node.status === 'completed');
  }

  canAdvanceToNextRound(bracket: Bracket, round: number): boolean {
    const roundMatches = bracket.nodes.filter(node => node.round === round);
    return roundMatches.every(match => match.status === 'completed');
  }

  getBracketProgress(bracket: Bracket): number {
    const totalMatches = bracket.nodes.length;
    const completedMatches = bracket.nodes.filter(node => node.status === 'completed').length;
    return totalMatches > 0 ? (completedMatches / totalMatches) * 100 : 0;
  }

  findParticipantPath(bracket: Bracket, participantId: string): BracketNode[] {
    return bracket.nodes.filter(node => 
      node.participant1?.id === participantId || 
      node.participant2?.id === participantId ||
      node.winner?.id === participantId
    ).sort((a, b) => a.round - b.round);
  }
}