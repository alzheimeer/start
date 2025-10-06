import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="test-container">
      <h2>Test de Integración Frontend-Backend</h2>
      
      <div class="test-section">
        <h3>Estado del Backend</h3>
        <button (click)="testBackend()" [disabled]="loading">
          {{ loading ? 'Probando...' : 'Probar Conexión' }}
        </button>
        <div class="result" [ngClass]="{'success': backendStatus === 'success', 'error': backendStatus === 'error'}">
          {{ backendMessage }}
        </div>
      </div>

      <div class="test-section">
        <h3>Test de Endpoints</h3>
        <button (click)="testEndpoints()" [disabled]="loading">
          {{ loading ? 'Probando...' : 'Probar Endpoints' }}
        </button>
        <div class="endpoints-results">
          <div *ngFor="let result of endpointResults" 
               [ngClass]="{'success': result.status === 'success', 'error': result.status === 'error'}">
            <strong>{{ result.endpoint }}:</strong> {{ result.message }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .test-container {
      max-width: 800px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }
    
    .test-section {
      margin: 20px 0;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
    }
    
    button {
      background: #007bff;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 5px;
      cursor: pointer;
      margin: 10px 0;
    }
    
    button:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    
    .result, .endpoints-results div {
      margin: 10px 0;
      padding: 10px;
      border-radius: 3px;
    }
    
    .success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }
    
    .error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }
  `]
})
export class TestComponent implements OnInit {
  loading = false;
  backendStatus = '';
  backendMessage = '';
  endpointResults: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.testBackend();
  }

  async testBackend() {
    this.loading = true;
    this.backendMessage = 'Probando conexión...';
    
    try {
      const response = await this.http.get('http://localhost:8081/health').toPromise();
      this.backendStatus = 'success';
      this.backendMessage = 'Backend conectado correctamente';
    } catch (error) {
      this.backendStatus = 'error';
      this.backendMessage = 'Error al conectar con el backend: ' + error;
    }
    
    this.loading = false;
  }

  async testEndpoints() {
    this.loading = true;
    this.endpointResults = [];
    
    const endpoints = [
      { url: 'http://localhost:8081/health', name: 'Health Check' },
      { url: 'http://localhost:8081/tournaments', name: 'Torneos' },
      { url: 'http://localhost:8081/events', name: 'Eventos' }
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await this.http.get(endpoint.url).toPromise();
        this.endpointResults.push({
          endpoint: endpoint.name,
          status: 'success',
          message: 'Respuesta exitosa'
        });
      } catch (error: any) {
        this.endpointResults.push({
          endpoint: endpoint.name,
          status: 'error',
          message: `Error: ${error.status || 'Conexión fallida'}`
        });
      }
    }
    
    this.loading = false;
  }
}