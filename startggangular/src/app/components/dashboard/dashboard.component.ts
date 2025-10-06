import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="header-content">
          <h1>Dashboard</h1>
          <div class="user-info">
            <span>Bienvenido, {{ currentUser?.username || 'Usuario' }}</span>
            <button (click)="logout()" class="logout-btn">Cerrar Sesión</button>
          </div>
        </div>
      </header>
      
      <main class="dashboard-main">
        <div class="dashboard-grid">
          <div class="dashboard-card">
            <div class="card-icon">🏆</div>
            <h2>Torneos</h2>
            <p>Gestiona y participa en torneos competitivos</p>
            <button (click)="navigateToTournaments()" class="card-btn">Ver Torneos</button>
          </div>
          
          <div class="dashboard-card">
            <div class="card-icon">🎮</div>
            <h2>Eventos</h2>
            <p>Descubre eventos gaming y convenciones</p>
            <button (click)="navigateToEvents()" class="card-btn">Ver Eventos</button>
          </div>
          
          <div class="dashboard-card">
            <div class="card-icon">👤</div>
            <h2>Mi Perfil</h2>
            <p>Actualiza tu información personal</p>
            <button (click)="navigateToProfile()" class="card-btn">Editar Perfil</button>
          </div>
          
          <div class="dashboard-card">
            <div class="card-icon">📊</div>
            <h2>Estadísticas</h2>
            <p>Ve tu progreso y logros</p>
            <button (click)="navigateToStats()" class="card-btn">Ver Stats</button>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: #f8f9fa;
    }
    
    .dashboard-header {
      background: white;
      border-bottom: 1px solid #e9ecef;
      padding: 20px 0;
    }
    
    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .header-content h1 {
      color: #333;
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    
    .user-info span {
      color: #666;
      font-weight: 500;
    }
    
    .dashboard-main {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 30px;
      margin-bottom: 50px;
    }
    
    .dashboard-card {
      background: white;
      border-radius: 12px;
      padding: 30px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      text-align: center;
    }
    
    .dashboard-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }
    
    .card-icon {
      font-size: 48px;
      margin-bottom: 20px;
    }
    
    .dashboard-card h2 {
      color: #333;
      margin: 0 0 15px 0;
      font-size: 20px;
      font-weight: 600;
    }
    
    .dashboard-card p {
      color: #666;
      margin: 0 0 25px 0;
      font-size: 14px;
      line-height: 1.5;
    }
    
    .card-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      width: 100%;
    }
    
    .card-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(102, 126, 234, 0.3);
    }
    
    .logout-btn {
      background: transparent;
      color: #667eea;
      border: 2px solid #667eea;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .logout-btn:hover {
      background: #667eea;
      color: white;
    }
    
    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
      display: inline-block;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }
    
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(102, 126, 234, 0.3);
    }
    
    .btn-outline {
      background: transparent;
      color: #667eea;
      border: 2px solid #667eea;
    }
    
    .btn-outline:hover {
      background: #667eea;
      color: white;
    }
    
    .recent-activity {
      background: white;
      border-radius: 12px;
      padding: 30px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }
    
    .recent-activity h2 {
      color: #333;
      margin: 0 0 25px 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    .activity-item {
      display: flex;
      align-items: flex-start;
      gap: 15px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
    }
    
    .activity-icon {
      font-size: 24px;
      flex-shrink: 0;
    }
    
    .activity-content h4 {
      color: #333;
      margin: 0 0 5px 0;
      font-size: 18px;
      font-weight: 600;
    }
    
    .activity-content p {
      color: #666;
      margin: 0 0 5px 0;
      font-size: 16px;
    }
    
    .activity-time {
      color: #999;
      font-size: 14px;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 15px;
        text-align: center;
      }
      
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  navigateToTournaments() {
    this.router.navigate(['/tournaments']);
  }

  navigateToEvents() {
    this.router.navigate(['/events']);
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
  }

  navigateToStats() {
    this.router.navigate(['/stats']);
  }
}