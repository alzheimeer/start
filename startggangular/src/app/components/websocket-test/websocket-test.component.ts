import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebsocketService } from '../../services/websocket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-websocket-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="websocket-test">
      <h2>WebSocket Connection Test</h2>
      <div class="status">
        <p>Estado de conexión: 
          <span [class]="connectionStatus ? 'connected' : 'disconnected'">
            {{ connectionStatus ? 'Conectado' : 'Desconectado' }}
          </span>
        </p>
      </div>
      
      <div class="actions">
        <button (click)="testConnection()">Probar Conexión</button>
        <button (click)="joinTestTournament()">Unirse a Torneo de Prueba</button>
        <button (click)="disconnect()">Desconectar</button>
      </div>
      
      <div class="logs">
        <h3>Logs:</h3>
        <div class="log-container">
          <div *ngFor="let log of logs" [class]="'log-' + log.type">
            {{ log.timestamp }} - {{ log.message }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .websocket-test {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .status {
      margin: 20px 0;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    
    .connected {
      color: green;
      font-weight: bold;
    }
    
    .disconnected {
      color: red;
      font-weight: bold;
    }
    
    .actions {
      margin: 20px 0;
    }
    
    .actions button {
      margin-right: 10px;
      padding: 8px 16px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    
    .actions button:hover {
      background: #0056b3;
    }
    
    .log-container {
      max-height: 400px;
      overflow-y: auto;
      border: 1px solid #ddd;
      padding: 10px;
      background: #f8f9fa;
      font-family: monospace;
      font-size: 12px;
    }
    
    .log-info {
      color: #007bff;
    }
    
    .log-success {
      color: #28a745;
    }
    
    .log-error {
      color: #dc3545;
    }
    
    .log-warning {
      color: #ffc107;
    }
  `]
})
export class WebsocketTestComponent implements OnInit, OnDestroy {
  connectionStatus = false;
  logs: Array<{timestamp: string, message: string, type: string}> = [];
  private subscriptions: Subscription[] = [];

  constructor(private websocketService: WebsocketService) {}

  ngOnInit() {
    this.addLog('Componente inicializado', 'info');
    
    // Suscribirse al estado de conexión
    const connectionSub = this.websocketService.connectionStatus$.subscribe(
      status => {
        this.connectionStatus = status;
        this.addLog(`Estado de conexión: ${status ? 'Conectado' : 'Desconectado'}`, status ? 'success' : 'error');
      }
    );
    
    this.subscriptions.push(connectionSub);
    
    // Intentar conectar automáticamente
    this.testConnection();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  testConnection() {
    this.addLog('Intentando conectar...', 'info');
    this.websocketService.connect();
  }

  joinTestTournament() {
    if (this.connectionStatus) {
      this.addLog('Uniéndose al torneo de prueba...', 'info');
      this.websocketService.joinTournament('cmfyn99g60001hgpvby13ie8z');
    } else {
      this.addLog('No se puede unir al torneo: WebSocket no conectado', 'error');
    }
  }

  disconnect() {
    this.addLog('Desconectando...', 'info');
    this.websocketService.disconnect();
  }

  private addLog(message: string, type: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.logs.unshift({ timestamp, message, type });
    
    // Mantener solo los últimos 50 logs
    if (this.logs.length > 50) {
      this.logs = this.logs.slice(0, 50);
    }
    
    console.log(`[${type.toUpperCase()}] ${message}`);
  }
}