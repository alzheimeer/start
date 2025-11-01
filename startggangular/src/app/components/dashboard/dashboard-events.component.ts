import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventsComponent } from '../events/events.component';
import { EventDetailComponent } from '../events/event-detail.component';

@Component({
  selector: 'app-dashboard-events',
  standalone: true,
  imports: [CommonModule, EventsComponent, EventDetailComponent],
  template: `
    <div class="dashboard-events-wrapper">
      <div *ngIf="!showEventDetail(); else eventDetailView">
        <app-events (viewEventDetails)="onViewEventDetails($event)"></app-events>
      </div>
      
      <ng-template #eventDetailView>
        <div class="event-detail-wrapper">
          <div class="detail-header">
            <button (click)="backToEvents()" class="btn btn-outline">
              ← Volver a Eventos
            </button>
          </div>
          <app-event-detail [eventId]="selectedEventId() || undefined"></app-event-detail>
        </div>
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
export class DashboardEventsComponent {
  selectedEventId = signal<string | null>(null);
  showEventDetail = signal<boolean>(false);

  onViewEventDetails(eventId: string) {
    this.selectedEventId.set(eventId);
    this.showEventDetail.set(true);
  }

  backToEvents() {
    this.showEventDetail.set(false);
    this.selectedEventId.set(null);
  }
}