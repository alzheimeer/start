import { Injectable, BadRequestException, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { BracketsManager } from 'brackets-manager';
import { JsonDatabase } from 'brackets-json-db';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import { PrismaService } from '../common/prisma/prisma.service';

// Extensión para String para generar hash codes
declare global {
  interface String {
    hashCode(): number;
  }
}

String.prototype.hashCode = function(): number {
  let hash = 0;
  if (this.length === 0) return hash;
  for (let i = 0; i < this.length; i++) {
    const char = this.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
};

export interface CreateBracketDto {
  name: string;
  type: 'single_elimination' | 'double_elimination' | 'round_robin';
  participants: string[];
  seeding?: 'natural' | 'reverse' | 'half_shift' | 'reverse_half_shift' | 'pair_flip' | 'inner_outer' | 'random';
  settings?: {
    seedOrdering?: string[];
    balanceByes?: boolean;
    grandFinal?: 'simple' | 'double';
    skipFirstRound?: boolean;
    matchesChildCount?: number;
  };
}

export interface UpdateMatchDto {
  opponent1?: {
    score?: number;
    result?: 'win' | 'loss';
  };
  opponent2?: {
    score?: number;
    result?: 'win' | 'loss';
  };
}

@Injectable()
export class BracketsService {
  private manager: BracketsManager;

  constructor(
    @Inject(forwardRef(() => WebsocketGateway))
    private readonly websocketGateway: WebsocketGateway,
    private readonly prisma: PrismaService,
  ) {
    // Inicializar brackets-manager con base de datos en memoria
    const storage = new JsonDatabase();
    this.manager = new BracketsManager(storage);
  }

  /**
   * Crear un nuevo bracket/stage
   */
  async createBracket(createBracketDto: CreateBracketDto, tournamentId?: string) {
    try {
      console.log('=== INICIO createBracket ===');
      console.log('createBracketDto recibido:', JSON.stringify(createBracketDto, null, 2));
      console.log('tournamentId:', tournamentId);

      const { name, type, participants, seeding = 'natural', settings = {} } = createBracketDto;

      console.log('Datos extraídos:');
      console.log('- name:', name);
      console.log('- type:', type);
      console.log('- participants:', participants);
      console.log('- participants type:', typeof participants);
      console.log('- participants length:', participants?.length);
      console.log('- seeding:', seeding);
      console.log('- settings:', settings);

      if (participants.length < 2) {
        throw new BadRequestException('Se requieren al menos 2 participantes');
      }

      // Verificar que todos los participantes sean strings válidos
      console.log('Verificando participantes:');
      participants.forEach((p, index) => {
        console.log(`Participante ${index}: "${p}" (tipo: ${typeof p}, válido: ${typeof p === 'string' && p.trim().length > 0})`);
      });

      // Aplicar seeding a los participantes
      let seedingParticipants = participants;
      if (seeding === 'random') {
        // Para seeding aleatorio, mezclamos los participantes
        seedingParticipants = [...participants].sort(() => Math.random() - 0.5);
        console.log('Participantes mezclados aleatoriamente:', seedingParticipants);
      } else if (seeding !== 'natural') {
        // Aplicar otras estrategias de seeding
        seedingParticipants = this.applySeedingStrategy(participants, seeding);
        console.log(`Participantes con seeding ${seeding}:`, seedingParticipants);
      }

      // Configuración del stage según el tipo
      // Usar un ID numérico simple para brackets-manager (no el ID de Prisma)
      const numericTournamentId = tournamentId ? Math.abs(tournamentId.hashCode()) : Date.now();
      
      let stageConfig: any = {
        tournamentId: numericTournamentId,
        name,
        type,
        seeding: seedingParticipants, // Los participantes ya procesados con seeding
        settings: {
          seedOrdering: ['natural'], // Siempre natural porque ya aplicamos el seeding a los participantes
          balanceByes: settings.balanceByes ?? true,
          ...settings
        }
      };

      // Configuraciones específicas por tipo de bracket
      switch (type) {
        case 'single_elimination':
          stageConfig.settings.skipFirstRound = settings.skipFirstRound ?? false;
          break;
        case 'double_elimination':
          stageConfig.settings.grandFinal = settings.grandFinal ?? 'double';
          break;
        case 'round_robin':
          stageConfig.settings.matchesChildCount = settings.matchesChildCount ?? 1;
          break;
      }

      console.log('=== CONFIGURACIÓN FINAL DEL STAGE ===');
      console.log(JSON.stringify(stageConfig, null, 2));

      console.log('=== LLAMANDO A manager.create.stage ===');
      console.log('Manager disponible:', !!this.manager);
      console.log('Manager.create disponible:', !!this.manager?.create);
      console.log('Manager.create.stage disponible:', !!this.manager?.create?.stage);

      // Crear el stage usando la API correcta
      const stage = await this.manager.create.stage(stageConfig);

      console.log('=== STAGE CREADO EXITOSAMENTE ===');
      console.log('Stage resultado:', stage);

      // Sincronizar con Prisma si se proporciona tournamentId
      if (tournamentId) {
        try {
          console.log('=== SINCRONIZANDO CON PRISMA (TORNEO) ===');
          await this.syncBracketToPrisma(tournamentId);
          console.log('Sincronización con Prisma completada exitosamente');
        } catch (syncError) {
          console.error('Error en sincronización con Prisma:', syncError.message);
          // No fallar la creación del bracket si falla la sincronización
        }
      }

      // Emitir notificación de stage creado
      this.websocketGateway.emitTournamentCreated({
        id: stage.id,
        name,
        type,
        participants,
      });

      return {
        success: true,
        stage,
        message: `Bracket ${type} creado exitosamente con ${participants.length} participantes`
      };

    } catch (error) {
      console.error('=== ERROR EN createBracket ===');
      console.error('Error completo:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('Error name:', error.name);
      throw new BadRequestException(`Error al crear bracket: ${error.message}`);
    }
  }

  /**
   * Verificar progresión del bracket y emitir notificaciones
   */
  private async checkBracketProgression(stageId: number): Promise<void> {
    try {
      console.log(`[DEBUG] Checking bracket progression for stage ${stageId}`);
      
      // Usar storage directamente para obtener datos
      const matches = await this.manager.storage.select('match', { stage_id: stageId });
      const rounds = await this.manager.storage.select('round', { stage_id: stageId });
      
      console.log(`[DEBUG] Found ${matches.length} matches and ${rounds.length} rounds`);
      
      // Ordenar rondas por número
      const sortedRounds = rounds.sort((a, b) => a.number - b.number);
      
      for (const round of sortedRounds) {
        const roundMatches = matches.filter(match => match.round_id === round.id);
        const completedMatches = roundMatches.filter(match => 
          match.status === 3 // Status 3 = completed
        );
        
        console.log(`[DEBUG] Round ${round.number}: ${completedMatches.length}/${roundMatches.length} matches completed`);
        
        // Emitir progresión del bracket
        this.websocketGateway.emitBracketProgression({
          tournamentId: stageId,
          roundId: Number(round.id),
          completedMatches: completedMatches.length,
          totalMatches: roundMatches.length,
        });
        
        // Verificar si el torneo está completo
        if (completedMatches.length === roundMatches.length && round.number === sortedRounds.length) {
          const finalMatch = completedMatches.find(match => match.round_id === round.id);
          if (finalMatch) {
            const winner = finalMatch.opponent1?.score > finalMatch.opponent2?.score 
              ? finalMatch.opponent1 
              : finalMatch.opponent2;
            
            this.websocketGateway.emitTournamentCompleted(stageId, winner);
          }
        }
      }
      
      // brackets-manager debería manejar automáticamente el avance de participantes
      // cuando se actualiza un match con resultado. No necesitamos intervención manual.
      console.log(`[DEBUG] Bracket progression check completed for stage ${stageId}`);
      
    } catch (error) {
      console.error('Error checking bracket progression:', error);
    }
  }

  /**
   * Obtener información completa de un torneo
   */
  async getTournament(stageId: number) {
    try {
      // Usar storage directamente para obtener datos
      const stages = await this.manager.storage.select('stage', { id: stageId });
      if (!stages || stages.length === 0) {
        throw new NotFoundException(`Stage con ID ${stageId} no encontrado`);
      }

      const stage = stages[0];
      const groups = await this.manager.storage.select('group', { stage_id: stageId });
      const rounds = await this.manager.storage.select('round', { stage_id: stageId });
      const matches = await this.manager.storage.select('match', { stage_id: stageId });
      const participants = await this.manager.storage.select('participant', { tournament_id: stage.tournament_id });

      return {
        stage,
        groups,
        rounds,
        matches,
        participants
      };
    } catch (error) {
      throw new NotFoundException(`Error al obtener torneo: ${error.message}`);
    }
  }

  /**
   * Obtener información de bracket por ID de torneo string (Prisma)
   */
  async getTournamentByStringId(tournamentId: string) {
    return this.getBracketData(tournamentId, 'tournament');
  }

  /**
   * Obtener información de bracket por ID de evento string (Prisma)
   */
  async getEventByStringId(eventId: string) {
    return this.getBracketData(eventId, 'event');
  }

  /**
   * Método genérico para obtener información de bracket (torneo o evento)
   */
  private async getBracketData(id: string, type: 'tournament' | 'event') {
    try {
      let entity;
      let participants;

      if (type === 'tournament') {
        // Buscar el torneo en la base de datos
        entity = await this.prisma.tournament.findUnique({
          where: { id },
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    firstName: true,
                    lastName: true,
                  }
                }
              }
            }
          }
        });

        if (!entity) {
          throw new BadRequestException('Torneo no encontrado');
        }

        participants = entity.participants;
      } else {
        // Buscar el evento en la base de datos
        entity = await this.prisma.event.findUnique({
          where: { id },
          include: {
            participants: {
              include: {
                participant: {
                  include: {
                    user: {
                      select: {
                        id: true,
                        username: true,
                        firstName: true,
                        lastName: true,
                      }
                    }
                  }
                }
              }
            }
          }
        });

        if (!entity) {
          throw new BadRequestException('Evento no encontrado');
        }

        // Para eventos, los participantes están anidados
        participants = entity.participants.map(ep => ({
          id: ep.participant.id,
          userId: ep.participant.userId,
          seed: ep.seed,
          user: ep.participant.user
        }));
      }

      // Intentar obtener el bracket del manager si existe
      let bracketData = null;
      try {
        // Generar el ID numérico usando el hash del id
        const numericId = Math.abs(id.hashCode());
        console.log(`[DEBUG] Looking for bracket with numeric ID: ${numericId} for ${type}: ${id}`);
        
        // Buscar el stage que corresponde a este torneo/evento
        const stages = await this.manager.storage.select('stage', { tournament_id: numericId });
        if (stages && stages.length > 0) {
          const stageId = stages[0].id;
          console.log(`[DEBUG] Found stage with ID: ${stageId}`);
          bracketData = await this.manager.get.tournamentData(numericId);
        }
      } catch (error) {
        console.log(`[DEBUG] No bracket found for ${type} ${id}:`, error.message);
        // Si no existe bracket en el manager, devolver solo la información de la entidad
      }

      return {
        success: true,
        [type]: entity,
        tournament: entity, // Mantener compatibilidad hacia atrás
        bracket: bracketData,
        hasGeneratedBracket: !!bracketData,
        participants
      };
    } catch (error) {
      throw new BadRequestException(`Error al obtener información del ${type}: ${error.message}`);
    }
  }

  /**
   * Obtener todos los matches de un stage
   */
  async getMatches(stageId: number) {
    try {
      const matches = await this.manager.storage.select('match', { stage_id: stageId });
      return matches;
    } catch (error) {
      throw new NotFoundException(`Error al obtener matches: ${error.message}`);
    }
  }

  /**
   * Actualizar resultado de un match
   */
  async updateMatch(stageId: number, matchId: number, updateData: UpdateMatchDto): Promise<any> {
    try {
      console.log(`[DEBUG] Updating match ${matchId} with data:`, JSON.stringify(updateData, null, 2));
      
      // Determinar si el match debe marcarse como completado
      const hasResults = updateData.opponent1?.score !== undefined && updateData.opponent2?.score !== undefined;
      
      // Actualizar el match usando la API correcta
      const updatePayload: any = {
        id: matchId,
        opponent1: updateData.opponent1 ? {
          score: updateData.opponent1.score,
          result: updateData.opponent1.result
        } : undefined,
        opponent2: updateData.opponent2 ? {
          score: updateData.opponent2.score,
          result: updateData.opponent2.result
        } : undefined,
      };
      
      // Si tenemos resultados, marcar como completado
      if (hasResults) {
        updatePayload.status = 3; // Status 3 = completed en brackets-manager
        console.log(`[DEBUG] Setting match ${matchId} status to completed (3)`);
      }
      
      console.log(`[DEBUG] Update payload:`, JSON.stringify(updatePayload, null, 2));
      
      await this.manager.update.match(updatePayload);

      // Obtener el match actualizado
      const updatedMatches = await this.manager.storage.select('match', { id: matchId });
      const updatedMatch = updatedMatches[0];
      
      console.log(`[DEBUG] Match ${matchId} updated successfully. New status:`, updatedMatch.status);
      
      // Emitir notificación WebSocket
      this.websocketGateway.emitMatchUpdate({
        tournamentId: stageId,
        matchId,
        opponent1: updateData.opponent1,
        opponent2: updateData.opponent2,
      });

      // Verificar progresión del bracket
      await this.checkBracketProgression(stageId);
      
      return {
        success: true,
        match: updatedMatch,
        message: 'Match actualizado exitosamente',
      };
    } catch (error) {
      console.error(`[DEBUG] Error updating match ${matchId}:`, error);
      this.websocketGateway.emitError(stageId, `Error al actualizar match: ${error.message}`);
      throw new BadRequestException(`Error al actualizar match: ${error.message}`);
    }
  }

  /**
   * Obtener bracket en formato para visualización por stageId
   */
  async getBracketDataByStageId(stageId: number) {
    try {
      const stageData = await this.getTournament(stageId);
      
      // Formatear datos para brackets-viewer
      const bracketData = {
        stage: stageData.stage,
        groups: stageData.groups,
        rounds: stageData.rounds,
        matches: stageData.matches,
        participants: stageData.participants
      };

      return bracketData;
    } catch (error) {
      throw new NotFoundException(`Error al obtener datos del bracket: ${error.message}`);
    }
  }

  /**
   * Resetear un stage
   */
  async resetTournament(stageId: number) {
    try {
      // Usar la API de reset para resetear los resultados del stage
      await this.manager.reset.matchResults(stageId);

      return {
        success: true,
        message: `Stage ${stageId} reseteado exitosamente`
      };
    } catch (error) {
      throw new NotFoundException(`Error al resetear stage: ${error.message}`);
    }
  }

  /**
   * Aplicar estrategia de seeding a los participantes
   */
  private applySeedingStrategy(participants: string[], seeding: string): string[] {
    switch (seeding) {
      case 'reverse':
        return [...participants].reverse();
      case 'half_shift':
        const half = Math.floor(participants.length / 2);
        return [
          ...participants.slice(half),
          ...participants.slice(0, half)
        ];
      case 'reverse_half_shift':
        const halfReverse = Math.floor(participants.length / 2);
        return [
          ...participants.slice(halfReverse).reverse(),
          ...participants.slice(0, halfReverse).reverse()
        ];
      case 'pair_flip':
        const paired = [];
        for (let i = 0; i < participants.length; i += 2) {
          if (i + 1 < participants.length) {
            paired.push(participants[i + 1], participants[i]);
          } else {
            paired.push(participants[i]);
          }
        }
        return paired;
      case 'inner_outer':
        const result = [];
        let left = 0;
        let right = participants.length - 1;
        let toLeft = true;
        
        while (left <= right) {
          if (toLeft) {
            result.push(participants[left++]);
          } else {
            result.push(participants[right--]);
          }
          toLeft = !toLeft;
        }
        return result;
      case 'natural':
      default:
        return [...participants];
    }
  }

  /**
   * Obtener estadísticas del stage
   */
  async getTournamentStats(stageId: number) {
    try {
      const stageData = await this.getTournament(stageId);
      const matches = stageData.matches;
      
      const completedMatches = matches.filter(match => 
        match.opponent1?.score !== null && match.opponent2?.score !== null
      );
      
      const pendingMatches = matches.filter(match => 
        match.opponent1?.score === null || match.opponent2?.score === null
      );

      const participantStats = stageData.participants.map(participant => {
        const participantMatches = matches.filter(match => 
          match.opponent1?.id === participant.id || match.opponent2?.id === participant.id
        );
        
        const wins = participantMatches.filter(match => {
          if (match.opponent1?.id === participant.id) {
            return match.opponent1?.result === 'win';
          }
          return match.opponent2?.result === 'win';
        }).length;

        const losses = participantMatches.filter(match => {
          if (match.opponent1?.id === participant.id) {
            return match.opponent1?.result === 'loss';
          }
          return match.opponent2?.result === 'loss';
        }).length;

        return {
          participant: participant.name,
          matches_played: participantMatches.length,
          wins,
          losses,
          win_rate: participantMatches.length > 0 ? (wins / participantMatches.length) * 100 : 0
        };
      });

      return {
        stage_info: {
          name: stageData.stage.name,
          type: stageData.stage.type,
          total_participants: stageData.participants.length,
          total_matches: matches.length,
          completed_matches: completedMatches.length,
          pending_matches: pendingMatches.length,
          progress: matches.length > 0 ? (completedMatches.length / matches.length) * 100 : 0
        },
        participant_stats: participantStats
      };
    } catch (error) {
      throw new NotFoundException(`Error al obtener estadísticas: ${error.message}`);
    }
  }

  /**
   * Generar bracket automáticamente para un torneo específico
   */
  /**
   * Generar bracket para torneo
   */
  async generateTournamentBracket(tournamentId: string, participants: any[], tournamentType: string = 'single_elimination') {
    return this.generateBracket(tournamentId, participants, tournamentType, 'tournament');
  }

  /**
   * Generar bracket para evento
   */
  async generateEventBracket(eventId: string, participants: any[], eventType: string = 'single_elimination') {
    return this.generateBracket(eventId, participants, eventType, 'event');
  }

  /**
   * Método genérico para generar brackets (torneos o eventos)
   */
  private async generateBracket(id: string, participants: any[], type: string = 'single_elimination', entityType: 'tournament' | 'event') {
    try {
      console.log(`=== INICIO generate${entityType.charAt(0).toUpperCase() + entityType.slice(1)}Bracket ===`);
      console.log(`${entityType}Id:`, id);
      console.log('participants:', JSON.stringify(participants, null, 2));
      console.log('type:', type);

      // Limpiar storage existente para evitar duplicados
      console.log('Limpiando storage existente...');
      const storage = new JsonDatabase();
      this.manager = new BracketsManager(storage);
      
      // Eliminar stages antiguos del mismo evento/torneo
      const tournamentId = Math.abs(id.hashCode());
      console.log(`Eliminando stages antiguos para tournament_id: ${tournamentId}`);
      
      try {
        // Primero obtener todos los stages existentes para este tournament_id
        const existingStages = await this.manager.storage.select('stage', { tournament_id: tournamentId });
        console.log(`Encontrados ${existingStages.length} stages antiguos para eliminar`);
        
        // Eliminar en orden: matches -> rounds -> groups -> participants -> stages
        for (const stage of existingStages) {
          console.log(`Eliminando stage ${stage.id} (${stage.type})`);
          
          // 1. Eliminar matches del stage
          const matches = await this.manager.storage.select('match', { stage_id: stage.id });
          console.log(`  - Eliminando ${matches.length} matches`);
          for (const match of matches) {
            await this.manager.storage.delete('match', { id: match.id });
          }
          
          // 2. Eliminar rounds del stage
          const rounds = await this.manager.storage.select('round', { stage_id: stage.id });
          console.log(`  - Eliminando ${rounds.length} rounds`);
          for (const round of rounds) {
            await this.manager.storage.delete('round', { id: round.id });
          }
          
          // 3. Eliminar groups del stage
          const groups = await this.manager.storage.select('group', { stage_id: stage.id });
          console.log(`  - Eliminando ${groups.length} groups`);
          for (const group of groups) {
            await this.manager.storage.delete('group', { id: group.id });
          }
          
          // 4. Finalmente eliminar el stage
          await this.manager.storage.delete('stage', { id: stage.id });
          console.log(`  - Stage ${stage.id} eliminado`);
        }
        
        // 5. Eliminar participants del tournament (después de eliminar todos los stages)
        const participants = await this.manager.storage.select('participant', { tournament_id: tournamentId });
        console.log(`Eliminando ${participants.length} participants del tournament`);
        for (const participant of participants) {
          await this.manager.storage.delete('participant', { id: participant.id });
        }
        
        console.log('Stages antiguos eliminados exitosamente');
      } catch (cleanupError) {
        console.warn('Error limpiando stages antiguos:', cleanupError.message);
        // Continuar con la generación aunque falle la limpieza
      }
      
      console.log('Storage limpiado y manager reinicializado');

      // Validar que participants no sea undefined o null
      if (!participants || !Array.isArray(participants)) {
        console.log('ERROR: Lista de participantes no válida');
        throw new BadRequestException('Lista de participantes no válida');
      }

      if (participants.length < 2) {
        console.log('ERROR: Menos de 2 participantes');
        throw new BadRequestException('Se requieren al menos 2 participantes para generar un bracket');
      }

      // Preparar lista de participantes
      console.log('Participantes originales:', JSON.stringify(participants, null, 2));
      
      const participantNames = participants.map((p, index) => {
        let name = '';
        
        // Verificar si tiene estructura de evento (p.participant.user) o torneo (p.user)
        const user = p.participant?.user || p.user;
        
        if (user?.username) {
          name = user.username;
        } else if (user?.firstName || user?.lastName) {
          name = `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
        } else if (p.name) {
          name = p.name;
        } else {
          name = `Participante ${p.id || index + 1}`;
        }
        
        // Asegurar que el nombre no esté vacío
        if (!name || name.trim() === '') {
          name = `Participante ${p.id || index + 1}`;
        }
        
        console.log(`Participante ${index}: ${name} (estructura: ${user ? 'user encontrado' : 'user no encontrado'})`);
        return name;
      });
      
      console.log('Nombres de participantes finales:', participantNames);

      // Ajustar número de participantes a potencia de 2
      const originalCount = participantNames.length;
      const nextPowerOfTwo = Math.pow(2, Math.ceil(Math.log2(originalCount)));
      
      console.log(`Participantes originales: ${originalCount}, ajustando a potencia de 2: ${nextPowerOfTwo}`);
      
      // Agregar participantes "BYE" si es necesario
      const adjustedParticipants = [...participantNames];
      while (adjustedParticipants.length < nextPowerOfTwo) {
        adjustedParticipants.push(`BYE ${adjustedParticipants.length - originalCount + 1}`);
      }
      
      console.log('Participantes ajustados:', adjustedParticipants);

      // Configuración del bracket según el tipo
      let bracketType: 'single_elimination' | 'double_elimination' | 'round_robin' = 'single_elimination';
      let settings: any = {
        balanceByes: true,
        seedOrdering: ['natural']
      };

      // Determinar tipo de bracket basado en el formato
      const normalizedType = type.toLowerCase().replace('_', '_');
      switch (normalizedType) {
        case 'single_elimination':
          bracketType = 'single_elimination';
          settings.skipFirstRound = false;
          break;
        case 'double_elimination':
          bracketType = 'double_elimination';
          settings.grandFinal = 'double';
          break;
        case 'round_robin':
          bracketType = 'round_robin';
          break;
        default:
          // Fallback basado en número de participantes si el formato no es reconocido
          if (participants.length <= 8) {
            bracketType = 'single_elimination';
            settings.skipFirstRound = false;
          } else if (participants.length <= 16) {
            bracketType = 'double_elimination';
            settings.grandFinal = 'double';
          } else {
            bracketType = 'single_elimination';
          }
      }

      // Crear el bracket
      const bracketData: CreateBracketDto = {
        name: `Bracket Principal - ${entityType.charAt(0).toUpperCase() + entityType.slice(1)} ${id}`,
        type: bracketType,
        participants: adjustedParticipants, // Usar participantes ajustados
        seeding: 'natural',
        settings
      };

      console.log('Creando bracket con datos:', JSON.stringify(bracketData, null, 2));
      const result = await this.createBracket(bracketData, id);
      console.log('Bracket creado exitosamente:', result);

      // Sincronizar con Prisma después de crear el bracket
      try {
        console.log(`=== SINCRONIZANDO CON PRISMA (${entityType.toUpperCase()}) ===`);
        if (entityType === 'event') {
          await this.syncBracketToPrisma(id, id); // Para eventos, usar eventId como segundo parámetro
        } else {
          await this.syncBracketToPrisma(id); // Para torneos, solo usar tournamentId
        }
        console.log('Sincronización con Prisma completada exitosamente');
      } catch (syncError) {
        console.error('Error en sincronización con Prisma:', syncError.message);
        // No fallar la creación del bracket si falla la sincronización
      }

      // Emitir notificación de bracket generado
      this.websocketGateway.emitTournamentCreated({
        id: parseInt(id),
        name: bracketData.name,
        type: bracketType,
        participants: adjustedParticipants, // Usar participantes ajustados
        auto_generated: true
      });

      console.log(`=== FIN generate${entityType.charAt(0).toUpperCase() + entityType.slice(1)}Bracket EXITOSO ===`);
      return {
        success: true,
        message: `Bracket ${bracketType} generado automáticamente con ${originalCount} participantes (ajustado a ${adjustedParticipants.length})`,
        bracket: result.stage,
        type: bracketType,
        participantCount: adjustedParticipants.length,
        originalParticipantCount: originalCount
      };

    } catch (error) {
      console.log(`=== ERROR en generate${entityType.charAt(0).toUpperCase() + entityType.slice(1)}Bracket ===`);
      console.log('Error completo:', error);
      console.log('Error message:', error.message);
      console.log('Error stack:', error.stack);
      throw new BadRequestException(`Error al generar bracket automático: ${error.message}`);
    }
  }

  /**
   * Obtener datos del bracket por ID de torneo string
   */
  async getBracketDataByStringId(tournamentId: string) {
    try {
      const numericTournamentId = Math.abs(tournamentId.hashCode());
      
      // Buscar el stage que corresponde a este torneo
      const stages = await this.manager.storage.select('stage', { tournament_id: numericTournamentId });
      if (!stages || stages.length === 0) {
        throw new BadRequestException('No se encontró bracket para este torneo');
      }
      
      const stageId = Number(stages[0].id);
      return await this.getBracketDataByStageId(stageId);
    } catch (error) {
      throw new BadRequestException(`Error al obtener datos del bracket: ${error.message}`);
    }
  }

  /**
   * Obtener matches por ID de torneo string
   */
  async getMatchesByStringId(tournamentId: string) {
    try {
      const numericTournamentId = Math.abs(tournamentId.hashCode());
      
      // Buscar el stage que corresponde a este torneo
      const stages = await this.manager.storage.select('stage', { tournament_id: numericTournamentId });
      if (!stages || stages.length === 0) {
        throw new BadRequestException('No se encontró bracket para este torneo');
      }
      
      const stageId = Number(stages[0].id);
      return await this.getMatches(stageId);
    } catch (error) {
      throw new BadRequestException(`Error al obtener matches: ${error.message}`);
    }
  }

  /**
   * Obtener estadísticas por ID de torneo string
   */
  async getTournamentStatsByStringId(tournamentId: string) {
    try {
      const numericTournamentId = Math.abs(tournamentId.hashCode());
      
      // Buscar el stage que corresponde a este torneo
      const stages = await this.manager.storage.select('stage', { tournament_id: numericTournamentId });
      if (!stages || stages.length === 0) {
        throw new BadRequestException('No se encontró bracket para este torneo');
      }
      
      const stageId = Number(stages[0].id);
      return await this.getTournamentStats(stageId);
    } catch (error) {
      throw new BadRequestException(`Error al obtener estadísticas: ${error.message}`);
    }
  }

  /**
   * Resetear torneo por ID de torneo string
   */
  async resetTournamentByStringId(tournamentId: string) {
    try {
      const numericTournamentId = Math.abs(tournamentId.hashCode());
      
      // Buscar el stage que corresponde a este torneo
      const stages = await this.manager.storage.select('stage', { tournament_id: numericTournamentId });
      if (!stages || stages.length === 0) {
        throw new BadRequestException('No se encontró bracket para este torneo');
      }
      
      const stageId = Number(stages[0].id);
      return await this.resetTournament(stageId);
    } catch (error) {
      throw new BadRequestException(`Error al resetear torneo: ${error.message}`);
    }
  }

  /**
   * Sincronizar el bracket (almacenado en brackets-manager/JSON) hacia Prisma (Postgres)
   * Crea Phase, PhaseGroup, Match y Set para el torneo/evento indicado.
   * Si se proporciona eventId, sincroniza directamente con ese evento.
   * Si no, busca el primer evento del torneo o crea uno por defecto.
   */
  async syncBracketToPrisma(entityId: string, eventId?: string) {
    try {
      console.log('=== INICIO syncBracketToPrisma ===');
      console.log('entityId:', entityId);
      console.log('eventId:', eventId);

      let tournament = null;
      let targetEventId = eventId;

      // Si se proporciona eventId, obtener el evento directamente
      if (eventId) {
        const event = await this.prisma.event.findUnique({
          where: { id: eventId },
          include: {
            tournament: {
              include: {
                participants: {
                  include: {
                    user: true,
                  },
                },
              },
            },
            participants: {
              include: {
                participant: {
                  include: {
                    user: true,
                  }
                }
              },
            },
          },
        });

        if (!event) {
          throw new BadRequestException('Evento no encontrado');
        }

        tournament = event.tournament;
        targetEventId = event.id;
        console.log('Sincronizando para evento específico:', targetEventId);
      } else {
        // Obtener torneo con eventos y participantes (incluye usuario)
        tournament = await this.prisma.tournament.findUnique({
          where: { id: entityId },
          include: {
            events: true,
            participants: {
              include: {
                user: true,
              },
            },
          },
        });

        if (!tournament) {
          throw new BadRequestException('Torneo no encontrado');
        }

        // Determinar el evento destino
        if (!targetEventId) {
          targetEventId = tournament.events?.[0]?.id;
        }
        if (!targetEventId) {
          // Crear un evento por defecto si no existe ninguno
          const newEvent = await this.prisma.event.create({
            data: {
              name: `Evento automático de ${tournament.name}`,
              slug: `auto-${tournament.slug}-${Date.now()}`,
              game: tournament.game,
              format: tournament.format,
              type: tournament.type,
              status: 'ACTIVE',
              bracketType: 'SINGLE_ELIMINATION',
              startDate: tournament.startDate,
              registrationDeadline: tournament.endDate,
              tournamentId: tournament.id,
            },
          });
          targetEventId = newEvent.id;
        }
        console.log('Sincronizando para torneo:', entityId, 'evento:', targetEventId);
      }

      // 2) Buscar datos en brackets-manager usando el ID correcto
      const numericId = Math.abs(entityId.hashCode());
      console.log('Buscando stage con tournament_id:', numericId);
      
      const stages = await this.manager.storage.select('stage', { tournament_id: numericId });
      if (!stages || stages.length === 0) {
        throw new BadRequestException('No se encontró un stage/bracket para sincronizar');
      }
      const stage = stages[0];
      console.log('Stage encontrado:', stage);

      const groups = await this.manager.storage.select('group', { stage_id: stage.id });
      const rounds = await this.manager.storage.select('round', { stage_id: stage.id });
      const matches = await this.manager.storage.select('match', { stage_id: stage.id });
      const bmParticipants = await this.manager.storage.select('participant', { tournament_id: stage.tournament_id });

      console.log('Datos del bracket:');
      console.log('- Groups:', groups.length);
      console.log('- Rounds:', rounds.length);
      console.log('- Matches:', matches.length);
      console.log('- Participants:', bmParticipants.length);

      // 4) Crear la Phase principal
      const phase = await this.prisma.phase.create({
        data: {
          name: stage.name || 'Main Bracket',
          type: 'BRACKET',
          order: 1,
          bracketType: stage.type?.toUpperCase() === 'DOUBLE_ELIMINATION' ? 'DOUBLE_ELIMINATION' : (stage.type?.toUpperCase() === 'ROUND_ROBIN' ? 'ROUND_ROBIN' : 'SINGLE_ELIMINATION'),
          numSeeds: bmParticipants?.length || null,
          status: 'ACTIVE',
          eventId: targetEventId,
        },
      });

      console.log('Phase creada:', phase.id);

      // 5) Crear PhaseGroups por cada grupo del stage
      const pgIdByGroupId = new Map<number, string>();
      for (const group of groups) {
        const pg = await this.prisma.phaseGroup.create({
          data: {
            name: `Grupo ${Number(group.number ?? group.id)}`,
            order: Number(group.number ?? 1),
            status: 'ACTIVE',
            phaseId: phase.id,
          },
        });
        pgIdByGroupId.set(Number(group.id), pg.id);
      }

      // 6) Construir un mapa de nombre -> userId para participantes
      //   brackets-manager guarda participantes con "name"; los mapeamos al User del participantes del torneo
      const nameToUserId = new Map<string, string>();
      for (const tp of tournament.participants) {
        const u = tp.user;
        const username = (u?.username || '').trim();
        const fullName = `${u?.firstName || ''} ${u?.lastName || ''}`.trim();
        if (username) nameToUserId.set(username.toLowerCase(), u.id);
        if (fullName) nameToUserId.set(fullName.toLowerCase(), u.id);
      }
      // También agregar los nombres tal como están en bmParticipants
      for (const p of bmParticipants) {
        const nm = (p.name || '').trim();
        if (nm && !nameToUserId.has(nm.toLowerCase())) {
          // buscar coincidencia por username o nombre completo
          const found = tournament.participants.find(tp => {
            const u = tp.user;
            return (u?.username && u.username.toLowerCase() === nm.toLowerCase()) ||
                   ((`${u?.firstName || ''} ${u?.lastName || ''}`.trim().toLowerCase()) === nm.toLowerCase());
          });
          if (found?.user?.id) {
            nameToUserId.set(nm.toLowerCase(), found.user.id);
          }
        }
      }

      // 7) Crear Matches y Sets a partir de los matches de brackets-manager
      // Crear un índice de rondas por id para obtener el número de ronda
      const roundNumberById = new Map<number, number>();
      for (const r of rounds) {
        roundNumberById.set(Number(r.id), Number(r.number ?? 1));
      }

      for (const m of matches) {
        const groupId = Number(m.group_id);
        const phaseGroupId = pgIdByGroupId.get(groupId);
        if (!phaseGroupId) {
          // Si no encontramos el grupo, continuar
          continue;
        }

        const roundNum = roundNumberById.get(Number(m.round_id)) || 1;

        // Determinar jugadores por nombre
        const opp1Id = m.opponent1?.id;
        const opp2Id = m.opponent2?.id;
        const opp1 = opp1Id ? bmParticipants.find(p => Number(p.id) === Number(opp1Id)) : undefined;
        const opp2 = opp2Id ? bmParticipants.find(p => Number(p.id) === Number(opp2Id)) : undefined;
        const p1Name = (opp1?.name || '').trim().toLowerCase();
        const p2Name = (opp2?.name || '').trim().toLowerCase();
        const player1Id = p1Name ? nameToUserId.get(p1Name) : undefined;
        const player2Id = p2Name ? nameToUserId.get(p2Name) : undefined;

        // Si no tenemos player1, intentar usar player2 como player1 para no romper constraint
        const finalPlayer1Id = player1Id || player2Id;
        const finalPlayer2Id = player1Id ? player2Id : undefined; // si p1 faltaba, queda match con un solo jugador
        if (!finalPlayer1Id) {
          // No podemos crear un match sin player1; saltar
          continue;
        }

        // Mapear estado
        const isCompleted = Number(m.status) === 3;
        const matchStatus = isCompleted ? 'COMPLETED' : 'PENDING';

        // Crear Match en el Event
        const match = await this.prisma.match.create({
          data: {
            identifier: `G${groupId}-R${roundNum}-M${Number(m.id)}`,
            round: roundNum,
            status: matchStatus as any,
            winnerId: undefined, // se calcula abajo
            eventId: targetEventId,
            player1Id: finalPlayer1Id,
            player2Id: finalPlayer2Id,
          },
        });

        // Calcular ganador si completed y tenemos ambos scores
        let winnerId: string | undefined = undefined;
        const s1 = m.opponent1?.score ?? null;
        const s2 = m.opponent2?.score ?? null;
        if (isCompleted && s1 !== null && s2 !== null && finalPlayer2Id) {
          if (Number(s1) > Number(s2)) winnerId = player1Id || finalPlayer1Id;
          else if (Number(s2) > Number(s1)) winnerId = finalPlayer2Id;
        }
        if (winnerId) {
          await this.prisma.match.update({
            where: { id: match.id },
            data: { winnerId },
          });
        }

        // Crear Set asociado al Match y PhaseGroup
        await this.prisma.set.create({
          data: {
            setNumber: 1,
            player1Score: s1 !== null ? Number(s1) : 0,
            player2Score: s2 !== null ? Number(s2) : 0,
            status: isCompleted ? 'COMPLETED' : 'PENDING',
            winnerId,
            matchId: match.id,
            phaseGroupId,
            player1Id: finalPlayer1Id,
            player2Id: finalPlayer2Id,
          },
        });
      }

      return {
        success: true,
        message: 'Bracket sincronizado a Prisma exitosamente',
        eventId: targetEventId,
        phaseId: phase.id,
        groupsCreated: groups.length,
        matchesCreated: matches.length,
      };
    } catch (error) {
      throw new BadRequestException(`Error al sincronizar bracket: ${error.message}`);
    }
  }
}
