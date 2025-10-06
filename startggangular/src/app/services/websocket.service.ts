import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, BehaviorSubject, fromEvent } from 'rxjs';
import { environment } from '../../environments/environment';

export interface MatchUpdateEvent {
  tournamentId: string | number;
  matchId: string | number;
  match: any;
  timestamp: string;
}

export interface BracketProgressionEvent {
  tournamentId: string | number;
  currentRound: number;
  totalRounds: number;
  completedMatches: number;
  totalMatches: number;
  timestamp: string;
}

export interface TournamentCreatedEvent {
  tournamentId: string | number;
  tournament: any;
  timestamp: string;
}

export interface TournamentCompletedEvent {
  tournamentId: string | number;
  winner: any;
  finalStats: any;
  timestamp: string;
}

export interface ErrorEvent {
  message: string;
  code?: string;
  details?: any;
  timestamp: string;
}

export interface ConnectionStatsEvent {
  totalConnections: number;
  tournamentConnections: { [tournamentId: string]: number };
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private socket: Socket | null = null;
  private readonly serverUrl = environment.wsUrl || 'http://localhost:3000';
  
  // Estado de conexión
  private connectionStatusSubject = new BehaviorSubject<boolean>(false);
  public connectionStatus$ = this.connectionStatusSubject.asObservable();
  
  // Eventos observables
  private matchUpdateSubject = new BehaviorSubject<MatchUpdateEvent | null>(null);
  public matchUpdate$ = this.matchUpdateSubject.asObservable();
  
  private bracketProgressionSubject = new BehaviorSubject<BracketProgressionEvent | null>(null);
  public bracketProgression$ = this.bracketProgressionSubject.asObservable();
  
  private tournamentCreatedSubject = new BehaviorSubject<TournamentCreatedEvent | null>(null);
  public tournamentCreated$ = this.tournamentCreatedSubject.asObservable();
  
  private tournamentCompletedSubject = new BehaviorSubject<TournamentCompletedEvent | null>(null);
  public tournamentCompleted$ = this.tournamentCompletedSubject.asObservable();
  
  private errorSubject = new BehaviorSubject<ErrorEvent | null>(null);
  public error$ = this.errorSubject.asObservable();
  
  private connectionStatsSubject = new BehaviorSubject<ConnectionStatsEvent | null>(null);
  public connectionStats$ = this.connectionStatsSubject.asObservable();

  constructor() {
    this.connect();
  }

  /**
   * Conectar al servidor WebSocket
   */
  connect(): void {
    if (this.socket?.connected) {
      console.log('WebSocket ya está conectado');
      return;
    }

    const url = `${this.serverUrl}/brackets`;
    console.log('Intentando conectar WebSocket a:', url);
    console.log('Server URL:', this.serverUrl);

    this.socket = io(url, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    console.log('Socket creado:', this.socket);

    // Eventos de conexión
    this.socket.on('connect', () => {
      console.log('WebSocket conectado');
      this.connectionStatusSubject.next(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket desconectado:', reason);
      this.connectionStatusSubject.next(false);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Error de conexión WebSocket:', error);
      this.connectionStatusSubject.next(false);
    });

    // Eventos de brackets y torneos
    this.socket.on('matchUpdate', (data: MatchUpdateEvent) => {
      console.log('Match actualizado:', data);
      this.matchUpdateSubject.next(data);
    });

    this.socket.on('bracketProgression', (data: BracketProgressionEvent) => {
      console.log('Progresión del bracket:', data);
      this.bracketProgressionSubject.next(data);
    });

    this.socket.on('tournamentCreated', (data: TournamentCreatedEvent) => {
      console.log('Torneo creado:', data);
      this.tournamentCreatedSubject.next(data);
    });

    this.socket.on('tournamentCompleted', (data: TournamentCompletedEvent) => {
      console.log('Torneo completado:', data);
      this.tournamentCompletedSubject.next(data);
    });

    this.socket.on('error', (data: ErrorEvent) => {
      console.error('Error del servidor:', data);
      this.errorSubject.next(data);
    });

    this.socket.on('connectionStats', (data: ConnectionStatsEvent) => {
      console.log('Estadísticas de conexión:', data);
      this.connectionStatsSubject.next(data);
    });

    // Evento genérico para mensajes
    this.socket.on('message', (data: any) => {
      console.log('Mensaje recibido:', data);
    });
  }

  /**
   * Desconectar del servidor WebSocket
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectionStatusSubject.next(false);
    }
  }

  /**
   * Unirse a un torneo específico para recibir actualizaciones
   */
  joinTournament(tournamentId: string | number): void {
    if (this.socket?.connected) {
      this.socket.emit('join-tournament', { tournamentId });
      console.log(`Unido al torneo ${tournamentId}`);
    } else {
      console.warn('WebSocket no está conectado');
    }
  }

  /**
   * Salir de un torneo específico
   */
  leaveTournament(tournamentId: string | number): void {
    if (this.socket?.connected) {
      this.socket.emit('leave-tournament', { tournamentId });
      console.log(`Salido del torneo ${tournamentId}`);
    } else {
      console.warn('WebSocket no está conectado');
    }
  }

  /**
   * Enviar un mensaje genérico al servidor
   */
  sendMessage(event: string, data: any): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket no está conectado');
    }
  }

  /**
   * Escuchar un evento específico
   */
  listen<T>(event: string): Observable<T> {
    if (!this.socket) {
      throw new Error('WebSocket no está inicializado');
    }
    return fromEvent<T>(this.socket, event);
  }

  /**
   * Verificar si está conectado
   */
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Obtener el ID de la conexión actual
   */
  getConnectionId(): string | undefined {
    return this.socket?.id;
  }

  /**
   * Reconectar manualmente
   */
  reconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
    setTimeout(() => {
      this.connect();
    }, 1000);
  }

  /**
   * Limpiar todos los subjects
   */
  clearEvents(): void {
    this.matchUpdateSubject.next(null);
    this.bracketProgressionSubject.next(null);
    this.tournamentCreatedSubject.next(null);
    this.tournamentCompletedSubject.next(null);
    this.errorSubject.next(null);
    this.connectionStatsSubject.next(null);
  }

  /**
   * Obtener estadísticas de conexión
   */
  requestConnectionStats(): void {
    if (this.socket?.connected) {
      this.socket.emit('getConnectionStats');
    }
  }

  /**
   * Ping al servidor para verificar latencia
   */
  ping(): Promise<number> {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('WebSocket no está conectado'));
        return;
      }

      const start = Date.now();
      this.socket.emit('ping', start, (response: number) => {
        const latency = Date.now() - response;
        resolve(latency);
      });

      // Timeout después de 5 segundos
      setTimeout(() => {
        reject(new Error('Ping timeout'));
      }, 5000);
    });
  }

  /**
   * Destruir el servicio
   */
  ngOnDestroy(): void {
    this.disconnect();
  }
}