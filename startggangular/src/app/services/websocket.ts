import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, BehaviorSubject, fromEvent } from 'rxjs';
import { environment } from '../../environments/environment';

export interface MatchUpdateEvent {
  tournamentId: number;
  matchId: number;
  match: any;
  timestamp: string;
}

export interface BracketProgressionEvent {
  tournamentId: number;
  currentRound: number;
  totalRounds: number;
  completedMatches: number;
  totalMatches: number;
  timestamp: string;
}

export interface TournamentCreatedEvent {
  tournamentId: number;
  tournament: any;
  timestamp: string;
}

export interface TournamentCompletedEvent {
  tournamentId: number;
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
  private readonly serverUrl = environment.wsUrl || 'http://localhost:8081';
  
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
    // No conectar automáticamente, esperar a que se llame explícitamente
    console.log('🏗️ WebsocketService inicializado');
  }

  /**
   * Conectar al servidor WebSocket
   */
  connect(): void {
    if (this.socket?.connected) {
      console.log('🔗 WebSocket ya está conectado, omitiendo nueva conexión');
      return;
    }

    if (this.socket && !this.socket.connected) {
      console.log('🔄 Socket existe pero no está conectado, reconectando...');
      this.socket.connect();
      return;
    }

    if (this.socket) {
      console.log('🗑️ Limpiando socket existente antes de crear uno nuevo');
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    console.log('🆕 Creando nueva conexión WebSocket...');
    this.initializeSocket();
  }

  private initializeSocket(): void {
    console.log('🔌 Intentando conectar WebSocket...');
    console.log('📍 URL del servidor:', this.serverUrl);
    console.log('🎯 URL completa con namespace:', `${this.serverUrl}/brackets`);
    
    this.socket = io(`${this.serverUrl}/brackets`, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    console.log('⚡ Socket creado:', this.socket);

    // Eventos de conexión
    this.socket.on('connect', () => {
      console.log('✅ WebSocket conectado exitosamente');
      console.log('🆔 Socket ID:', this.socket?.id);
      this.connectionStatusSubject.next(true);
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('❌ Error de conexión WebSocket:', error);
      console.error('🔍 Detalles del error:', {
        message: error.message,
        description: error.description || 'No description available',
        context: error.context || 'No context available',
        type: error.type || 'Unknown error type'
      });
      this.connectionStatusSubject.next(false);
    });

    this.socket.on('disconnect', (reason) => {
      console.warn('🔌 WebSocket desconectado:', reason);
      console.warn('🔍 Razón de desconexión:', reason);
      this.connectionStatusSubject.next(false);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 WebSocket reconectado después de', attemptNumber, 'intentos');
      this.connectionStatusSubject.next(true);
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('❌ Error de reconexión WebSocket:', error);
      this.connectionStatusSubject.next(false);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('💥 Falló la reconexión WebSocket después de todos los intentos');
      this.connectionStatusSubject.next(false);
    });

    // Eventos específicos del servidor
    this.socket.on('connection-established', (data) => {
      console.log('🎉 Conexión establecida con el servidor:', data);
    });

    this.socket.on('tournament:joined', (data) => {
      console.log('🏆 Unido al torneo:', data);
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
  joinTournament(tournamentId: string): void {
    if (this.socket?.connected) {
      console.log(`🎯 Enviando evento join:tournament para torneo ${tournamentId}`);
      this.socket.emit('join:tournament', { tournamentId });
      console.log(`✅ Unido al torneo ${tournamentId}`);
    } else {
      console.warn('⚠️ WebSocket no está conectado');
    }
  }

  /**
   * Salir de un torneo específico
   */
  leaveTournament(tournamentId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('leaveTournament', { tournamentId });
      console.log(`Salido del torneo ${tournamentId}`);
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
