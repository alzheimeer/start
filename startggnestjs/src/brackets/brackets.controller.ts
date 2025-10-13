import { 
  Controller, 
  Post, 
  Get, 
  Put, 
  Delete,
  Body, 
  Param, 
  ParseIntPipe,
  HttpStatus,
  HttpCode,
  BadRequestException
} from '@nestjs/common';
import { BracketsService, CreateBracketDto, UpdateMatchDto } from './brackets.service';

@Controller('brackets')
export class BracketsController {
  constructor(private readonly bracketsService: BracketsService) {}

  /**
   * Crear un nuevo bracket/torneo
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createBracket(@Body() createBracketDto: CreateBracketDto) {
    return await this.bracketsService.createBracket(createBracketDto);
  }

  /**
   * Crear un nuevo bracket para un torneo específico
   */
  @Post(':tournamentId')
  @HttpCode(HttpStatus.CREATED)
  async createBracketForTournament(
    @Param('tournamentId') tournamentId: string,
    @Body() createBracketDto: CreateBracketDto
  ) {
    return await this.bracketsService.createBracket(createBracketDto, tournamentId);
  }

  /**
   * Obtener información completa de un torneo
   */
  @Get(':tournamentId')
  async getTournament(@Param('tournamentId') tournamentId: string) {
    return await this.bracketsService.getTournamentByStringId(tournamentId);
  }

  /**
   * Obtener información completa de un evento
   */
  @Get('event/:eventId')
  async getEvent(@Param('eventId') eventId: string) {
    return await this.bracketsService.getEventByStringId(eventId);
  }

  /**
   * Obtener información de torneo por ID string (Prisma)
   */
  @Get('tournament/:tournamentId')
  async getTournamentByStringId(@Param('tournamentId') tournamentId: string) {
    return await this.bracketsService.getTournamentByStringId(tournamentId);
  }

  /**
   * Obtener información de evento por ID string (Prisma)
   */
  @Get('event-data/:eventId')
  async getEventByStringId(@Param('eventId') eventId: string) {
    return await this.bracketsService.getEventByStringId(eventId);
  }

  /**
   * Obtener datos del bracket para visualización (torneo)
   */
  @Get(':tournamentId/bracket-data')
  async getBracketData(@Param('tournamentId') tournamentId: string) {
    return await this.bracketsService.getBracketDataByStringId(tournamentId);
  }

  /**
   * Obtener datos del bracket para visualización (evento)
   */
  @Get('event/:eventId/bracket-data')
  async getEventBracketData(@Param('eventId') eventId: string) {
    return await this.bracketsService.getBracketDataByStringId(eventId);
  }

  /**
   * Sincronizar datos del bracket (JSON/in-memory) hacia Prisma (BD) - torneo
   */
  @Post(':tournamentId/sync')
  @HttpCode(HttpStatus.OK)
  async syncBracket(
    @Param('tournamentId') tournamentId: string,
    @Body() body: { eventId?: string }
  ) {
    return await this.bracketsService.syncBracketToPrisma(tournamentId, body?.eventId);
  }

  /**
   * Sincronizar datos del bracket (JSON/in-memory) hacia Prisma (BD) - evento
   */
  @Post('event/:eventId/sync')
  @HttpCode(HttpStatus.OK)
  async syncEventBracket(
    @Param('eventId') eventId: string,
    @Body() body: { tournamentId?: string }
  ) {
    return await this.bracketsService.syncBracketToPrisma(eventId, body?.tournamentId);
  }

  /**
   * Obtener todos los matches de un torneo
   */
  @Get(':tournamentId/matches')
  async getMatches(@Param('tournamentId') tournamentId: string) {
    return await this.bracketsService.getMatchesByStringId(tournamentId);
  }

  /**
   * Obtener todos los matches de un evento
   */
  @Get('event/:eventId/matches')
  async getEventMatches(@Param('eventId') eventId: string) {
    return await this.bracketsService.getMatchesByStringId(eventId);
  }

