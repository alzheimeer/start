import { Component, Input, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { BracketService, BracketData, TournamentInfo } from '../../services/bracket';
import { WebsocketService, MatchUpdateEvent, BracketProgressionEvent, TournamentCompletedEvent, ErrorEvent } from '../../services/websocket';
import { MatchResultModalComponent, MatchResultData } from '../match-result-modal/match-result-modal.component';
import { Subscription } from 'rxjs';
declare var BracketsViewer: any;

export interface TournamentData {
  id: string | number;
  name: string;
  type: string;
  participants: any[];
  matches: any[];
  rounds: any[];
  groups?: any[];
  bracket?: any; // Agregar propiedad bracket opcional
}

export interface MatchUpdate {
  tournamentId: number;
  matchId: number;
  opponent1?: {
    score?: number;
    result?: 'win' | 'loss';
  };
  opponent2?: {
    score?: number;
    result?: 'win' | 'loss';
  };
}

@Component({
  selector: 'app-bracket-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule, MatchResultModalComponent],
  templateUrl: './bracket-viewer.html',
  styleUrl: './bracket-viewer.scss'
})
export class BracketViewerComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() tournamentId?: string;
  @Input() eventId?: string;
  @Input() type: 'tournament' | 'event' = 'tournament';
  @Input() interactive: boolean = true;
  @Input() showParticipantImages: boolean = false;
  
  @ViewChild('bracketContainer', { static: false }) bracketContainer!: ElementRef;

  tournament: TournamentData | null = null;
  loading: boolean = false;
  error: string | null = null;
  
  // Modal properties
  showMatchModal: boolean = false;
  selectedMatch: MatchResultData | null = null;
  
  private viewer: any;
  private subscriptions: Subscription[] = [];
  private routeTournamentId: string | null = null;

  constructor(
    private bracketService: BracketService,
    private websocketService: WebsocketService,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('BracketViewer component initialized');
    
    // Obtener IDs desde la ruta
    this.routeTournamentId = this.route.snapshot.paramMap.get('tournamentId');
    const routeEventId = this.route.snapshot.paramMap.get('eventId');
    
    console.log('Route Tournament ID:', this.routeTournamentId);
    console.log('Route Event ID:', routeEventId);
    console.log('Input Tournament ID:', this.tournamentId);
    console.log('Input Event ID:', this.eventId);
    
    // Determinar el tipo y ID final basado en los parámetros
    let finalId: string | null = null;
    
    if (routeEventId) {
      this.type = 'event';
      this.eventId = routeEventId;
      finalId = routeEventId;
      console.log('Using Event ID from route:', finalId);
    } else if (this.routeTournamentId) {
      // Primero intentar detectar automáticamente si es evento o torneo
      finalId = this.routeTournamentId;
      console.log('Auto-detecting type for ID:', finalId);
      this.autoDetectType(finalId);
      return; // La detección automática llamará a loadTournament
    } else if (this.eventId) {
      this.type = 'event';
      finalId = this.eventId;
      console.log('Using Event ID from input:', finalId);
    } else if (this.tournamentId) {
      this.type = 'tournament';
      finalId = this.tournamentId;
      console.log('Using Tournament ID from input:', finalId);
    }
    
    console.log('Final ID:', finalId);
    console.log('Final Type:', this.type);
    console.log('Window object:', typeof window);
    console.log('BracketsViewer available:', typeof (window as any).bracketsViewer);
    
    // Verificar la librería después de un tiempo
    setTimeout(() => {
      console.log('BracketsViewer available after timeout:', typeof (window as any).bracketsViewer);
      console.log('Window.bracketsViewer:', (window as any).bracketsViewer);
    }, 1000);
    
    if (finalId) {
      this.setupWebSocketSubscriptions();
      this.loadBracketData();
    } else {
      this.error = `ID de ${this.type === 'tournament' ? 'torneo' : 'evento'} no válido`;
      console.error('No se pudo obtener un ID válido para cargar el bracket');
    }
  }

  ngAfterViewInit() {
    // Inicializar el bracket viewer si ya tenemos datos del torneo y el contenedor está disponible
    if (this.tournament && this.bracketContainer) {
      this.initializeBracketViewer();
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.websocketService.isConnected() && this.tournamentId && this.type === 'tournament') {
      this.websocketService.leaveTournament(this.tournamentId);
    }
  }

  private setupWebSocketSubscriptions() {
    // Conectar al WebSocket
    this.websocketService.connect();

    // Suscribirse a actualizaciones de matches
    const matchUpdateSub = this.websocketService.matchUpdate$.subscribe(
      (update) => {
        if (update && this.tournamentId && update.tournamentId.toString() === this.tournamentId) {
          this.handleMatchUpdate(update);
        }
      }
    );

    // Suscribirse a progresión del bracket
    const progressionSub = this.websocketService.bracketProgression$.subscribe(
      (progression) => {
        if (progression && this.tournamentId && progression.tournamentId.toString() === this.tournamentId) {
          this.handleBracketProgression(progression);
        }
      }
    );

    // Suscribirse a finalización del torneo
    const completionSub = this.websocketService.tournamentCompleted$.subscribe(
      (completion) => {
        if (completion && this.tournamentId && completion.tournamentId.toString() === this.tournamentId) {
          this.handleTournamentCompletion(completion);
        }
      }
    );

    // Suscribirse a errores
    const errorSub = this.websocketService.error$.subscribe(
      (error) => {
        if (error) {
          this.error = error.message;
        }
      }
    );

    this.subscriptions.push(matchUpdateSub, progressionSub, completionSub, errorSub);
  }

  private createSampleTournamentData() {
    return {
      id: parseInt(this.tournamentId!) || 1,
      name: 'Torneo de Prueba',
      type: 'single_elimination',
      participants: [
        { id: 1, name: 'Alice Johnson', username: 'alice' },
        { id: 2, name: 'Bob Smith', username: 'bob' },
        { id: 3, name: 'Charlie Brown', username: 'charlie' },
        { id: 4, name: 'Diana Prince', username: 'diana' },
        { id: 5, name: 'Edward Norton', username: 'edward' },
        { id: 6, name: 'Fiona Green', username: 'fiona' },
        { id: 7, name: 'George Wilson', username: 'george' },
        { id: 8, name: 'Helen Davis', username: 'helen' }
      ],
      matches: [
        // Cuartos de final
        { 
          id: 1, 
          round: 1,
          player1: { id: 1, name: 'Alice Johnson' }, 
          player2: { id: 2, name: 'Bob Smith' }, 
          status: 'completed',
          winner: { id: 1, name: 'Alice Johnson' },
          score: '2-1'
        },
        { 
          id: 2, 
          round: 1,
          player1: { id: 3, name: 'Charlie Brown' }, 
          player2: { id: 4, name: 'Diana Prince' }, 
          status: 'completed',
          winner: { id: 4, name: 'Diana Prince' },
          score: '2-0'
        },
        { 
          id: 3, 
          round: 1,
          player1: { id: 5, name: 'Edward Norton' }, 
          player2: { id: 6, name: 'Fiona Green' }, 
          status: 'completed',
          winner: { id: 5, name: 'Edward Norton' },
          score: '2-1'
        },
        { 
          id: 4, 
          round: 1,
          player1: { id: 7, name: 'George Wilson' }, 
          player2: { id: 8, name: 'Helen Davis' }, 
          status: 'completed',
          winner: { id: 8, name: 'Helen Davis' },
          score: '2-0'
        },
        // Semifinales
        { 
          id: 5, 
          round: 2,
          player1: { id: 1, name: 'Alice Johnson' }, 
          player2: { id: 4, name: 'Diana Prince' }, 
          status: 'pending'
        },
        { 
          id: 6, 
          round: 2,
          player1: { id: 5, name: 'Edward Norton' }, 
          player2: { id: 8, name: 'Helen Davis' }, 
          status: 'pending'
        },
        // Final
        { 
          id: 7, 
          round: 3,
          player1: null, 
          player2: null, 
          status: 'pending'
        }
      ],
      rounds: [
        { id: 1, name: 'Cuartos de Final', round_number: 1 },
        { id: 2, name: 'Semifinales', round_number: 2 },
        { id: 3, name: 'Final', round_number: 3 }
      ]
    };
  }

  async autoDetectType(id: string) {
    console.log('Auto-detecting type for ID:', id);
    
    try {
      // Primero intentar como evento
      const eventResponse = await this.apiService.getEvent(id).toPromise();
      if (eventResponse && eventResponse.success) {
        console.log('ID detected as event:', id);
        this.type = 'event';
        this.eventId = id;
        this.loadBracketData();
        return;
      }
    } catch (eventError) {
      console.log('Not an event, trying as tournament...');
    }
    
    try {
      // Si no es evento, intentar como torneo
      const tournamentResponse = await this.apiService.getTournament(id).toPromise();
      if (tournamentResponse && tournamentResponse.success) {
        console.log('ID detected as tournament:', id);
        this.type = 'tournament';
        this.tournamentId = id;
        this.loadBracketData();
        return;
      }
    } catch (tournamentError) {
      console.log('Not a tournament either');
    }
    
    // Si no es ni evento ni torneo
    this.error = `ID ${id} no corresponde a un evento o torneo válido`;
  }

  async loadBracketData() {
    const currentId = this.type === 'tournament' ? this.tournamentId : this.eventId;
    
    if (!currentId) {
      this.error = `ID de ${this.type === 'tournament' ? 'torneo' : 'evento'} no válido`;
      return;
    }

    this.loading = true;
    this.error = null;

    try {
      console.log(`Loading ${this.type} with ID:`, currentId);
      
      // Intentar cargar datos del backend
      try {
        const bracketResponse = this.type === 'tournament' 
          ? await this.apiService.getTournamentBracket(currentId).toPromise()
          : await this.apiService.getEventBracket(currentId).toPromise();
          
        console.log(`${this.type} data received:`, bracketResponse);

        // Para eventos, la respuesta viene directamente sin wrapper success/hasBracket
        if (this.type === 'event') {
          // La respuesta del endpoint /brackets/event/:eventId viene directamente
          if (bracketResponse && bracketResponse.hasGeneratedBracket) {
            const bracketData = bracketResponse;
            console.log('Estructura de datos del backend (evento):', bracketData);
            
            // Validar que tenemos los datos mínimos necesarios
            if (!bracketData.participants || bracketData.participants.length === 0) {
              throw new Error('No hay participantes en el evento');
            }
            
            // Los matches están en bracketData.bracket.match, no en bracketData.data.match
            if (!bracketData.bracket || !bracketData.bracket.match || bracketData.bracket.match.length === 0) {
              throw new Error('No hay matches generados para este evento');
            }
            
            this.tournament = {
              id: bracketData.event?.id || currentId,
              name: bracketData.event?.name || 'Evento',
              type: bracketData.event?.bracketType || 'single_elimination',
              participants: bracketData.participants || [],
              matches: bracketData.bracket?.match || [],
              rounds: bracketData.bracket?.round || [],
              groups: bracketData.bracket?.group || [],
              bracket: bracketData.bracket // Agregar el bracket completo para acceder a los participantes del bracket
            } as any;

            console.log('Evento procesado:', this.tournament);
            console.log('Participantes:', this.tournament?.participants);
            console.log('Matches:', this.tournament?.matches);
          } else {
            throw new Error('El evento no tiene brackets generados. Inicia el evento primero.');
          }
        } else if (bracketResponse.success && bracketResponse.hasBracket) {
          // Para torneos, mantener la lógica original
          const bracketData = bracketResponse.data;
          console.log('Estructura de datos del backend:', bracketData);
          
          // Validar que tenemos los datos mínimos necesarios
          if (!bracketData.participants || bracketData.participants.length === 0) {
            throw new Error(`No hay participantes en el ${this.type === 'tournament' ? 'torneo' : 'evento'}`);
          }
          
          if (!bracketData.matches || bracketData.matches.length === 0) {
            throw new Error(`No hay matches generados para este ${this.type === 'tournament' ? 'torneo' : 'evento'}`);
          }
          
          this.tournament = {
            id: bracketData.tournament?.id || bracketData.event?.id || currentId,
            name: bracketData.tournament?.name || bracketData.event?.name || (this.type === 'tournament' ? 'Torneo' : 'Evento'),
            type: bracketData.tournament?.type || bracketData.event?.type || 'single_elimination',
            participants: bracketData.participants || [],
            matches: bracketData.matches || [],
            rounds: bracketData.rounds || [],
            groups: bracketData.groups || []
          };

          console.log(`${this.type} procesado:`, this.tournament);
          console.log('Participantes:', this.tournament?.participants);
          console.log('Matches:', this.tournament?.matches);

          // Unirse al torneo/evento en WebSocket
          if (this.type === 'tournament') {
            this.websocketService.joinTournament(currentId);
          }
        } else {
          if (this.type === 'tournament') {
            if (!bracketResponse.success) {
              throw new Error(bracketResponse.message || `Error al obtener datos del ${this.type === 'tournament' ? 'torneo' : 'evento'}`);
            } else if (!bracketResponse.hasBracket) {
              throw new Error(`El ${this.type === 'tournament' ? 'torneo' : 'evento'} no tiene brackets generados. Inicia el ${this.type === 'tournament' ? 'torneo' : 'evento'} primero.`);
            } else {
              throw new Error('No hay datos de bracket disponibles');
            }
          } else {
            throw new Error('El evento no tiene brackets generados. Inicia el evento primero.');
          }
        }
      } catch (backendError: any) {
        console.warn('Error del backend:', backendError);
        
        // Verificar si es un error de conexión o del servidor
        if (backendError.status === 0 || backendError.name === 'HttpErrorResponse') {
          this.error = 'No se puede conectar al servidor. Verifica que el backend esté ejecutándose en el puerto 8081.';
        } else if (backendError.status === 404) {
          this.error = `${this.type === 'tournament' ? 'Torneo' : 'Evento'} no encontrado. Verifica que el ID sea correcto.`;
        } else if (backendError.status === 400) {
          this.error = backendError.error?.message || 'Error en la solicitud. El torneo puede no tener brackets generados.';
        } else {
          this.error = backendError.message || 'Error al cargar datos del torneo desde el servidor.';
        }
        return; // No usar datos de prueba en caso de error real
      }

      console.log('Iniciando bracket viewer con tournament:', this.tournament);
      // Usar setTimeout para asegurar que el DOM esté listo después del *ngIf
      setTimeout(() => {
        this.initializeBracketViewer();
      }, 100);

    } catch (error: any) {
      this.error = `Error al cargar el torneo: ${error.message}`;
      console.error('Error loading tournament:', error);
    } finally {
      this.loading = false;
    }
  }

  public async initializeBracketViewer(): Promise<void> {
    console.log('=== INICIANDO BRACKET VIEWER ===');
    console.log('Tournament:', this.tournament);
    console.log('BracketContainer:', this.bracketContainer);
    console.log('BracketContainer nativeElement:', this.bracketContainer?.nativeElement);
    
    if (!this.tournament) {
      console.log('No hay datos del torneo disponibles');
      this.error = 'No hay datos del torneo disponibles para mostrar el bracket';
      return;
    }
    
    if (!this.bracketContainer || !this.bracketContainer.nativeElement) {
      console.log('BracketContainer no está disponible en el DOM');
      // Intentar de nuevo después de un pequeño delay
      setTimeout(() => {
        if (this.bracketContainer && this.bracketContainer.nativeElement) {
          console.log('BracketContainer ahora disponible, reintentando...');
          this.initializeBracketViewer();
        } else {
          console.error('BracketContainer sigue sin estar disponible');
          this.error = 'Error: No se pudo encontrar el contenedor del bracket en la página';
        }
      }, 200);
      return;
    }

    try {
      // Limpiar el contenedor antes de renderizar
      const container = this.bracketContainer.nativeElement;
      container.innerHTML = '';

      // Verificar que BracketsViewer esté disponible
      if (typeof window === 'undefined' || !(window as any).bracketsViewer) {
        console.error('BracketsViewer no está disponible en window');
        this.error = 'La librería BracketsViewer no está cargada. Recarga la página e intenta de nuevo.';
        return;
      }
      
      console.log('BracketsViewer library is available');
      console.log('BracketsViewer methods:', Object.keys((window as any).bracketsViewer));

      // Validar datos del torneo antes de renderizar
      if (!this.tournament.participants || this.tournament.participants.length === 0) {
        this.error = 'El torneo no tiene participantes registrados';
        return;
      }

      if (!this.tournament.matches || this.tournament.matches.length === 0) {
        this.error = 'El torneo no tiene matches generados. Inicia el torneo para generar los brackets.';
        return;
      }

      // Los datos del backend necesitan mapeo de IDs de participantes
      // Obtener el stage_id de los matches para crear el stage correcto
      const stageId = this.tournament.matches.length > 0 ? this.tournament.matches[0].stage_id : 1;
      
      // El backend genera participantes del bracket que incluyen BYEs
      // Necesitamos usar los participantes del bracket, no solo los participantes reales
      const bracketParticipants = (this.tournament as any).bracket?.participant || [];
      
      // Crear un mapa de IDs reales a nombres de usuario para mostrar nombres correctos
      const realParticipantsMap = new Map<string, string>();
      this.tournament.participants.forEach(participant => {
        const displayName = participant.user?.username || participant.user?.firstName || participant.name || `Participante ${participant.id}`;
        realParticipantsMap.set(participant.id, displayName);
      });
      
      console.log('Mapa de participantes reales:', Array.from(realParticipantsMap.entries()));
      
      // Transformar participantes del bracket al formato esperado por brackets-viewer
      // La librería espera participantes con estructura { id, name }
      const formattedParticipants = bracketParticipants.map((participant: any) => {
        let displayName = participant.name || `Participante ${participant.id}`;
        
        // Si el nombre del participante del bracket contiene un ID real, usar el nombre real
        if (participant.name && participant.name.startsWith('Participante ')) {
          const realId = participant.name.replace('Participante ', '');
          if (realParticipantsMap.has(realId)) {
            displayName = realParticipantsMap.get(realId)!;
          }
        }
        
        return {
          id: participant.id, // Usar el ID del bracket (100, 101, 102, etc.)
          name: displayName
        };
      });
      
      console.log('Participantes del bracket:', bracketParticipants.slice(0, 3));
      console.log('Participantes formateados:', formattedParticipants.slice(0, 3));
      
      // Ya no necesitamos mapeo porque usamos directamente los IDs del bracket
      console.log('Total participantes en bracket:', formattedParticipants.length);
      
      // Ya no necesitamos mapear los matches porque usamos directamente los IDs del bracket
      // Los matches ya tienen los IDs correctos (100, 101, 102, etc.) que coinciden con los participantes del bracket
      const mappedMatches = this.tournament.matches;
      
      console.log('Matches sin mapeo:', mappedMatches.slice(0, 2));
      
      // Mapear el tipo de bracket desde el evento/torneo
      const bracketType = this.getBracketType();
      console.log('Tipo de bracket detectado:', bracketType);
      
      const bracketData = {
        stages: [{
          id: stageId, // Usar el stage_id que viene en los matches
          tournament_id: this.tournament?.id || this.tournamentId || 1,
          name: 'Main Stage',
          type: bracketType,
          number: 1,
          settings: {
            seedOrdering: ['natural'],
            grandFinal: bracketType === 'double_elimination' ? 'double' : 'simple'
          }
        }],
        participants: formattedParticipants, // Usar participantes formateados
        matches: mappedMatches,
        groups: (this.tournament as any).groups || [],
        rounds: this.tournament.rounds || [],
        matchGames: [] // Requerido por la API
      };

      console.log('Datos del bracket preparados:', bracketData);
      console.log('Número de participantes:', bracketData.participants.length);
      console.log('Número de matches:', bracketData.matches.length);
      console.log('Número de stages:', bracketData.stages.length);

      // Renderizar usando window.bracketsViewer.render() según documentación
      // Añadir un ID único al contenedor para el selector
      const containerId = 'bracket-container-' + Date.now();
      container.id = containerId;
      
      console.log('Contenedor para renderizar:', container);
      console.log('ID del contenedor:', containerId);
      console.log('Dimensiones del contenedor:', container.offsetWidth, 'x', container.offsetHeight);
      
      console.log('Llamando a bracketsViewer.render...');
      console.log('Datos del bracket a renderizar:', JSON.stringify(bracketData, null, 2));
      
      const renderOptions = {
        selector: `#${containerId}`,
        participantOriginPlacement: 'before',
        separatedChildCountLabel: true,
        showSlotsOrigin: false,
        showLowerBracketSlotsOrigin: false,
        highlightParticipantOnHover: true,
        onMatchClick: (match: any) => {
          this.openMatchModal(match);
        }
      };
      
      console.log('Opciones de renderizado:', renderOptions);
      
      try {
        await (window as any).bracketsViewer.render(bracketData, renderOptions);
        console.log('Bracket renderizado exitosamente');
        this.error = null; // Limpiar cualquier error previo
      } catch (renderError: any) {
        console.error('Error al renderizar el bracket:', renderError);
        
        // Proporcionar mensajes de error más específicos
        if (renderError.message.includes('No matches found')) {
          this.error = 'No se encontraron matches para el stage especificado. El torneo puede no estar iniciado correctamente.';
        } else if (renderError.message.includes('participants')) {
          this.error = 'Error en los datos de participantes. Verifica que todos los participantes estén correctamente registrados.';
        } else if (renderError.message.includes('stage')) {
          this.error = 'Error en la configuración del stage del torneo. Contacta al administrador.';
        } else {
          this.error = `Error al renderizar el bracket: ${renderError.message}`;
        }
        
        // Mostrar información de diagnóstico en la consola
        console.error('Datos que causaron el error:', {
          stageId,
          participantsCount: bracketData.participants.length,
          matchesCount: bracketData.matches.length,
          firstMatch: bracketData.matches[0],
          stages: bracketData.stages
        });
      }

    } catch (error: any) {
      console.error('Error al inicializar BracketsViewer:', error);
      this.error = `Error al inicializar el visor de brackets: ${error.message}`;
    }
  }

  // TODO: Implementar eventos interactivos con la nueva API
  // private setupInteractiveEvents() {
  //   // Evento para actualizar matches
  //   // this.viewer.onMatchClick = (match: any) => {
  //   //   this.openMatchUpdateDialog(match);
  //   // };

  //   // Evento para mostrar información de participantes
  //   // this.viewer.onParticipantClick = (participant: any) => {
  //   //   this.showParticipantInfo(participant);
  //   // };
  // }

  private openMatchUpdateDialog(match: any) {
    // Implementar diálogo para actualizar match
    const opponent1Score = prompt(`Puntuación de ${match.opponent1?.name || 'Participante 1'}:`);
    const opponent2Score = prompt(`Puntuación de ${match.opponent2?.name || 'Participante 2'}:`);

    if (opponent1Score !== null && opponent2Score !== null) {
      const score1 = parseInt(opponent1Score) || 0;
      const score2 = parseInt(opponent2Score) || 0;

      const updateData = {
        opponent1: {
          score: score1,
          result: score1 > score2 ? 'win' as const : 'loss' as const,
        },
        opponent2: {
          score: score2,
          result: score2 > score1 ? 'win' as const : 'loss' as const,
        },
      };

      this.updateMatch(match.id, updateData);
    }
  }

  // Métodos auxiliares para el bracket de respaldo
  getRounds(): number[] {
    if (!this.tournament?.matches) return [];
    const maxRound = Math.max(...this.tournament.matches.map((m: any) => m.round || 1));
    return Array.from({ length: maxRound }, (_, i) => i + 1);
  }

  getMatchesForRound(round: number): any[] {
    if (!this.tournament?.matches) return [];
    return this.tournament.matches.filter((m: any) => (m.round || 1) === round);
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'completed': return 'Completado';
      case 'in_progress': return 'En Progreso';
      case 'pending': return 'Pendiente';
      default: return 'Desconocido';
    }
  }

  getPlayerScore(score: string, playerIndex: number): string {
    if (!score) return '';
    const scores = score.split('-');
    return scores[playerIndex] || '';
  }

  private showParticipantInfo(participant: any) {
    alert(`Participante: ${participant.name}\nID: ${participant.id}`);
  }

  private async updateMatch(matchId: number, updateData: any) {
    if (!this.tournamentId) return;
    
    try {
      await this.bracketService.updateMatch(parseInt(this.tournamentId!), matchId, updateData).toPromise();
      // La actualización se manejará a través del WebSocket
    } catch (error: any) {
      this.error = `Error al actualizar match: ${error.message}`;
    }
  }

  private handleMatchUpdate(update: MatchUpdate) {
    // Recargar el bracket con los nuevos datos
    this.loadBracketData();
  }

  private handleBracketProgression(progression: any) {
    // Mostrar progreso del torneo
    console.log('Bracket progression:', progression);
    
    // Opcional: mostrar notificación de progreso
    if (progression.progress === 100) {
      alert(`¡Ronda ${progression.roundId} completada!`);
    }
  }

  private handleTournamentCompletion(completion: any) {
    alert(`¡Torneo completado! Ganador: ${completion.winner?.name || 'N/A'}`);
  }

  // Métodos públicos para control externo
  public refreshBracket() {
    this.loadBracketData();
  }

  /**
   * Obtiene el tipo de bracket correcto basado en el evento/torneo
   */
  private getBracketType(): string {
    if (!this.tournament) {
      return 'single_elimination';
    }

    // Para eventos, el tipo viene en tournament.type que es el bracketType del evento
    if (this.type === 'event') {
      const eventType = this.tournament.type;
      console.log('Tipo de evento desde backend:', eventType);
      
      // Mapear desde el enum de Prisma al formato de brackets-viewer
      switch (eventType) {
        case 'DOUBLE_ELIMINATION':
        case 'double_elimination':
          return 'double_elimination';
        case 'ROUND_ROBIN':
        case 'round_robin':
          return 'round_robin';
        case 'SWISS':
        case 'swiss':
          return 'swiss';
        case 'SINGLE_ELIMINATION':
        case 'single_elimination':
        default:
          return 'single_elimination';
      }
    }

    // Para torneos, usar la lógica existente
    return this.tournament.type || 'single_elimination';
  }

  public setTournament(tournamentId: string) {
     this.setTournamentId(tournamentId);
   }

   setTournamentId(tournamentId: string) {
    if (this.tournamentId !== tournamentId) {
      // Desconectar del torneo anterior
      if (this.tournamentId) {
        this.websocketService.leaveTournament(this.tournamentId);
      }
      // Establecer nuevo ID
      this.tournamentId = tournamentId;
      this.type = 'tournament';
      // Cargar nuevo torneo
      this.loadBracketData();
    }
  }

  public setEvent(eventId: string) {
    if (this.eventId !== eventId) {
      // Desconectar del torneo anterior si existe
      if (this.tournamentId) {
        this.websocketService.leaveTournament(this.tournamentId);
      }
      // Establecer nuevo ID
      this.eventId = eventId;
      this.type = 'event';
      // Cargar nuevo evento
      this.loadBracketData();
    }
  }

  // Métodos para el modal de resultados
  openMatchModal(match: any) {
    // Permitir editar si ambos oponentes existen y el match no está completado
    const hasOpponents = !!match.opponent1?.id && !!match.opponent2?.id;
    const isCompleted = Number(match.status) === 4 || String(match.status).toUpperCase() === 'COMPLETED';

    if (hasOpponents && !isCompleted) {
      // Crear el objeto matchData en el formato que espera el modal
      this.selectedMatch = {
        matchId: match.id,
        stageId: match.stage_id,
        opponent1: {
          id: match.opponent1?.id || 0,
          name: this.getParticipantName(match.opponent1?.id),
          score: match.opponent1?.score || 0
        },
        opponent2: {
          id: match.opponent2?.id || 0,
          name: this.getParticipantName(match.opponent2?.id),
          score: match.opponent2?.score || 0
        }
      };
      this.showMatchModal = true;
    } else {
      alert('Este match no está disponible para editar. Verifica que ambos oponentes estén asignados y que el match no esté completado.');
    }
  }

  closeMatchModal() {
    this.showMatchModal = false;
    this.selectedMatch = null;
  }

  async onMatchResultSaved(result: any) {
    console.log('[BRACKET DEBUG] onMatchResultSaved called with result:', result);
    console.log('[BRACKET DEBUG] selectedMatch:', this.selectedMatch);
    console.log('[BRACKET DEBUG] tournament:', this.tournament);
    
    try {
      if (!this.selectedMatch || !this.tournament) {
        console.log('[BRACKET DEBUG] Missing selectedMatch or tournament');
        throw new Error('No hay match seleccionado o datos del torneo');
      }

      // Encontrar el stage_id del match
      const stageId = this.selectedMatch.stageId;
      const matchId = this.selectedMatch.matchId;

      console.log('[BRACKET DEBUG] Calling API with stageId:', stageId, 'matchId:', matchId, 'result:', result);

      // Llamar al API para actualizar el match
      const response = await this.apiService.updateMatch(stageId, matchId, result).toPromise();
      
      console.log('[BRACKET DEBUG] API response:', response);
      
      // Cerrar el modal
      this.closeMatchModal();
      
      // Recargar el bracket para mostrar los cambios
      console.log('[BRACKET DEBUG] Reloading bracket data');
      this.loadBracketData();
      
      // Mostrar mensaje de éxito
      alert('Resultado guardado exitosamente!');
      
    } catch (error) {
      console.error('[BRACKET DEBUG] Error al guardar resultado:', error);
      alert('Error al guardar el resultado. Por favor intenta de nuevo.');
    }
  }

  // Método para obtener el nombre del participante
  getParticipantName(participantId: any): string {
    if (!this.tournament || !participantId) {
      return 'TBD';
    }
    
    const participant = this.tournament.participants.find(p => p.id === participantId);
    return participant ? participant.name : 'TBD';
  }
}
