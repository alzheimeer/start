import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: Date;
}

export interface TournamentUpdate {
  tournamentId: string;
  type: 'participant_joined' | 'participant_left' | 'tournament_started' | 'match_updated' | 'tournament_completed';
  data: any;
}

export interface MatchUpdate {
  matchId: string;
  tournamentId: string;
  type: 'match_started' | 'score_updated' | 'match_completed';
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private socket: Socket | null = null;
  private connectionStatus = new BehaviorSubject<boolean>(false);
  private messageSubject = new Subject<WebSocketMessage>();
  private tournamentUpdates = new Subject<TournamentUpdate>();
  private matchUpdates = new Subject<MatchUpdate>();

  public connectionStatus$ = this.connectionStatus.asObservable();
  public messages$ = this.messageSubject.asObservable();
  public tournamentUpdates$ = this.tournamentUpdates.asObservable();
  public matchUpdates$ = this.matchUpdates.asObservable();

  constructor(private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.connect();
      } else {
        this.disconnect();
      }
    });
  }

  private connect(): void {
    if (this.socket?.connected) {
      return;
    }

    const token = this.authService.getToken();
    if (!token) {
      return;
    }

    this.socket = io(environment.wsUrl || environment.apiUrl, {
      auth: {
        token: token
      },
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.connectionStatus.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      this.connectionStatus.next(false);
    });

    this.socket.on('error', (error: any) => {
      console.error('WebSocket error:', error);
    });

    // Tournament events
    this.socket.on('tournament:update', (data: TournamentUpdate) => {
      this.tournamentUpdates.next(data);
      this.messageSubject.next({
        type: 'tournament:update',
        data,
        timestamp: new Date()
      });
    });

    // Match events
    this.socket.on('match:update', (data: MatchUpdate) => {
      this.matchUpdates.next(data);
      this.messageSubject.next({
        type: 'match:update',
        data,
        timestamp: new Date()
      });
    });

    // General messages
    this.socket.on('message', (data: any) => {
      this.messageSubject.next({
        type: 'message',
        data,
        timestamp: new Date()
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectionStatus.next(false);
    }
  }

  joinTournamentRoom(tournamentId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join:tournament', { tournamentId });
    }
  }

  leaveTournamentRoom(tournamentId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leave:tournament', { tournamentId });
    }
  }

  joinMatchRoom(matchId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('join:match', { matchId });
    }
  }

  leaveMatchRoom(matchId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leave:match', { matchId });
    }
  }

  sendMessage(type: string, data: any): void {
    if (this.socket?.connected) {
      this.socket.emit(type, data);
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Utility methods for specific events
  subscribeToTournament(tournamentId: string): Observable<TournamentUpdate> {
    this.joinTournamentRoom(tournamentId);
    return new Observable(observer => {
      const subscription = this.tournamentUpdates$.subscribe(update => {
        if (update.tournamentId === tournamentId) {
          observer.next(update);
        }
      });

      return () => {
        subscription.unsubscribe();
        this.leaveTournamentRoom(tournamentId);
      };
    });
  }

  subscribeToMatch(matchId: string): Observable<MatchUpdate> {
    this.joinMatchRoom(matchId);
    return new Observable(observer => {
      const subscription = this.matchUpdates$.subscribe(update => {
        if (update.matchId === matchId) {
          observer.next(update);
        }
      });

      return () => {
        subscription.unsubscribe();
        this.leaveMatchRoom(matchId);
      };
    });
  }
}