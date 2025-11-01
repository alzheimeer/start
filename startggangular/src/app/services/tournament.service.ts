import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Tournament {
  id: string;
  name: string;
  game: string;
  status: 'active' | 'upcoming' | 'registration' | 'completed';
  participants: number;
  maxParticipants: number;
  startDate: string;
  endDate?: string;
  registrationDeadline?: string;
  description?: string;
  prize?: string;
  organizer?: string;
  image?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TournamentService {
  private apiUrl = `${environment.apiUrl}/tournaments`;
  private tournamentsSubject = new BehaviorSubject<Tournament[]>([]);
  public tournaments$ = this.tournamentsSubject.asObservable();

  // Mock data for demonstration
  private mockTournaments: Tournament[] = [
    {
      id: '1',
      name: 'Copa Starg.gg League of Legends',
      game: 'League of Legends',
      status: 'active',
      participants: 32,
      maxParticipants: 64,
      startDate: '2024-01-15T10:00:00Z',
      endDate: '2024-01-20T18:00:00Z',
      description: 'Torneo oficial de League of Legends con premios en efectivo',
      prize: '$5,000 USD',
      organizer: 'Starg.gg',
      image: 'assets/images/lol-tournament.jpg'
    },
    {
      id: '2',
      name: 'Valorant Champions Series',
      game: 'Valorant',
      status: 'upcoming',
      participants: 16,
      maxParticipants: 32,
      startDate: '2024-01-25T14:00:00Z',
      registrationDeadline: '2024-01-22T23:59:59Z',
      description: 'Competencia de Valorant para equipos profesionales',
      prize: '$3,000 USD',
      organizer: 'Starg.gg',
      image: 'assets/images/valorant-tournament.jpg'
    },
    {
      id: '3',
      name: 'CS2 Open Tournament',
      game: 'Counter-Strike 2',
      status: 'registration',
      participants: 8,
      maxParticipants: 16,
      startDate: '2024-02-01T16:00:00Z',
      registrationDeadline: '2024-01-28T23:59:59Z',
      description: 'Torneo abierto de Counter-Strike 2 para todos los niveles',
      prize: '$1,500 USD',
      organizer: 'Starg.gg',
      image: 'assets/images/cs2-tournament.jpg'
    },
    {
      id: '4',
      name: 'Rocket League Championship',
      game: 'Rocket League',
      status: 'active',
      participants: 24,
      maxParticipants: 32,
      startDate: '2024-01-18T12:00:00Z',
      endDate: '2024-01-22T20:00:00Z',
      description: 'Campeonato de Rocket League con equipos de 3 jugadores',
      prize: '$2,000 USD',
      organizer: 'Starg.gg',
      image: 'assets/images/rl-tournament.jpg'
    }
  ];

  constructor(private http: HttpClient) {
    // Initialize with mock data
    this.tournamentsSubject.next(this.mockTournaments);
  }

  getAllTournaments(): Observable<Tournament[]> {
    // In a real app, this would make an HTTP request
    // return this.http.get<Tournament[]>(this.apiUrl);
    return this.tournaments$;
  }

  getActiveTournaments(): Observable<Tournament[]> {
    return new Observable(observer => {
      this.tournaments$.subscribe(tournaments => {
        const active = tournaments.filter(t => t.status === 'active');
        observer.next(active);
      });
    });
  }

  getUpcomingTournaments(): Observable<Tournament[]> {
    return new Observable(observer => {
      this.tournaments$.subscribe(tournaments => {
        const upcoming = tournaments.filter(t => t.status === 'upcoming');
        observer.next(upcoming);
      });
    });
  }

  getRegistrationOpenTournaments(): Observable<Tournament[]> {
    return new Observable(observer => {
      this.tournaments$.subscribe(tournaments => {
        const registration = tournaments.filter(t => t.status === 'registration');
        observer.next(registration);
      });
    });
  }

  getTournamentById(id: string): Observable<Tournament | undefined> {
    return new Observable(observer => {
      this.tournaments$.subscribe(tournaments => {
        const tournament = tournaments.find(t => t.id === id);
        observer.next(tournament);
      });
    });
  }

  getTimeRemaining(dateString: string): string {
    const targetDate = new Date(dateString);
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();

    if (diff <= 0) {
      return 'Finalizado';
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `${days}d ${hours}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }

  getStatusText(status: Tournament['status']): string {
    const statusMap = {
      'active': 'En Curso',
      'upcoming': 'Próximamente',
      'registration': 'Inscripciones Abiertas',
      'completed': 'Finalizado'
    };
    return statusMap[status] || status;
  }

  getStatusColor(status: Tournament['status']): string {
    const colorMap = {
      'active': 'text-green-500',
      'upcoming': 'text-blue-500',
      'registration': 'text-yellow-500',
      'completed': 'text-gray-500'
    };
    return colorMap[status] || 'text-gray-500';
  }
}