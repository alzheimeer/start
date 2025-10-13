import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event, EventStatus } from '@prisma/client';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async create(createEventDto: CreateEventDto, userId: string): Promise<Event> {
    // Verificar que el torneo existe y que el usuario es el organizador
    const tournament = await this.prisma.tournament.findUnique({
      where: { id: createEventDto.tournamentId }
    });

    if (!tournament) {
      throw new NotFoundException('Torneo no encontrado');
    }

    if (tournament.organizerId !== userId) {
      throw new ForbiddenException('Solo el organizador del torneo puede crear eventos');
    }

    // Validar fechas
    const startDate = new Date(createEventDto.startDate);
    const registrationDeadline = createEventDto.registrationDeadline ? new Date(createEventDto.registrationDeadline) : null;
    
    // Validar que la fecha límite de registro sea posterior al inicio del evento
    if (registrationDeadline && registrationDeadline >= startDate) {
      throw new BadRequestException('La fecha límite de registro debe ser anterior a la fecha de inicio del evento');
    }

    // Verificar que las fechas del evento estén dentro del rango del torneo
    if (startDate < tournament.startDate) {
      throw new BadRequestException('El evento no puede comenzar antes que el torneo');
    }

    if (tournament.endDate && startDate > tournament.endDate) {
      throw new BadRequestException('El evento no puede comenzar después que termine el torneo');
    }

    // Verificar que el slug sea único dentro del torneo
    const existingEvent = await this.prisma.event.findFirst({
      where: {
        slug: createEventDto.slug,
        tournamentId: createEventDto.tournamentId
      }
    });

    if (existingEvent) {
      throw new BadRequestException('Ya existe un evento con ese slug en este torneo');
    }

    return this.prisma.event.create({
      data: {
        ...createEventDto,
        startDate: new Date(createEventDto.startDate),
        registrationDeadline: registrationDeadline,
      },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
          }
        },
        _count: {
          select: {
            participants: true
          }
        }
      }
    });
  }

  async findAll(tournamentId?: string) {
    const where: any = {};
    
    if (tournamentId) {
      where.tournamentId = tournamentId;
    }

    return this.prisma.event.findMany({
      where,
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
            organizer: {
              select: {
                id: true,
                username: true,
              }
            }
          }
        },
        _count: {
          select: {
            participants: true
          }
        }
      },
      orderBy: {
        startDate: 'asc'
      }
    });
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
            organizer: {
              select: {
                id: true,
                username: true,
              }
            }
          }
        },
        participants: {
          include: {
            participant: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            participants: true
          }
        }
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    return event;
  }

  /**
   * Obtener el bracket del evento desde Prisma (fases/grupos/sets)
   */
  async getEventBracket(id: string) {
    try {
      const event = await this.prisma.event.findUnique({
        where: { id },
        include: {
          phases: {
            include: {
              groups: {
                include: {
                  sets: true,
                },
              },
            },
          },
        },
      });

      if (!event) {
        throw new NotFoundException(`Evento con ID ${id} no encontrado`);
      }

      return event.phases;
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al obtener el bracket del evento: ' + error.message);
    }
  }

  /**
   * Obtener todos los sets del evento (con relación a PhaseGroup)
   */
  async getEventSets(id: string) {
    try {
      const event = await this.prisma.event.findUnique({
        where: { id },
        include: {
          phases: {
            include: {
              groups: {
                include: {
                  sets: true,
                },
              },
            },
          },
        },
      });

      if (!event) {
        throw new NotFoundException(`Evento con ID ${id} no encontrado`);
      }

      // Aplanar sets de todos los grupos
      const sets = event.phases.flatMap((p) => p.groups.flatMap((g) => g.sets));
      return sets;
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException('Error al obtener los sets del evento: ' + error.message);
    }
  }

  async findBySlug(tournamentSlug: string, eventSlug: string): Promise<Event> {
    const event = await this.prisma.event.findFirst({
      where: {
        slug: eventSlug,
        tournament: {
          slug: tournamentSlug
        }
      },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
            organizer: {
              select: {
                id: true,
                username: true,
              }
            }
          }
        },
        participants: {
          include: {
            participant: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            participants: true
          }
        }
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto, userId: string): Promise<Event> {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        tournament: true
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    if (event.tournament.organizerId !== userId) {
      throw new ForbiddenException('Solo el organizador del torneo puede actualizar este evento');
    }

    // Validar fechas si se están actualizando
    if (updateEventDto.startDate || updateEventDto.registrationDeadline) {
      const startDate = updateEventDto.startDate ? new Date(updateEventDto.startDate) : event.startDate;
      const registrationDeadline = updateEventDto.registrationDeadline ? new Date(updateEventDto.registrationDeadline) : event.registrationDeadline;
      
      if (registrationDeadline && registrationDeadline >= startDate) {
        throw new BadRequestException('La fecha límite de registro debe ser anterior a la fecha de inicio del evento');
      }
    }

    const updateData: any = { ...updateEventDto };
    
    if (updateEventDto.startDate) {
      updateData.startDate = new Date(updateEventDto.startDate);
    }
    
    if (updateEventDto.registrationDeadline) {
      updateData.registrationDeadline = new Date(updateEventDto.registrationDeadline);
    }

    return this.prisma.event.update({
      where: { id },
      data: updateData,
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
            slug: true,
          }
        },
        _count: {
          select: {
            participants: true
          }
        }
      }
    });
  }

  async remove(id: string, userId: string): Promise<void> {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        tournament: true
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    if (event.tournament.organizerId !== userId) {
      throw new ForbiddenException('Solo el organizador del torneo puede eliminar este evento');
    }

    // No permitir eliminar eventos que ya han comenzado
    if (event.status === EventStatus.ACTIVE || event.status === EventStatus.COMPLETED) {
      throw new BadRequestException('No se puede eliminar un evento que ya ha comenzado o terminado');
    }

    await this.prisma.event.delete({
      where: { id }
    });
  }

  async getEventsByTournament(tournamentId: string, userId?: string) {
    const events = await this.prisma.event.findMany({
      where: { tournamentId },
      include: {
        _count: {
          select: {
            participants: true
          }
        },
        participants: userId ? {
          include: {
            participant: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                  }
                }
              }
            }
          }
        } : false
      },
      orderBy: {
        startDate: 'asc'
      }
    });

    // Si se proporciona userId, agregar información de participación
    if (userId) {
      return events.map(event => ({
        ...event,
        isUserParticipating: event.participants?.some((p: any) => 
          p.participant?.user?.id === userId
        ) || false
      }));
    }

    return events;
  }

  async attendEvent(eventId: string, userId: string) {
    // Verificar que el evento existe
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        tournament: true,
        _count: {
          select: {
            participants: true
          }
        }
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    // Verificar que el evento está disponible para registro (basado en el estado)
    if (event.status !== 'UPCOMING') {
      throw new BadRequestException('El registro para este evento no está disponible');
    }

    // Verificar fechas de registro (usar fechas del torneo padre)
    const now = new Date();
    if (event.tournament.registrationStart && now < event.tournament.registrationStart) {
      throw new BadRequestException('El registro para este evento aún no ha comenzado');
    }

    if (event.tournament.registrationEnd && now > event.tournament.registrationEnd) {
      throw new BadRequestException('El registro para este evento ha terminado');
    }

    // Verificar límite de participantes
    if (event.maxEntrants && event._count.participants >= event.maxEntrants) {
      throw new BadRequestException('El evento ha alcanzado el límite máximo de participantes');
    }

    // Verificar que el usuario esté registrado en el torneo
    const tournamentParticipant = await this.prisma.tournamentParticipant.findUnique({
      where: {
        userId_tournamentId: {
          userId,
          tournamentId: event.tournamentId
        }
      }
    });

    if (!tournamentParticipant) {
      throw new BadRequestException('Debes estar registrado en el torneo para participar en este evento');
    }

    // Verificar que el usuario no esté ya registrado en el evento
    const existingParticipant = await this.prisma.eventParticipant.findUnique({
      where: {
        participantId_eventId: {
          participantId: tournamentParticipant.id,
          eventId
        }
      }
    });

    if (existingParticipant) {
      throw new BadRequestException('Ya estás registrado en este evento');
    }

    // Registrar al usuario en el evento
    const participant = await this.prisma.eventParticipant.create({
      data: {
        participantId: tournamentParticipant.id,
        eventId
      },
      include: {
        participant: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true
              }
            }
          }
        },
        event: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    return participant;
  }

  async unattendEvent(eventId: string, userId: string) {
    // Verificar que el evento existe
    const event = await this.prisma.event.findUnique({
      where: { id: eventId }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    // Obtener el participante del torneo
    const tournamentParticipant = await this.prisma.tournamentParticipant.findUnique({
      where: {
        userId_tournamentId: {
          userId,
          tournamentId: event.tournamentId
        }
      }
    });

    if (!tournamentParticipant) {
      throw new BadRequestException('No estás registrado en el torneo');
    }

    // Verificar que el usuario está registrado en el evento
    const participant = await this.prisma.eventParticipant.findUnique({
      where: {
        participantId_eventId: {
          participantId: tournamentParticipant.id,
          eventId
        }
      }
    });

    if (!participant) {
      throw new BadRequestException('No estás registrado en este evento');
    }

    // Verificar que el evento no ha comenzado
    if (event.status !== 'UPCOMING') {
      throw new BadRequestException('No puedes cancelar tu asistencia a un evento que ya ha comenzado o terminado');
    }

    // Eliminar la participación
    await this.prisma.eventParticipant.delete({
      where: {
        participantId_eventId: {
          participantId: tournamentParticipant.id,
          eventId
        }
      }
    });
  }

  async startEvent(eventId: string, userId: string) {
    // Verificar que el evento existe
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        tournament: true,
        participants: {
          include: {
            participant: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    // Verificar que el usuario es el organizador del torneo
    if (event.tournament.organizerId !== userId) {
      throw new ForbiddenException('Solo el organizador del torneo puede iniciar el evento');
    }

    // Verificar que el evento no ha sido iniciado
    if (event.status === 'ACTIVE' || event.status === 'COMPLETED') {
      throw new BadRequestException('El evento ya ha sido iniciado o completado');
    }

    // Verificar que hay suficientes participantes
    if (event.participants.length < 2) {
      throw new BadRequestException('Se necesitan al menos 2 participantes para iniciar el evento');
    }

    // Actualizar el estado del evento
    const updatedEvent = await this.prisma.event.update({
      where: { id: eventId },
      data: {
        status: 'ACTIVE'
      },
      include: {
        tournament: true,
        participants: {
          include: {
            participant: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    return updatedEvent;
  }

  async generateEventBracket(eventId: string, userId: string) {
    // Verificar que el evento existe
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        tournament: {
          include: {
            organizer: true
          }
        },
        participants: {
          include: {
            participant: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    if (!event) {
      throw new NotFoundException('Evento no encontrado');
    }

    // Verificar que el usuario es el organizador del torneo
    if (event.tournament.organizerId !== userId) {
      throw new ForbiddenException('Solo el organizador del torneo puede generar el bracket');
    }

    // Verificar que el evento esté activo
    if (event.status !== 'ACTIVE') {
      throw new BadRequestException('El evento debe estar activo para generar el bracket');
    }

    // Verificar que hay suficientes participantes
    if (event.participants.length < 2) {
      throw new BadRequestException('Se necesitan al menos 2 participantes para generar el bracket');
    }

    // Preparar datos de participantes para el bracket
    const participantsData = event.participants.map(p => ({
      id: p.participant.id,
      name: p.participant.user.username || `User ${p.participant.user.id}`,
      username: p.participant.user.username,
      user: p.participant.user
    }));

    // Generar el bracket basado en el tipo de evento
    const bracketResult = this.generateBracket(participantsData, event.bracketType);

    return {
      bracket: bracketResult.bracket,
      type: bracketResult.type,
      participantCount: bracketResult.participantCount
    };
  }

  private generateBracket(participants: any[], bracketType: string) {
    const participantCount = participants.length;
    
    // Calcular el número de rondas necesarias
    const rounds = Math.ceil(Math.log2(participantCount));
    
    // Generar bracket de eliminación simple
    const bracket = {
      rounds: [],
      participants: participants
    };

    // Primera ronda
    const firstRoundMatches = [];
    for (let i = 0; i < participantCount; i += 2) {
      if (i + 1 < participantCount) {
        firstRoundMatches.push({
          id: `match-${i/2 + 1}`,
          player1: participants[i],
          player2: participants[i + 1],
          winner: null,
          round: 1
        });
      } else {
        // Bye para el último participante si es impar
        firstRoundMatches.push({
          id: `match-${i/2 + 1}`,
          player1: participants[i],
          player2: null,
          winner: participants[i],
          round: 1
        });
      }
    }

    bracket.rounds.push({
      round: 1,
      matches: firstRoundMatches
    });

    // Generar rondas subsecuentes
    for (let round = 2; round <= rounds; round++) {
      const matches = [];
      const previousMatches = bracket.rounds[round - 2].matches;
      
      for (let i = 0; i < previousMatches.length; i += 2) {
        if (i + 1 < previousMatches.length) {
          matches.push({
            id: `match-${round}-${i/2 + 1}`,
            player1: null, // Se llenará con el ganador del match anterior
            player2: null, // Se llenará con el ganador del match anterior
            winner: null,
            round: round,
            dependsOn: [previousMatches[i].id, previousMatches[i + 1].id]
          });
        } else if (previousMatches.length % 2 === 1) {
          // Bye automático si hay número impar de matches
          matches.push({
            id: `match-${round}-${i/2 + 1}`,
            player1: null,
            player2: null,
            winner: null,
            round: round,
            dependsOn: [previousMatches[i].id]
          });
        }
      }
      
      if (matches.length > 0) {
        bracket.rounds.push({
          round: round,
          matches: matches
        });
      }
    }

    return {
      bracket: bracket,
      type: bracketType,
      participantCount: participantCount
    };
  }

}