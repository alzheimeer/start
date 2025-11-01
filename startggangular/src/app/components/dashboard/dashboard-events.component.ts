import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventsComponent } from '../events/events.component';

@Component({
  selector: 'app-dashboard-events',
  standalone: true,
  imports: [CommonModule, EventsComponent],
  template: `
    <div class="dashboard-events-wrapper">
      <app-events></app-events>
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
  `]
})
export class DashboardEventsComponent {
}