  /**
   * Obtener estadísticas del torneo
   */
  @Get(':tournamentId/stats')
  async getTournamentStats(@Param('tournamentId') tournamentId: string) {
    return await this.bracketsService.getTournamentStatsByStringId(tournamentId);
  }

  /**
   * Obtener estadísticas del evento
   */
  @Get('event/:eventId/stats')
  async getEventStats(@Param('eventId') eventId: string) {
    return await this.bracketsService.getTournamentStatsByStringId(eventId);
  }

  /**
   * Actualizar resultado de un match
   */
  @Put(':stageId/matches/:matchId')
  async updateMatch(
    @Param('stageId', ParseIntPipe) stageId: number,
    @Param('matchId', ParseIntPipe) matchId: number,
    @Body() updateMatchDto: UpdateMatchDto
  ) {
    return await this.bracketsService.updateMatch(stageId, matchId, updateMatchDto);
  }

  /**
   * Resetear un torneo (eliminar todos los resultados)
   */
  @Delete(':tournamentId/reset')
  async resetTournament(@Param('tournamentId') tournamentId: string) {
    return await this.bracketsService.resetTournamentByStringId(tournamentId);
  }

  /**
   * Generar bracket automáticamente para un torneo
   */
  @Post('generate')
  @HttpCode(HttpStatus.CREATED)
  async generateBracket(@Body() generateBracketDto: { tournamentId: string; type?: string }) {
    try {
      console.log('=== CONTROLLER generateBracket ===');
      console.log('Request body:', generateBracketDto);

      // Obtener participantes del torneo
      const tournamentData = await this.bracketsService.getTournamentByStringId(generateBracketDto.tournamentId);
      console.log('Tournament data retrieved:', tournamentData);
      
      if (!tournamentData.success || !tournamentData.tournament) {
        console.log('ERROR: Torneo no encontrado');
        throw new BadRequestException('Torneo no encontrado');
      }

      const participants = tournamentData.tournament.participants || [];
      console.log('Participants found:', participants.length);
      
      const result = await this.bracketsService.generateTournamentBracket(
        generateBracketDto.tournamentId,
        participants,
        generateBracketDto.type || 'single_elimination'
      );
      
      console.log('=== CONTROLLER generateBracket SUCCESS ===');
      return result;
    } catch (error) {
      console.log('=== CONTROLLER generateBracket ERROR ===');
      console.log('Error:', error);
      throw new BadRequestException(`Error al crear bracket: ${error.message}`);
    }
  }

  /**
   * Generar bracket automáticamente para un evento
   */
  @Post('generate-event')
  @HttpCode(HttpStatus.CREATED)
  async generateEventBracket(@Body() generateBracketDto: { eventId: string; type?: string }) {
    try {
      console.log('=== CONTROLLER generateEventBracket ===');
      console.log('Request body:', generateBracketDto);

      // Obtener participantes del evento
      const eventData = await this.bracketsService.getEventByStringId(generateBracketDto.eventId);
      console.log('Event data retrieved:', eventData);
      
      if (!eventData.success || !eventData.event) {
        console.log('ERROR: Evento no encontrado');
        throw new BadRequestException('Evento no encontrado');
      }

      const participants = eventData.event.participants || [];
      console.log('Participants found:', participants.length);
      
      // Usar el bracketType del evento si no se especifica un tipo
      const bracketType = generateBracketDto.type || eventData.event.bracketType || 'single_elimination';
      console.log('Using bracket type:', bracketType);
      
      const result = await this.bracketsService.generateEventBracket(
        generateBracketDto.eventId,
        participants,
        bracketType
      );
      
      console.log('=== CONTROLLER generateEventBracket SUCCESS ===');
      return result;
    } catch (error) {
      console.log('=== CONTROLLER generateEventBracket ERROR ===');
      console.log('Error:', error);
      throw new BadRequestException(`Error al crear bracket: ${error.message}`);
    }
  }
}
