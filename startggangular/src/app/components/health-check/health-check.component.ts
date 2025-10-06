import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-health-check',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="health-check-container">
      <h2>🔍 Health Check - Conectividad Backend</h2>
      
      <div class="status-card" [ngClass]="getStatusClass()">
        <h3>Estado del Backend</h3>
        <p><strong>URL:</strong> http://localhost:8081</p>
        <p><strong>Estado:</strong> {{ status }}</p>
        <p><strong>Última verificación:</strong> {{ lastCheck | date:'medium' }}</p>
        
        <div *ngIf="healthData" class="health-data">
          <h4>Datos del Health Check:</h4>
          <pre>{{ healthData | json }}</pre>
        </div>
        
        <div *ngIf="error" class="error-data">
          <h4>Error:</h4>
          <p>{{ error }}</p>
        </div>
        
        <button (click)="checkHealth()" [disabled]="loading" class="check-button">
          {{ loading ? 'Verificando...' : 'Verificar Conectividad' }}
        </button>
      </div>

      <div class="endpoints-test">
        <h3>🧪 Pruebas de Endpoints</h3>
        
        <div class="endpoint-test">
          <button (click)="testTournaments()" [disabled]="loading">
            Probar /tournaments
          </button>
          <span class="result" [ngClass]="tournamentsResult?.status">
            {{ tournamentsResult?.message || 'No probado' }}
          </span>
        </div>
        
        <div class="endpoint-test">
          <button (click)="testEvents()" [disabled]="loading">
            Probar /events
          </button>
          <span class="result" [ngClass]="eventsResult?.status">
            {{ eventsResult?.message || 'No probado' }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .health-check-container {
      max-width: 800px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    .status-card {
      border: 2px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      background: #f9f9f9;
    }

    .status-card.healthy {
      border-color: #4CAF50;
      background: #e8f5e8;
    }

    .status-card.unhealthy {
      border-color: #f44336;
      background: #ffeaea;
    }

    .status-card.loading {
      border-color: #ff9800;
      background: #fff3e0;
    }

    .check-button {
      background: #2196F3;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
    }

    .check-button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .health-data, .error-data {
      margin: 15px 0;
      padding: 10px;
      background: white;
      border-radius: 4px;
      border: 1px solid #ddd;
    }

    .error-data {
      border-color: #f44336;
      background: #ffebee;
    }

    .endpoints-test {
      margin-top: 30px;
    }

    .endpoint-test {
      display: flex;
      align-items: center;
      margin: 10px 0;
      gap: 15px;
    }

    .endpoint-test button {
      background: #4CAF50;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      min-width: 150px;
    }

    .endpoint-test button:disabled {
      background: #ccc;
    }

    .result {
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: bold;
    }

    .result.success {
      background: #4CAF50;
      color: white;
    }

    .result.error {
      background: #f44336;
      color: white;
    }

    pre {
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 200px;
      overflow-y: auto;
    }
  `]
})
export class HealthCheckComponent implements OnInit {
  status = 'No verificado';
  loading = false;
  healthData: any = null;
  error: string | null = null;
  lastCheck: Date | null = null;
  
  tournamentsResult: any = null;
  eventsResult: any = null;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.checkHealth();
  }

  checkHealth() {
    this.loading = true;
    this.status = 'Verificando...';
    this.error = null;
    this.healthData = null;

    this.apiService.getHealth().subscribe({
      next: (data) => {
        this.status = 'Conectado ✅';
        this.healthData = data;
        this.lastCheck = new Date();
        this.loading = false;
      },
      error: (err) => {
        this.status = 'Error de conexión ❌';
        this.error = `${err.status} - ${err.message || 'Error desconocido'}`;
        this.lastCheck = new Date();
        this.loading = false;
      }
    });
  }

  testTournaments() {
    this.loading = true;
    this.apiService.getTournaments().subscribe({
      next: (data) => {
        this.tournamentsResult = {
          status: 'success',
          message: `✅ OK - ${Array.isArray(data) ? data.length : (data as any)?.meta?.total || 0} torneos`
        };
        this.loading = false;
      },
      error: (err) => {
        this.tournamentsResult = {
          status: 'error',
          message: `❌ Error ${err.status}`
        };
        this.loading = false;
      }
    });
  }

  testEvents() {
    this.loading = true;
    this.apiService.getEvents().subscribe({
      next: (data) => {
        this.eventsResult = {
          status: 'success',
          message: `✅ OK - ${Array.isArray(data) ? data.length : (data as any)?.meta?.total || 0} eventos`
        };
        this.loading = false;
      },
      error: (err) => {
        this.eventsResult = {
          status: 'error',
          message: `❌ Error ${err.status}`
        };
        this.loading = false;
      }
    });
  }

  getStatusClass(): string {
    if (this.loading) return 'loading';
    if (this.status.includes('✅')) return 'healthy';
    if (this.status.includes('❌')) return 'unhealthy';
    return '';
  }
}