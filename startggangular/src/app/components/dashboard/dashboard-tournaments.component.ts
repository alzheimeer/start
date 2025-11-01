import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TournamentsComponent } from '../tournaments/tournaments.component';

@Component({
  selector: 'app-dashboard-tournaments',
  standalone: true,
  imports: [CommonModule, TournamentsComponent],
  template: `
    <div class="dashboard-tournaments-wrapper">
      <app-tournaments></app-tournaments>
    </div>
  `,
  styles: [`
    .dashboard-tournaments-wrapper {
      padding: 0;
      margin: 0;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-container {
      min-height: auto;
      background: transparent;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-header {
      background: transparent;
      color: #333;
      padding: 20px 0;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-header h1 {
      color: #333;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-header p {
      color: #666;
    }
    
    .dashboard-tournaments-wrapper ::ng-deep .tournaments-main {
      padding: 20px 0;
    }
  `]
})
export class DashboardTournamentsComponent {
}