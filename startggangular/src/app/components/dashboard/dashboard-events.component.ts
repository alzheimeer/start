import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EventsComponent } from '../events/events.component';
import { EventDetailComponent } from '../events/event-detail.component';
import { BracketViewerComponent } from '../bracket-viewer/bracket-viewer';

@Component({
  selector: 'app-dashboard-events',
  standalone: true,
  imports: [CommonModule, EventsComponent, EventDetailComponent, BracketViewerComponent],
  template: `
    <div class="dashboard-events-wrapper">
      <div *ngIf="!showEventDetail() && !showBracketView() && !showTournamentBracket(); else detailView">
        <app-events (viewEventDetails)="onViewEventDetails($event)"></app-events>
      </div>
      
      <ng-template #detailView>
        <div *ngIf="showEventDetail() && !showBracketView() && !showTournamentBracket(); else bracketView" class="event-detail-wrapper">
          <div class="detail-header">
            <button (click)="backToEvents()" class="btn btn-outline">
              ← Volver a Eventos
            </button>
          </div>
          <app-event-detail 
            [eventId]="selectedEventId() || undefined"
            (viewBracketDetails)="onViewBracketDetails($event)">
          </app-event-detail>
        </div>
        
        <ng-template #bracketView>
          <div *ngIf="showBracketView() && !showTournamentBracket(); else tournamentBracketView" class="bracket-detail-wrapper">
            <div class="detail-header">
              <button (click)="backFromBracket()" class="btn btn-outline">
                ← Volver a Detalles del Evento
              </button>
            </div>
            <app-bracket-viewer 
              [eventId]="selectedBracketEventId() || undefined"
              type="event"
              [interactive]="true">
            </app-bracket-viewer>
          </div>
          
          <ng-template #tournamentBracketView>
            <div class="bracket-detail-wrapper">
              <div class="detail-header">
                <button (click)="backToEvents()" class="btn btn-outline">
                  ← Volver a Eventos
                </button>
              </div>
              <app-bracket-viewer 
                [tournamentId]="selectedTournamentId() || undefined"
                type="tournament"
                [interactive]="true">
              </app-bracket-viewer>
            </div>
          </ng-template>
        </ng-template>
      </ng-template>
    </div>
  `,
  styles: [`
    .dashboard-events-wrapper {
      padding: 0;
      margin: 0;
    }
    
    .dashboard-events-wrapper ::ng-deep .events-container {
      min-height: auto;
      background: transparent;
    }
    
    .dashboard-events-wrapper ::ng-deep .events-header {
      background: transparent;
      color: #333;
      padding: 20px 0;
    }
    
    .dashboard-events-wrapper ::ng-deep .events-header h1 {
      color: #333;
    }
    
    .dashboard-events-wrapper ::ng-deep .events-header p {
      color: #666;
    }
    
    .dashboard-events-wrapper ::ng-deep .events-main {
      padding: 20px 0;
    }

    .event-detail-wrapper {
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }

    .detail-header {
      padding: 20px;
      border-bottom: 1px solid #e5e7eb;
      background: #f9fafb;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 500;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
      cursor: pointer;
      border: none;
    }

    .btn-outline {
      background: white;
      color: #6b7280;
      border: 1px solid #d1d5db;
    }

    .btn-outline:hover {
      background: #f9fafb;
      color: #374151;
    }
  `]
})
export class DashboardEventsComponent implements OnInit, OnDestroy {
  selectedEventId = signal<string | null>(null);
  showEventDetail = signal<boolean>(false);
  selectedBracketEventId = signal<string | null>(null);
  selectedTournamentId = signal<string | null>(null);
  showBracketView = signal<boolean>(false);
  showTournamentBracket = signal<boolean>(false);

  private subscriptions: Subscription[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    // Suscribirse a los queryParams para manejar navegación automática
    const queryParamsSub = this.route.queryParams.subscribe(params => {
      const eventId = params['eventId'];
      const tournamentId = params['tournamentId'];
      const showBracket = params['showBracket'];

      if (tournamentId && showBracket === 'true') {
        // Mostrar bracket del torneo directamente
        this.selectedTournamentId.set(tournamentId);
        this.showTournamentBracket.set(true);
        this.showEventDetail.set(false);
        this.showBracketView.set(false);
      } else if (eventId) {
        if (showBracket === 'true') {
          // Mostrar bracket del evento directamente
          this.selectedBracketEventId.set(eventId);
          this.showBracketView.set(true);
          this.showEventDetail.set(false);
          this.showTournamentBracket.set(false);
        } else {
          // Mostrar detalles del evento
          this.selectedEventId.set(eventId);
          this.showEventDetail.set(true);
          this.showBracketView.set(false);
          this.showTournamentBracket.set(false);
        }
      } else {
        // No hay eventId ni tournamentId, mostrar lista de eventos
        this.backToEvents();
      }
    });

    this.subscriptions.push(queryParamsSub);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  onViewEventDetails(eventId: string) {
    this.selectedEventId.set(eventId);
    this.showEventDetail.set(true);
  }

  onViewBracketDetails(eventId: string) {
    this.selectedBracketEventId.set(eventId);
    this.showBracketView.set(true);
  }

  backToEvents() {
    this.showEventDetail.set(false);
    this.selectedEventId.set(null);
    this.showBracketView.set(false);
    this.selectedBracketEventId.set(null);
    this.showTournamentBracket.set(false);
    this.selectedTournamentId.set(null);
    
    // Limpiar queryParams de la URL
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {}
    });
  }

  backFromBracket() {
    this.showBracketView.set(false);
    this.selectedBracketEventId.set(null);
    
    // Volver a mostrar detalles del evento (mantener eventId, quitar showBracket)
    const currentEventId = this.selectedEventId();
    if (currentEventId) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { eventId: currentEventId }
      });
    }
  }
}