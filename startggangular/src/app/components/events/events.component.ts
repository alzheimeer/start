import { Component, OnInit, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

interface Event {
  id: string;
  name: string;
  game: string;
  description: string;
  status: 'UPCOMING' | 'ACTIVE' | 'COMPLETED';
  _count?: { participants: number };
  maxEntrants: number;
  entryFee: number;
  startDate: Date;
  endDate?: Date;
  format?: string;
  tournament?: { name: string };
  featured?: boolean;
}

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="events-container" [class]="themeService.theme$ | async">
      <!-- Hero Header Section -->
      <div class="hero-section">
        <div class="hero-background"></div>
        <div class="hero-content">
          <div class="hero-text">
            <div class="hero-badge">
              <i class="fas fa-calendar-star"></i>
              <span>Eventos Activos</span>
            </div>
            <h1 class="hero-title">
              Descubre Eventos
              <span class="gradient-text">Épicos</span>
            </h1>
            <p class="hero-subtitle">
              Únete a los eventos más emocionantes. Encuentra competencias de tus juegos favoritos y vive experiencias únicas.
            </p>
            <div class="hero-stats">
              <div class="stat-item">
                <span class="stat-number">{{events().length}}</span>
                <span class="stat-label">Eventos Disponibles</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-item">
                <span class="stat-number">850+</span>
                <span class="stat-label">Participantes</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-item">
                <span class="stat-number">$25K+</span>
                <span class="stat-label">En Premios</span>
              </div>
            </div>
          </div>
          <div class="hero-actions">
            <button class="btn-primary-hero" (click)="createEvent()">
              <i class="fas fa-plus"></i>
              <span>Crear Evento</span>
              <div class="btn-glow"></div>
            </button>
            <button class="btn-secondary-hero">
              <i class="fas fa-play"></i>
              <span>Ver Demo</span>
            </button>
          </div>
        </div>
        <div class="hero-decoration">
          <div class="floating-card card-1">
            <i class="fas fa-calendar-alt"></i>
          </div>
          <div class="floating-card card-2">
            <i class="fas fa-star"></i>
          </div>
          <div class="floating-card card-3">
            <i class="fas fa-trophy"></i>
          </div>
        </div>
      </div>

      <!-- Filters and Search Section -->
      <div class="filters-section">
        <div class="filters-container">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input 
              type="text" 
              placeholder="Buscar eventos por nombre o juego..."
              [value]="searchTerm()"
              (input)="onSearch($event)"
              class="search-input"
            >
            <button class="search-clear" *ngIf="searchTerm()" (click)="clearSearch()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          
          <div class="filter-chips">
            <button 
              class="filter-chip" 
              [class.active]="selectedStatus() === 'all'"
              (click)="filterByStatus('all')"
            >
              <span>Todos</span>
              <span class="chip-count">{{events().length}}</span>
            </button>
            <button 
              class="filter-chip" 
              [class.active]="selectedStatus() === 'UPCOMING'"
              (click)="filterByStatus('UPCOMING')"
            >
              <span>Próximos</span>
              <span class="chip-count">{{getStatusCount('UPCOMING')}}</span>
            </button>
            <button 
              class="filter-chip" 
              [class.active]="selectedStatus() === 'ACTIVE'"
              (click)="filterByStatus('ACTIVE')"
            >
              <span>En Vivo</span>
              <span class="chip-count">{{getStatusCount('ACTIVE')}}</span>
            </button>
            <button 
              class="filter-chip" 
              [class.active]="selectedStatus() === 'COMPLETED'"
              (click)="filterByStatus('COMPLETED')"
            >
              <span>Finalizados</span>
              <span class="chip-count">{{getStatusCount('COMPLETED')}}</span>
            </button>
          </div>

          <div class="view-options">
            <button 
              class="view-btn" 
              [class.active]="viewMode() === 'grid'"
              (click)="setViewMode('grid')"
              title="Vista en cuadrícula"
            >
              <i class="fas fa-th"></i>
            </button>
            <button 
              class="view-btn" 
              [class.active]="viewMode() === 'list'"
              (click)="setViewMode('list')"
              title="Vista en lista"
            >
              <i class="fas fa-list"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Events Grid Section -->
      <div class="events-main">
        <!-- Loading State -->
        <div *ngIf="isLoading()" class="loading-container">
          <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Cargando eventos épicos...</p>
            <div class="loading-subtitle">Preparando las mejores experiencias gaming</div>
          </div>
        </div>

        <!-- Events Grid -->
        <div *ngIf="!isLoading() && filteredEvents().length > 0" 
             class="events-grid" 
             [class.list-view]="viewMode() === 'list'">
          
          <div *ngFor="let event of filteredEvents(); trackBy: trackByEvent" 
               class="event-card-modern"
               [class.joining]="joiningEvents().has(event.id)">
            
            <!-- Card Header with Game Background -->
            <div class="card-header">
              <div class="game-background" 
                   [style.background-image]="'url(' + (isMobile() ? getGameImageMobile(event.game) : getGameImage(event.game)) + ')'"
                   loading="lazy"
                   [attr.data-src]="isMobile() ? getGameImageMobile(event.game) : getGameImage(event.game)"></div>
              <div class="card-overlay"></div>
              
              <div class="card-top">
                <div class="status-badge-modern" [class]="'status-' + event.status.toLowerCase()">
                  <div class="status-dot"></div>
                  <span>{{getStatusText(event.status)}}</span>
                </div>
                <div class="card-menu">
                  <button class="menu-btn">
                    <i class="fas fa-ellipsis-h"></i>
                  </button>
                </div>
              </div>

              <div class="card-title-section">
                <div class="game-icon-container">
                  <i class="game-icon" [class]="getGameIcon(event.game)"></i>
                </div>
                <div class="title-content">
                  <h3 class="event-title-modern">{{event.name}}</h3>
                  <p class="event-game">{{event.game}}</p>
                </div>
              </div>
            </div>

            <!-- Card Body -->
            <div class="card-body">
              <div class="event-description-modern">
                {{event.description || 'Evento gaming competitivo'}}
              </div>

              <div class="event-metrics">
                <div class="metric-item">
                  <i class="fas fa-users"></i>
                  <span class="metric-value">{{event._count?.participants || 0}}/{{event.maxEntrants}}</span>
                  <span class="metric-label">Participantes</span>
                </div>
                <div class="metric-item">
                  <i class="fas fa-calendar-alt"></i>
                  <span class="metric-value">{{formatDateShort(event.startDate)}}</span>
                  <span class="metric-label">Inicio</span>
                </div>
                <div class="metric-item">
                  <i class="fas fa-trophy"></i>
                  <span class="metric-value">{{event.entryFee > 0 ? '$' + event.entryFee : 'Gratis'}}</span>
                  <span class="metric-label">Entrada</span>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="participation-progress">
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="getParticipationPercentage(event)"></div>
                </div>
                <span class="progress-text">
                  {{getParticipationPercentage(event)}}% completo
                </span>
              </div>
            </div>

            <!-- Card Footer -->
            <div class="card-footer">
              <div class="event-tags">
                <span class="tag">{{event.format || 'Competitivo'}}</span>
                <span class="tag" *ngIf="event.tournament?.name">{{event.tournament?.name}}</span>
                <span class="tag featured" *ngIf="event.featured">Destacado</span>
              </div>

              <div class="card-actions">
                <button class="btn-outline-modern" (click)="viewEvent(event.id)">
                  <i class="fas fa-eye"></i>
                  <span>Ver Detalles</span>
                </button>
                
                <button 
                  class="btn-primary-modern"
                  [disabled]="!canJoinEvent(event) || joiningEvents().has(event.id)"
                  (click)="attendEvent(event.id)"
                >
                  <div class="btn-content">
                    <i class="fas fa-spinner fa-spin" *ngIf="joiningEvents().has(event.id)"></i>
                    <i class="fas fa-plus" *ngIf="!joiningEvents().has(event.id)"></i>
                    <span>{{getJoinButtonText(event)}}</span>
                  </div>
                  <div class="btn-ripple"></div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading() && filteredEvents().length === 0" class="empty-state-modern">
          <div class="empty-illustration">
            <i class="fas fa-calendar-star"></i>
            <div class="empty-particles">
              <div class="particle"></div>
              <div class="particle"></div>
              <div class="particle"></div>
            </div>
          </div>
          <h2>{{searchTerm() ? 'No se encontraron eventos' : 'No hay eventos disponibles'}}</h2>
          <p>{{searchTerm() ? 'Intenta con otros términos de búsqueda' : 'Sé el primero en crear un evento épico'}}</p>
          <button class="btn-primary-modern" (click)="createEvent()">
            <i class="fas fa-plus"></i>
            <span>Crear Primer Evento</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ===== HERO SECTION ===== */
    .hero-section {
      position: relative;
      min-height: 400px;
      display: flex;
      align-items: center;
      overflow: hidden;
      background: linear-gradient(135deg, 
        #6366f1 0%, 
        #8b5cf6 25%, 
        #ec4899 50%, 
        #f59e0b 75%, 
        #ef4444 100%
      );
      margin-bottom: 1.5rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .hero-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.2) 0%, transparent 50%);
      animation: heroFloat 20s ease-in-out infinite;
    }

    @keyframes heroFloat {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33% { transform: translateY(-10px) rotate(1deg); }
      66% { transform: translateY(5px) rotate(-1deg); }
    }

    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 1400px;
      margin: 0 auto;
      padding: 3rem 2rem;
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 3rem;
      align-items: center;
    }

    .hero-text {
      color: white;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      padding: 0.5rem 1rem;
      border-radius: 50px;
      font-size: 0.875rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .hero-title {
      font-size: 3.5rem;
      font-weight: 800;
      line-height: 1.1;
      margin-bottom: 1.5rem;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    .gradient-text {
      background: linear-gradient(45deg, #ffd700, #ffed4e, #fff59d);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: gradientShift 3s ease-in-out infinite;
    }

    @keyframes gradientShift {
      0%, 100% { filter: hue-rotate(0deg); }
      50% { filter: hue-rotate(20deg); }
    }

    .hero-subtitle {
      font-size: 1.25rem;
      line-height: 1.6;
      opacity: 0.9;
      margin-bottom: 2rem;
      max-width: 600px;
    }

    .hero-stats {
      display: flex;
      gap: 2rem;
      align-items: center;
    }

    .stat-item {
      text-align: center;
    }

    .stat-number {
      display: block;
      font-size: 2rem;
      font-weight: 800;
      color: #ffd700;
      text-shadow: 0 2px 10px rgba(255, 215, 0, 0.3);
    }

    .stat-label {
      display: block;
      font-size: 0.875rem;
      opacity: 0.8;
      margin-top: 0.25rem;
    }

    .stat-divider {
      width: 1px;
      height: 40px;
      background: rgba(255, 255, 255, 0.3);
    }

    .hero-actions {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      max-width: 280px;
    }

    .btn-primary-hero, .btn-secondary-hero {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 1rem 2rem;
      border: none;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      overflow: hidden;
      min-width: 200px;
    }

    .btn-primary-hero {
      background: linear-gradient(135deg, #ff6b6b, #ee5a24);
      color: white;
      box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
    }

    .btn-primary-hero:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 35px rgba(255, 107, 107, 0.6);
    }

    .btn-secondary-hero {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.3);
      backdrop-filter: blur(10px);
    }

    .btn-secondary-hero:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: translateY(-2px);
    }

    .btn-glow {
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
      transition: left 0.5s;
    }

    .btn-primary-hero:hover .btn-glow {
      left: 100%;
    }

    .hero-decoration {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .floating-card {
      position: absolute;
      width: 60px;
      height: 60px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .card-1 {
      top: 20%;
      right: 15%;
      animation: float1 6s ease-in-out infinite;
    }

    .card-2 {
      top: 60%;
      right: 25%;
      animation: float2 8s ease-in-out infinite;
    }

    .card-3 {
      top: 40%;
      right: 5%;
      animation: float3 7s ease-in-out infinite;
    }

    @keyframes float1 {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(10deg); }
    }

    @keyframes float2 {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-15px) rotate(-8deg); }
    }

    @keyframes float3 {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-25px) rotate(12deg); }
    }

    /* ===== FILTERS SECTION ===== */
    .filters-section {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      padding: 1.5rem 0;
      position: sticky;
      top: 0;
      z-index: 10;
      backdrop-filter: blur(10px);
      background: rgba(255, 255, 255, 0.95);
    }

    .filters-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      gap: 2rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .search-box {
      position: relative;
      flex: 1;
      min-width: 300px;
      max-width: 500px;
    }

    .search-box i {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #6b7280;
      z-index: 2;
    }

    .search-input {
      width: 100%;
      padding: 0.875rem 1rem 0.875rem 3rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: white;
    }

    .search-input:focus {
      outline: none;
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }

    .search-clear {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: #6b7280;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 50%;
      transition: all 0.2s ease;
    }

    .search-clear:hover {
      background: #f3f4f6;
      color: #374151;
    }

    .filter-chips {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .filter-chip {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 25px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      color: #64748b;
    }

    .filter-chip:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
    }

    .filter-chip.active {
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border-color: #6366f1;
      color: white;
    }

    .chip-count {
      background: rgba(255, 255, 255, 0.2);
      padding: 0.125rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .filter-chip.active .chip-count {
      background: rgba(255, 255, 255, 0.3);
    }

    .view-options {
      display: flex;
      gap: 0.5rem;
      background: #f8fafc;
      padding: 0.25rem;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }

    .view-btn {
      padding: 0.5rem;
      background: transparent;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      color: #64748b;
      transition: all 0.2s ease;
    }

    .view-btn:hover {
      background: #e2e8f0;
      color: #475569;
    }

    .view-btn.active {
      background: white;
      color: #6366f1;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    /* ===== MAIN CONTENT ===== */
    .events-main {
      width: 100%;
      max-width: 95%;
      margin: 0 auto;
      padding: 0 2rem;
      min-height: 60vh;
    }

    /* Responsive width adjustments */
    @media (min-width: 1200px) {
      .events-main {
        max-width: 92%;
      }
    }

    @media (min-width: 1400px) {
      .events-main {
        max-width: 90%;
      }
    }

    @media (min-width: 1600px) {
      .events-main {
        max-width: 88%;
      }
    }

    @media (min-width: 1920px) {
      .events-main {
        max-width: 85%;
      }
    }

    /* ===== LOADING STATE ===== */
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }

    .loading-spinner {
      text-align: center;
      color: #6b7280;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #f3f4f6;
      border-top: 4px solid #6366f1;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .loading-subtitle {
      font-size: 0.875rem;
      color: #9ca3af;
      margin-top: 0.5rem;
    }

    /* ===== EVENTS GRID ===== */
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 2rem;
      margin-top: 1rem;
    }

    .events-grid.list-view {
      grid-template-columns: 1fr;
      gap: 1rem;
    }

    .events-grid.list-view .event-card-modern {
      display: grid;
      grid-template-columns: 300px 1fr auto;
      gap: 1.5rem;
      align-items: center;
    }

    .events-grid.list-view .card-header {
      height: 200px;
    }

    .events-grid.list-view .card-body {
      padding: 0;
    }

    .events-grid.list-view .card-footer {
      padding: 0;
      justify-self: end;
    }

    /* ===== EVENT CARDS ===== */
    .event-card-modern {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      transition: all 0.3s ease;
      border: 1px solid #f1f5f9;
      position: relative;
    }

    .event-card-modern:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      border-color: #e2e8f0;
    }

    .event-card-modern.joining {
      transform: scale(0.98);
      opacity: 0.7;
    }

    .card-header {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .game-background {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      filter: brightness(0.8);
      transition: all 0.3s ease;
    }

    .event-card-modern:hover .game-background {
      transform: scale(1.05);
      filter: brightness(0.9);
    }

    .card-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(
        135deg,
        rgba(99, 102, 241, 0.8) 0%,
        rgba(139, 92, 246, 0.6) 50%,
        rgba(236, 72, 153, 0.8) 100%
      );
    }

    .card-top {
      position: absolute;
      top: 1rem;
      left: 1rem;
      right: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      z-index: 2;
    }

    .status-badge-modern {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    .status-upcoming {
      color: #2563eb;
    }

    .status-upcoming .status-dot {
      background: #2563eb;
    }

    .status-active {
      color: #16a34a;
    }

    .status-active .status-dot {
      background: #16a34a;
    }

    .status-completed {
      color: #dc2626;
    }

    .status-completed .status-dot {
      background: #dc2626;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .card-menu {
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .event-card-modern:hover .card-menu {
      opacity: 1;
    }

    .menu-btn {
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      border: none;
      border-radius: 8px;
      padding: 0.5rem;
      color: white;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .menu-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .card-title-section {
      position: absolute;
      bottom: 1rem;
      left: 1rem;
      right: 1rem;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .game-icon-container {
      width: 50px;
      height: 50px;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .game-icon {
      font-size: 1.5rem;
      color: white;
    }

    .title-content {
      flex: 1;
      color: white;
    }

    .event-title-modern {
      font-size: 1.25rem;
      font-weight: 700;
      margin: 0 0 0.25rem 0;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
      line-height: 1.2;
    }

    .event-game {
      font-size: 0.875rem;
      opacity: 0.9;
      margin: 0;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }

    .card-body {
      padding: 1.5rem;
    }

    .event-description-modern {
      color: #64748b;
      font-size: 0.875rem;
      line-height: 1.5;
      margin-bottom: 1.5rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .event-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .metric-item {
      text-align: center;
      padding: 0.75rem;
      background: #f8fafc;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .metric-item:hover {
      background: #f1f5f9;
    }

    .metric-item i {
      display: block;
      font-size: 1.25rem;
      color: #6366f1;
      margin-bottom: 0.5rem;
    }

    .metric-value {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.25rem;
    }

    .metric-label {
      display: block;
      font-size: 0.75rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .participation-progress {
      margin-bottom: 1rem;
    }

    .progress-bar {
      width: 100%;
      height: 6px;
      background: #e2e8f0;
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #6366f1, #8b5cf6);
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 0.75rem;
      color: #64748b;
      font-weight: 500;
    }

    .card-footer {
      padding: 1rem 1.5rem 1.5rem;
      border-top: 1px solid #f1f5f9;
    }

    .event-tags {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }

    .tag {
      padding: 0.25rem 0.75rem;
      background: #f1f5f9;
      color: #475569;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      border: 1px solid #e2e8f0;
    }

    .tag.featured {
      background: linear-gradient(135deg, #fbbf24, #f59e0b);
      color: white;
      border-color: #f59e0b;
    }

    .card-actions {
      display: flex;
      gap: 0.75rem;
    }

    .btn-outline-modern, .btn-primary-modern {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      overflow: hidden;
      flex: 1;
      min-height: 44px;
    }

    .btn-outline-modern {
      background: white;
      color: #6366f1;
      border: 2px solid #e2e8f0;
    }

    .btn-outline-modern:hover {
      background: #f8fafc;
      border-color: #6366f1;
      transform: translateY(-1px);
    }

    .btn-primary-modern {
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      border: 2px solid transparent;
      box-shadow: 0 4px 14px 0 rgba(99, 102, 241, 0.3);
    }

    .btn-primary-modern:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px 0 rgba(99, 102, 241, 0.4);
    }

    .btn-primary-modern:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-content {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      z-index: 2;
      position: relative;
    }

    .btn-ripple {
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.6s;
    }

    .btn-primary-modern:hover .btn-ripple {
      left: 100%;
    }

    /* ===== EMPTY STATE ===== */
    .empty-state-modern {
      text-align: center;
      padding: 4rem 2rem;
      max-width: 500px;
      margin: 0 auto;
    }

    .empty-illustration {
      position: relative;
      margin-bottom: 2rem;
    }

    .empty-illustration i {
      font-size: 4rem;
      color: #cbd5e1;
      margin-bottom: 1rem;
    }

    .empty-particles {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 100px;
      height: 100px;
      pointer-events: none;
    }

    .particle {
      position: absolute;
      width: 4px;
      height: 4px;
      background: #6366f1;
      border-radius: 50%;
      animation: float 3s ease-in-out infinite;
    }

    .particle:nth-child(1) {
      top: 20%;
      left: 20%;
      animation-delay: 0s;
    }

    .particle:nth-child(2) {
      top: 40%;
      right: 20%;
      animation-delay: 1s;
    }

    .particle:nth-child(3) {
      bottom: 20%;
      left: 50%;
      animation-delay: 2s;
    }

    .empty-state-modern h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 0.5rem;
    }

    .empty-state-modern p {
      color: #64748b;
      margin-bottom: 2rem;
      line-height: 1.6;
    }

    /* ===== RESPONSIVE DESIGN ===== */
    @media (max-width: 768px) {
      .hero-content {
        grid-template-columns: 1fr;
        text-align: center;
        gap: 2rem;
        padding: 2rem 1rem;
      }

      .hero-title {
        font-size: 2.5rem;
      }

      .hero-stats {
        justify-content: center;
        flex-wrap: wrap;
      }

      .hero-actions {
        max-width: 100%;
        align-self: center;
      }

      .filters-container {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .search-box {
        min-width: auto;
        max-width: none;
      }

      .filter-chips {
        justify-content: center;
      }

      .events-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .events-grid.list-view {
        grid-template-columns: 1fr;
      }

      .events-grid.list-view .event-card-modern {
        display: block;
      }

      .events-grid.list-view .card-header {
        height: 200px;
      }

      .events-grid.list-view .card-body,
      .events-grid.list-view .card-footer {
        padding: 1.5rem;
      }

      .event-metrics {
        grid-template-columns: repeat(2, 1fr);
      }

      .card-actions {
        flex-direction: column;
      }
    }

    /* Media queries específicas para el rango 768px-1360px */
    @media (min-width: 768px) and (max-width: 1360px) {
      .hero-content {
        grid-template-columns: 1fr;
        text-align: center;
        gap: 2rem;
        max-width: 900px;
      }

      .hero-actions {
        flex-direction: row;
        justify-content: center;
        align-items: center;
        max-width: 100%;
        gap: 1rem;
      }

      .btn-primary-hero, .btn-secondary-hero {
        min-width: 180px;
        padding: 0.875rem 1.5rem;
        font-size: 0.9rem;
      }
    }

    @media (min-width: 1360px) {
      .hero-content {
        grid-template-columns: 1fr auto;
        text-align: left;
      }

      .hero-actions {
        flex-direction: column;
        max-width: 280px;
        justify-self: end;
        align-items: stretch;
      }

      .btn-primary-hero, .btn-secondary-hero {
        min-width: 200px;
        padding: 1rem 2rem;
        font-size: 1rem;
      }
    }

    @media (min-width: 1200px) {
      .events-grid {
        grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      }
    }

    @media (min-width: 1536px) {
      .hero-content {
        max-width: 1600px;
      }

      .events-main {
        max-width: 1600px;
      }

      .filters-container {
        max-width: 1600px;
      }
    }

    /* ===== DARK THEME ===== */
    .events-container.dark {
      background: #0f172a;
      color: #e2e8f0;
    }

    .dark .filters-section {
      background: rgba(15, 23, 42, 0.95);
      border-color: #334155;
    }

    .dark .search-input {
      background: #1e293b;
      border-color: #334155;
      color: #e2e8f0;
    }

    .dark .search-input:focus {
      border-color: #6366f1;
    }

    .dark .filter-chip {
      background: #1e293b;
      border-color: #334155;
      color: #cbd5e1;
    }

    .dark .filter-chip:hover {
      background: #334155;
    }

    .dark .view-options {
      background: #1e293b;
      border-color: #334155;
    }

    .dark .view-btn {
      color: #cbd5e1;
    }

    .dark .view-btn:hover {
      background: #334155;
    }

    .dark .view-btn.active {
      background: #475569;
      color: #6366f1;
    }

    .dark .event-card-modern {
      background: #1e293b;
      border-color: #334155;
    }

    .dark .event-card-modern:hover {
      border-color: #475569;
    }

    .dark .card-footer {
      border-color: #334155;
    }

    .dark .metric-item {
      background: #0f172a;
    }

    .dark .metric-item:hover {
      background: #1e293b;
    }

    .dark .progress-bar {
      background: #334155;
    }

    .dark .tag {
      background: #334155;
      color: #cbd5e1;
      border-color: #475569;
    }

    .dark .btn-outline-modern {
      background: #1e293b;
      color: #6366f1;
      border-color: #334155;
    }

    .dark .btn-outline-modern:hover {
      background: #334155;
      border-color: #6366f1;
    }

    .dark .empty-state-modern h2 {
      color: #e2e8f0;
    }

    .dark .empty-state-modern p {
      color: #94a3b8;
    }

    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(102, 126, 234, 0.3);
    }
    
    .btn-secondary {
      background: #f8f9fa;
      color: #333;
      border: 1px solid #e9ecef;
    }
    
    .btn-secondary:hover {
      background: #e9ecef;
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
    
    .empty-state {
      text-align: center;
      padding: 80px 20px;
    }
    
    .empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
    }
    
    .empty-state h2 {
      color: #333;
      margin: 0 0 10px 0;
      font-size: 24px;
      font-weight: 600;
    }
    
    .empty-state p {
      color: #666;
      margin: 0 0 30px 0;
      font-size: 16px;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 15px;
        text-align: center;
      }
      
      .events-grid {
        grid-template-columns: 1fr;
      }
      
      .event-actions {
        flex-direction: column;
      }
    }

    /* Optimizaciones responsive para el header - rango problemático */
    @media (min-width: 768px) and (max-width: 1360px) {
      .header-content {
        flex-direction: column;
        gap: 20px;
        text-align: center;
        max-width: 95%;
      }
      
      .header-text {
        text-align: center;
      }
      
      .btn-primary {
        min-width: 180px;
        padding: 12px 24px;
        font-size: 16px;
        align-self: center;
      }
    }

    /* Ajuste específico para el rango problemático (1200px - 1360px) */
    @media (min-width: 1200px) and (max-width: 1360px) {
      .header-content {
        flex-direction: column;
        gap: 25px;
        text-align: center;
        max-width: 90%;
      }
      
      .btn-primary {
        min-width: 200px;
        padding: 14px 28px;
        font-size: 16px;
        font-weight: 700;
      }
    }

    /* Ajuste para pantallas grandes (1360px+) */
    @media (min-width: 1360px) {
      .header-content {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        text-align: left;
      }
      
      .header-text {
        text-align: left;
      }
    }
  `]
})
export class EventsComponent implements OnInit {
  @Output() viewEventDetails = new EventEmitter<string>();
  @Output() createEventEvent = new EventEmitter<void>();
  
  // Signals for reactive state management
  events = signal<Event[]>([]);
  isLoading = signal(false);
  searchTerm = signal('');
  selectedStatus = signal<'all' | 'UPCOMING' | 'ACTIVE' | 'COMPLETED'>('all');
  viewMode = signal<'grid' | 'list'>('grid');
  joiningEvents = signal(new Set<string>());

  // Computed properties
  filteredEvents = computed(() => {
    let filtered = this.events();
    
    // Filter by search term
    const search = this.searchTerm().toLowerCase();
    if (search) {
      filtered = filtered.filter(event => 
        event.name.toLowerCase().includes(search) ||
        event.game.toLowerCase().includes(search) ||
        (event.description && event.description.toLowerCase().includes(search))
      );
    }
    
    // Filter by status
    const status = this.selectedStatus();
    if (status !== 'all') {
      filtered = filtered.filter(event => event.status === status);
    }
    
    return filtered;
  });

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    console.log('loadEvents called');
    this.isLoading.set(true);
    this.apiService.getEvents().subscribe({
      next: (response) => {
        console.log('Response received:', response);
        // Handle the backend response structure: { success, message, data }
        const eventsData = response.data || response;
        this.events.set(eventsData);
        console.log('Events assigned:', eventsData);
        console.log('Events length:', eventsData.length);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading events:', error);
        this.isLoading.set(false);
        // Mock data for demonstration
        this.events.set([
          {
            id: '1',
            name: 'Torneo de League of Legends',
            game: 'League of Legends',
            description: 'Competencia épica de LoL con premios increíbles',
            status: 'UPCOMING',
            _count: { participants: 45 },
            maxEntrants: 64,
            entryFee: 25,
            startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            format: 'Eliminación Directa',
            featured: true
          },
          {
            id: '2',
            name: 'Copa Valorant Pro',
            game: 'Valorant',
            description: 'El torneo más competitivo de Valorant',
            status: 'ACTIVE',
            _count: { participants: 32 },
            maxEntrants: 32,
            entryFee: 0,
            startDate: new Date(),
            format: 'Round Robin'
          },
          {
            id: '3',
            name: 'CS2 Masters',
            game: 'Counter-Strike 2',
            description: 'Demuestra tus habilidades en CS2',
            status: 'COMPLETED',
            _count: { participants: 28 },
            maxEntrants: 32,
            entryFee: 15,
            startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            format: 'Swiss System'
          }
        ]);
      }
    });
  }

  // Search and filter methods
  onSearch(event: any): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  clearSearch() {
    this.searchTerm.set('');
  }

  filterByStatus(status: 'all' | 'UPCOMING' | 'ACTIVE' | 'COMPLETED') {
    this.selectedStatus.set(status);
  }

  setViewMode(mode: 'grid' | 'list') {
    this.viewMode.set(mode);
  }

  getStatusCount(status: 'UPCOMING' | 'ACTIVE' | 'COMPLETED'): number {
    return this.events().filter(event => event.status === status).length;
  }

  // Event methods
  trackByEvent(index: number, event: Event): string {
    return event.id;
  }

  canJoinEvent(event: Event): boolean {
    const participantCount = event._count?.participants || 0;
    return event.status === 'UPCOMING' && participantCount < event.maxEntrants;
  }

  getJoinButtonText(event: Event): string {
    if (this.joiningEvents().has(event.id)) {
      return 'Uniéndose...';
    }
    return 'Asistir';
  }

  getParticipationPercentage(event: Event): number {
    const participantCount = event._count?.participants || 0;
    return Math.round((participantCount / event.maxEntrants) * 100);
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'UPCOMING': 'Próximo',
      'ACTIVE': 'En Vivo',
      'COMPLETED': 'Finalizado'
    };
    return statusMap[status] || status;
  }

  // Game-related methods
  getGameIcon(game: string): string {
    const gameIcons: { [key: string]: string } = {
      'League of Legends': 'fas fa-crown',
      'Valorant': 'fas fa-crosshairs',
      'Counter-Strike 2': 'fas fa-bullseye',
      'Fortnite': 'fas fa-parachute-box',
      'Apex Legends': 'fas fa-mountain',
      'Overwatch 2': 'fas fa-shield-alt'
    };
    return gameIcons[game] || 'fas fa-gamepad';
  }

  getGameImage(game: string): string {
    const gameImages: { [key: string]: string } = {
      'League of Legends': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop',
      'Valorant': 'https://images.unsplash.com/photo-1542751110-97427bbecf20?w=800&h=400&fit=crop',
      'Counter-Strike 2': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop',
      'Fortnite': 'https://images.unsplash.com/photo-1542751110-97427bbecf20?w=800&h=400&fit=crop',
      'Apex Legends': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop',
      'Overwatch 2': 'https://images.unsplash.com/photo-1542751110-97427bbecf20?w=800&h=400&fit=crop'
    };
    return gameImages[game] || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop';
  }

  getGameImageMobile(game: string): string {
    // Return smaller images for mobile
    return this.getGameImage(game).replace('w=800&h=400', 'w=400&h=200');
  }

  isMobile(): boolean {
    return window.innerWidth < 768;
  }

  // Date formatting
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatDateShort(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      month: 'short',
      day: 'numeric'
    });
  }

  // Navigation methods
  goBack() {
    this.router.navigate(['/dashboard']);
  }

  createEvent() {
    this.createEventEvent.emit();
  }

  viewEvent(id: string) {
    // Check if we're in dashboard context by checking if parent has viewEventDetails output
    if (this.viewEventDetails.observers.length > 0) {
      this.viewEventDetails.emit(id);
    } else {
      this.router.navigate(['/events', id]);
    }
  }

  attendEvent(id: string) {
    // Add to joining set
    const currentJoining = this.joiningEvents();
    currentJoining.add(id);
    this.joiningEvents.set(new Set(currentJoining));

    this.apiService.attendEvent(id).subscribe({
      next: (response) => {
        console.log('Successfully attending event:', response);
        // Remove from joining set
        const updatedJoining = this.joiningEvents();
        updatedJoining.delete(id);
        this.joiningEvents.set(new Set(updatedJoining));
        // Refresh events list
        this.loadEvents();
      },
      error: (error: any) => {
        console.error('Error attending event:', error);
        // Remove from joining set on error
        const updatedJoining = this.joiningEvents();
        updatedJoining.delete(id);
        this.joiningEvents.set(new Set(updatedJoining));
      }
    });
  }
}