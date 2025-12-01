import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-tournaments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tournaments-container" [class]="themeService.theme$ | async">
      <!-- Hero Header Section -->
      <div class="hero-section">
        <div class="hero-background"></div>
        <div class="hero-content">
          <div class="hero-text">
            <div class="hero-badge">
              <i class="fas fa-trophy"></i>
              <span>Torneos Activos</span>
            </div>
            <h1 class="hero-title">
              Descubre Torneos
              <span class="gradient-text">Épicos</span>
            </h1>
            <p class="hero-subtitle">
              Únete a la competencia más emocionante. Encuentra torneos de tus juegos favoritos y
              demuestra tu habilidad.
            </p>
            <div class="hero-stats">
              <div class="stat-item">
                <span class="stat-number">{{ tournaments.length }}</span>
                <span class="stat-label">Torneos Disponibles</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-item">
                <span class="stat-number">1.2K+</span>
                <span class="stat-label">Jugadores Activos</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat-item">
                <span class="stat-number">$50K+</span>
                <span class="stat-label">En Premios</span>
              </div>
            </div>
          </div>
          <div class="hero-actions">
            <button class="btn-primary-hero" (click)="createTournament()">
              <i class="fas fa-plus"></i>
              <span>Crear Torneo</span>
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
            <i class="fas fa-gamepad"></i>
          </div>
          <div class="floating-card card-2">
            <i class="fas fa-medal"></i>
          </div>
          <div class="floating-card card-3">
            <i class="fas fa-crown"></i>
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
              placeholder="Buscar torneos por nombre o juego..."
              [(ngModel)]="searchTerm"
              (input)="onSearch()"
              class="search-input"
            />
            @if (searchTerm) {
            <button class="search-clear" (click)="clearSearch()">
              <i class="fas fa-times"></i>
            </button>
            }
          </div>

          <div class="filter-chips">
            <button
              class="filter-chip"
              [class.active]="selectedStatus === 'all'"
              (click)="filterByStatus('all')"
            >
              <span>Todos</span>
              <span class="chip-count">{{ tournaments.length }}</span>
            </button>
            <button
              class="filter-chip"
              [class.active]="selectedStatus === 'UPCOMING'"
              (click)="filterByStatus('UPCOMING')"
            >
              <span>Próximos</span>
              <span class="chip-count">{{ getStatusCount('UPCOMING') }}</span>
            </button>
            <button
              class="filter-chip"
              [class.active]="selectedStatus === 'ACTIVE'"
              (click)="filterByStatus('ACTIVE')"
            >
              <span>En Vivo</span>
              <span class="chip-count">{{ getStatusCount('ACTIVE') }}</span>
            </button>
            <button
              class="filter-chip"
              [class.active]="selectedStatus === 'COMPLETED'"
              (click)="filterByStatus('COMPLETED')"
            >
              <span>Finalizados</span>
              <span class="chip-count">{{ getStatusCount('COMPLETED') }}</span>
            </button>
          </div>

          <div class="view-options">
            <button
              class="view-btn"
              [class.active]="viewMode === 'grid'"
              (click)="setViewMode('grid')"
              title="Vista en cuadrícula"
            >
              <i class="fas fa-th"></i>
            </button>
            <button
              class="view-btn"
              [class.active]="viewMode === 'list'"
              (click)="setViewMode('list')"
              title="Vista en lista"
            >
              <i class="fas fa-list"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Tournaments Grid Section -->
      <div class="tournaments-main">
        <!-- Loading State -->
        @if (isLoading) {
        <div class="loading-container">
          <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Cargando torneos épicos...</p>
            <div class="loading-subtitle">Preparando la mejor experiencia competitiva</div>
          </div>
        </div>
        }

        <!-- Tournaments Grid -->
        @if (!isLoading && filteredTournaments.length > 0) {
        <div class="tournaments-grid" [class.list-view]="viewMode === 'list'">
          @for (tournament of filteredTournaments; track trackByTournament($index, tournament)) {
          <div
            class="tournament-card-modern"
            [class.joining]="joiningTournaments.has(tournament.id)"
          >
            <!-- Card Header with Game Background -->
            <div class="card-header">
              <div
                class="game-background"
                [style.background-image]="
                  'url(' +
                  (isMobile()
                    ? getGameImageMobile(tournament.game)
                    : getGameImage(tournament.game)) +
                  ')'
                "
                loading="lazy"
                [attr.data-src]="
                  isMobile() ? getGameImageMobile(tournament.game) : getGameImage(tournament.game)
                "
              ></div>
              <div class="card-overlay"></div>

              <div class="card-top">
                <div
                  class="status-badge-modern"
                  [class]="'status-' + tournament.status.toLowerCase()"
                >
                  <div class="status-dot"></div>
                  <span>{{ getStatusText(tournament.status) }}</span>
                </div>
                <div class="card-menu">
                  <button class="menu-btn">
                    <i class="fas fa-ellipsis-h"></i>
                  </button>
                </div>
              </div>

              <div class="card-title-section">
                <div class="game-icon-container">
                  <i class="game-icon" [class]="getGameIcon(tournament.game)"></i>
                </div>
                <div class="title-content">
                  <h3 class="tournament-title-modern">{{ tournament.name }}</h3>
                  <p class="tournament-game">{{ tournament.game }}</p>
                </div>
              </div>
            </div>

            <!-- Card Body -->
            <div class="card-body">
              <div class="tournament-description-modern">
                {{ tournament.description }}
              </div>

              <div class="tournament-metrics">
                <div class="metric-item">
                  <i class="fas fa-users"></i>
                  <span class="metric-value"
                    >{{ tournament.currentParticipants || 0 }}/{{
                      tournament.maxParticipants
                    }}</span
                  >
                  <span class="metric-label">Participantes</span>
                </div>
                <div class="metric-item">
                  <i class="fas fa-calendar-alt"></i>
                  <span class="metric-value">{{ formatDateShort(tournament.startDate) }}</span>
                  <span class="metric-label">Inicio</span>
                </div>
                <div class="metric-item">
                  <i class="fas fa-trophy"></i>
                  <span class="metric-value">{{ tournament.prizePool || '$500' }}</span>
                  <span class="metric-label">Premio</span>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="participation-progress">
                <div class="progress-bar">
                  <div
                    class="progress-fill"
                    [style.width.%]="getParticipationPercentage(tournament)"
                  ></div>
                </div>
                <span class="progress-text">
                  {{ getParticipationPercentage(tournament) }}% completo
                </span>
              </div>
            </div>

            <!-- Card Footer -->
            <div class="card-footer">
              <div class="tournament-tags">
                <span class="tag">{{ tournament.format || 'Eliminación' }}</span>
                @if (tournament.entryFee) {
                <span class="tag">{{ tournament.entryFee }}</span>
                } @if (tournament.featured) {
                <span class="tag featured">Destacado</span>
                }
              </div>

              <div class="card-actions">
                <button
                  class="btn-outline-modern"
                  (click)="viewTournamentDetails.emit(tournament.id)"
                >
                  <i class="fas fa-eye"></i>
                  <span>Ver Detalles</span>
                </button>

                <button
                  class="btn-primary-modern"
                  [disabled]="
                    !canJoinTournament(tournament) || joiningTournaments.has(tournament.id)
                  "
                  (click)="joinTournament(tournament.id)"
                >
                  <div class="btn-content">
                    @if (joiningTournaments.has(tournament.id)) {
                    <i class="fas fa-spinner fa-spin"></i>
                    } @else {
                    <i class="fas fa-plus"></i>
                    }
                    <span>{{ getJoinButtonText(tournament) }}</span>
                  </div>
                  <div class="btn-ripple"></div>
                </button>
              </div>
            </div>
          </div>
          }
        </div>
        }

        <!-- Empty State -->
        @if (!isLoading && filteredTournaments.length === 0) {
        <div class="empty-state-modern">
          <div class="empty-illustration">
            <i class="fas fa-trophy"></i>
            <div class="empty-particles">
              <div class="particle"></div>
              <div class="particle"></div>
              <div class="particle"></div>
            </div>
          </div>
          <h2>{{ searchTerm ? 'No se encontraron torneos' : 'No hay torneos disponibles' }}</h2>
          <p>
            {{
              searchTerm
                ? 'Intenta con otros términos de búsqueda'
                : 'Sé el primero en crear un torneo épico'
            }}
          </p>
          <button class="btn-primary-modern" (click)="createTournament()">
            <i class="fas fa-plus"></i>
            <span>Crear Primer Torneo</span>
          </button>
        </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      /* ===== HERO SECTION ===== */
      .hero-section {
        position: relative;
        min-height: 400px;
        display: flex;
        align-items: center;
        overflow: hidden;
        background: linear-gradient(
          135deg,
          #6366f1 0%,
          #8b5cf6 25%,
          #ec4899 50%,
          #f59e0b 75%,
          #ef4444 100%
        );
        margin-bottom: 1.5rem;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      }

      @media (min-width: 768px) {
        .hero-section {
          min-height: 500px;
          margin-bottom: 3rem;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
      }

      .hero-background {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.6) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255, 107, 107, 0.6) 0%, transparent 50%),
          radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.4) 0%, transparent 70%);
        animation: heroFloat 6s ease-in-out infinite;
      }

      @keyframes heroFloat {
        0%,
        100% {
          transform: translateY(0px);
        }
        50% {
          transform: translateY(-10px);
        }
      }

      .hero-content {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 95%;
        margin: 0 auto;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        align-items: center;
        text-align: center;
      }

      @media (min-width: 768px) {
        .hero-content {
          max-width: 90%;
          padding: 0 2rem;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 2rem;
          align-items: center;
          text-align: left;
        }
      }

      /* Ajuste específico para pantallas medianas (768px - 1360px) */
      @media (min-width: 768px) and (max-width: 1360px) {
        .hero-content {
          grid-template-columns: 1fr;
          text-align: center;
          gap: 2rem;
          max-width: 95%;
        }

        .hero-actions {
          justify-self: center;
          flex-direction: row;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
          max-width: 100%;
        }

        .btn-primary-hero,
        .btn-secondary-hero {
          min-width: 160px;
          padding: 0.875rem 1.25rem;
          font-size: 0.95rem;
          flex: 0 0 auto;
        }
      }

      /* Ajuste específico para el rango problemático (1200px - 1360px) */
      @media (min-width: 1200px) and (max-width: 1360px) {
        .hero-content {
          grid-template-columns: 1fr;
          text-align: center;
          gap: 2.5rem;
          max-width: 90%;
        }

        .hero-actions {
          justify-self: center;
          flex-direction: row;
          gap: 1.5rem;
          justify-content: center;
          align-items: center;
        }

        .btn-primary-hero,
        .btn-secondary-hero {
          min-width: 180px;
          padding: 1rem 1.5rem;
          font-size: 1rem;
        }
      }

      /* Ajuste para pantallas grandes (1360px+) */
      @media (min-width: 1360px) {
        .hero-content {
          grid-template-columns: 1fr auto;
          text-align: left;
          gap: 3rem;
        }

        .hero-actions {
          flex-direction: column;
          gap: 1rem;
          justify-self: end;
        }
      }

      @media (min-width: 1024px) {
        .hero-content {
          max-width: 85%;
        }
      }

      @media (min-width: 1280px) {
        .hero-content {
          max-width: 80%;
        }
      }

      @media (min-width: 1536px) {
        .hero-content {
          max-width: 75%;
          max-width: 1400px;
        }
      }

      .hero-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        background: rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(15px);
        padding: 0.5rem 1rem;
        border-radius: 50px;
        color: white;
        font-size: 0.75rem;
        font-weight: 600;
        margin-bottom: 0.75rem;
        border: 1px solid rgba(255, 255, 255, 0.3);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
      }

      @media (min-width: 768px) {
        .hero-badge {
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          font-size: 0.875rem;
          margin-bottom: 1rem;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
        }
      }

      .hero-title {
        font-size: 2rem;
        font-weight: 900;
        color: white;
        margin: 0 0 0.75rem 0;
        line-height: 1.1;
        text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.5);
      }

      @media (min-width: 640px) {
        .hero-title {
          font-size: 2.5rem;
        }
      }

      @media (min-width: 768px) {
        .hero-title {
          font-size: 3rem;
          margin: 0 0 1rem 0;
        }
      }

      @media (min-width: 1024px) {
        .hero-title {
          font-size: 3.5rem;
        }
      }

      .gradient-text {
        background: linear-gradient(45deg, #ffd700, #ffa500, #ff6b35);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.3));
      }

      .hero-subtitle {
        font-size: 1rem;
        color: rgba(255, 255, 255, 0.95);
        margin-bottom: 1.5rem;
        line-height: 1.6;
        max-width: 100%;
        text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.3);
      }

      @media (min-width: 768px) {
        .hero-subtitle {
          font-size: 1.125rem;
          margin-bottom: 2rem;
          max-width: 500px;
        }
      }

      @media (min-width: 1024px) {
        .hero-subtitle {
          font-size: 1.25rem;
        }
      }

      .hero-stats {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
        justify-content: center;
      }

      @media (min-width: 768px) {
        .hero-stats {
          gap: 2rem;
          margin-bottom: 2rem;
          justify-content: flex-start;
          flex-wrap: nowrap;
        }
      }

      .stat-item {
        text-align: center;
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(15px);
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 16px;
        padding: 1rem 1.25rem;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
        min-width: 80px;
      }

      @media (min-width: 768px) {
        .stat-item {
          border-radius: 20px;
          padding: 1.5rem 2rem;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
          min-width: auto;
        }
      }

      .stat-item:hover {
        transform: translateY(-3px);
        background: rgba(255, 255, 255, 0.25);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
      }

      @media (min-width: 768px) {
        .stat-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
        }
      }

      .stat-number {
        display: block;
        font-size: 1.75rem;
        font-weight: 900;
        color: #ffd700;
        text-shadow: 1px 1px 4px rgba(0, 0, 0, 0.4);
      }

      @media (min-width: 768px) {
        .stat-number {
          font-size: 2.5rem;
          text-shadow: 2px 2px 6px rgba(0, 0, 0, 0.4);
        }
      }

      .stat-label {
        display: block;
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.9);
        margin-top: 0.25rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        font-weight: 600;
      }

      @media (min-width: 768px) {
        .stat-label {
          font-size: 0.875rem;
          margin-top: 0.5rem;
          letter-spacing: 1px;
        }
      }

      .stat-divider {
        width: 1px;
        height: 30px;
        background: rgba(255, 255, 255, 0.3);
        display: none;
      }

      @media (min-width: 768px) {
        .stat-divider {
          display: block;
          height: 40px;
        }
      }

      .hero-actions {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        width: 100%;
        max-width: 400px;
        margin: 0 auto;
      }

      @media (min-width: 768px) {
        .hero-actions {
          gap: 1rem;
          width: auto;
          max-width: none;
          margin: 0;
        }
      }

      .btn-primary-hero {
        position: relative;
        background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
        color: white;
        border: none;
        padding: 0.875rem 1.5rem;
        border-radius: 12px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s ease;
        overflow: hidden;
        min-width: 180px;
        min-height: 44px;
        justify-content: center;
        touch-action: manipulation;
      }

      @media (min-width: 768px) {
        .btn-primary-hero {
          padding: 1rem 2rem;
          font-size: 1.1rem;
          min-width: 200px;
        }
      }

      .btn-primary-hero:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
      }

      @media (min-width: 768px) {
        .btn-primary-hero:hover {
          box-shadow: 0 10px 25px rgba(255, 107, 107, 0.4);
        }
      }

      .btn-primary-hero:active {
        transform: translateY(0);
        box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
      }

      .btn-glow {
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        transition: left 0.5s;
      }

      .btn-primary-hero:hover .btn-glow {
        left: 100%;
      }

      .btn-secondary-hero {
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.3);
        padding: 1rem 2rem;
        border-radius: 12px;
        font-size: 1.1rem;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s ease;
        min-width: 200px;
        justify-content: center;
      }

      .btn-secondary-hero:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: translateY(-1px);
      }

      .hero-decoration {
        position: absolute;
        top: 0;
        right: 0;
        width: 300px;
        height: 100%;
        pointer-events: none;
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
        color: white;
        font-size: 1.5rem;
        border: 1px solid rgba(255, 255, 255, 0.2);
      }

      .card-1 {
        top: 20%;
        right: 10%;
        animation: float1 4s ease-in-out infinite;
      }

      .card-2 {
        top: 50%;
        right: 25%;
        animation: float2 5s ease-in-out infinite;
      }

      .card-3 {
        top: 75%;
        right: 5%;
        animation: float3 6s ease-in-out infinite;
      }

      @keyframes float1 {
        0%,
        100% {
          transform: translateY(0px) rotate(0deg);
        }
        50% {
          transform: translateY(-20px) rotate(5deg);
        }
      }

      @keyframes float2 {
        0%,
        100% {
          transform: translateY(0px) rotate(0deg);
        }
        50% {
          transform: translateY(-15px) rotate(-3deg);
        }
      }

      @keyframes float3 {
        0%,
        100% {
          transform: translateY(0px) rotate(0deg);
        }
        50% {
          transform: translateY(-25px) rotate(7deg);
        }
      }

      /* ===== FILTERS SECTION ===== */
      .filters-section {
        background: var(--background-color);
        border-bottom: 1px solid var(--border-color);
        padding: 1rem 0;
        margin-bottom: 1.5rem;
      }

      @media (min-width: 768px) {
        .filters-section {
          padding: 2rem 0;
          margin-bottom: 2rem;
        }
      }

      .filters-container {
        width: 100%;
        max-width: 95%;
        margin: 0 auto;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
        backdrop-filter: blur(20px);
        border-radius: 16px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.3);
        margin-bottom: 1.5rem;
      }

      @media (min-width: 768px) {
        .filters-container {
          padding: 1.5rem 2rem;
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 2.5rem;
          align-items: center;
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.3);
          margin-bottom: 2rem;
        }
      }

      .search-box {
        position: relative;
        display: flex;
        align-items: center;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.08));
        border: 2px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 0.75rem 1rem;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        width: 100%;
      }

      @media (min-width: 768px) {
        .search-box {
          border-radius: 16px;
          padding: 1rem 1.25rem;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          width: auto;
        }
      }

      .search-box:focus-within {
        border-color: rgba(var(--primary-rgb), 0.6);
        box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.15), 0 8px 24px rgba(0, 0, 0, 0.15);
        transform: translateY(-2px);
      }

      .search-box i {
        color: var(--secondary-text);
        margin-right: 0.75rem;
      }

      .search-input {
        flex: 1;
        border: none;
        background: none;
        color: var(--primary-text);
        font-size: 1rem;
        outline: none;
      }

      .search-input::placeholder {
        color: var(--secondary-text);
      }

      .search-clear {
        background: none;
        border: none;
        color: var(--secondary-text);
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 4px;
        transition: all 0.2s ease;
      }

      .search-clear:hover {
        background: var(--error-bg);
        color: var(--error-text);
      }

      .filter-chips {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        justify-content: flex-start;
      }

      @media (min-width: 768px) {
        .filter-chips {
          gap: 0.75rem;
        }
      }

      .filter-chip {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.06));
        border: 2px solid rgba(255, 255, 255, 0.2);
        color: var(--primary-text);
        padding: 0.5rem 0.875rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        position: relative;
        overflow: hidden;
        min-height: 44px;
        min-width: 44px;
      }

      @media (min-width: 768px) {
        .filter-chip {
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          border-radius: 30px;
          font-size: 0.875rem;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        }
      }

      .filter-chip::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(
          45deg,
          transparent 30%,
          rgba(255, 255, 255, 0.1) 50%,
          transparent 70%
        );
        transform: translateX(-100%);
        transition: transform 0.6s ease;
      }

      .filter-chip:hover::before {
        transform: translateX(100%);
      }

      .filter-chip:hover {
        border-color: rgba(var(--primary-rgb), 0.5);
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      }

      .filter-chip.active {
        background: linear-gradient(135deg, var(--primary-color), rgba(var(--primary-rgb), 0.8));
        border-color: var(--primary-color);
        color: white;
        box-shadow: 0 8px 24px rgba(var(--primary-rgb), 0.3), 0 4px 16px rgba(0, 0, 0, 0.1);
      }

      .chip-count {
        background: rgba(255, 255, 255, 0.25);
        padding: 0.125rem 0.5rem;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: 700;
        backdrop-filter: blur(5px);
      }

      @media (min-width: 768px) {
        .chip-count {
          padding: 0.25rem 0.75rem;
          border-radius: 16px;
          font-size: 0.75rem;
        }
      }

      .filter-chip.active .chip-count {
        background: rgba(255, 255, 255, 0.35);
      }

      .view-options {
        display: flex;
        gap: 0.25rem;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.08));
        border: 2px solid rgba(255, 255, 255, 0.2);
        border-radius: 10px;
        padding: 0.375rem;
        backdrop-filter: blur(10px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        width: fit-content;
      }

      @media (min-width: 768px) {
        .view-options {
          gap: 0.5rem;
          border-radius: 12px;
          padding: 0.5rem;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        }
      }

      .view-btn {
        background: none;
        border: none;
        color: var(--text-secondary);
        padding: 0.625rem;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        position: relative;
        overflow: hidden;
        min-height: 44px;
        min-width: 44px;
      }

      @media (min-width: 768px) {
        .view-btn {
          padding: 0.75rem;
          border-radius: 8px;
          width: 44px;
          height: 44px;
        }
      }

      .view-btn::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
        opacity: 0;
        transition: opacity 0.3s ease;
        border-radius: 8px;
      }

      .view-btn:hover::before {
        opacity: 1;
      }

      .view-btn:hover {
        color: var(--primary-text);
        transform: translateY(-1px);
      }

      .view-btn.active {
        background: linear-gradient(135deg, var(--primary-color), rgba(var(--primary-rgb), 0.8));
        color: white;
        box-shadow: 0 4px 12px rgba(var(--primary-rgb), 0.3);
      }

      .view-btn.active {
        background: var(--primary-color);
        color: white;
      }

      /* ===== TOURNAMENTS GRID ===== */
      .tournaments-main {
        width: 100%;
        max-width: 95%;
        margin: 0 auto;
        padding: 0 2rem;
      }

      /* Responsive width adjustments */
      @media (min-width: 1200px) {
        .tournaments-main {
          max-width: 92%;
        }
      }

      @media (min-width: 1400px) {
        .tournaments-main {
          max-width: 90%;
        }
      }

      @media (min-width: 1600px) {
        .tournaments-main {
          max-width: 88%;
        }
      }

      @media (min-width: 1920px) {
        .tournaments-main {
          max-width: 85%;
        }
      }

      .loading-container {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        min-height: 400px;
        background: linear-gradient(
          135deg,
          rgba(var(--primary-color-rgb), 0.05),
          rgba(var(--accent-color-rgb), 0.05)
        );
        border-radius: 20px;
        margin: 2rem 0;
      }

      .loading-spinner {
        text-align: center;
        position: relative;
      }

      .spinner {
        width: 80px;
        height: 80px;
        position: relative;
        margin: 0 auto 2rem;
      }

      .spinner::before,
      .spinner::after {
        content: '';
        position: absolute;
        border-radius: 50%;
      }

      .spinner::before {
        width: 80px;
        height: 80px;
        border: 4px solid transparent;
        border-top: 4px solid var(--primary-color);
        border-right: 4px solid var(--primary-color);
        animation: spin 1.5s linear infinite;
      }

      .spinner::after {
        width: 60px;
        height: 60px;
        top: 10px;
        left: 10px;
        border: 4px solid transparent;
        border-bottom: 4px solid var(--accent-color);
        border-left: 4px solid var(--accent-color);
        animation: spin 1s linear infinite reverse;
      }

      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .loading-spinner p {
        color: var(--primary-text);
        font-size: 1.2rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        animation: pulse-text 2s ease-in-out infinite;
      }

      .loading-spinner .loading-subtitle {
        color: var(--secondary-text);
        font-size: 0.95rem;
        opacity: 0.8;
      }

      @keyframes pulse-text {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.6;
        }
      }

      .tournaments-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
        gap: 2rem;
        margin-top: 1rem;
      }

      .tournaments-grid.list-view {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .tournaments-grid.list-view .event-card-modern {
        display: grid;
        grid-template-columns: 300px 1fr auto;
        gap: 1.5rem;
        align-items: center;
      }

      .tournaments-grid.list-view .card-header {
        height: 200px;
      }

      .tournaments-grid.list-view .card-body {
        padding: 0;
      }

      .tournaments-grid.list-view .card-footer {
        padding: 0;
        justify-self: end;
      }
      /* Tailwind CSS Breakpoints */
      /* sm: 640px */
      @media (min-width: 640px) {
        .tournaments-grid {
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1rem;
          padding: 0;
          margin-bottom: 2rem;
        }
      }

      /* md: 768px */
      @media (min-width: 768px) {
        .tournaments-grid {
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }
      }

      /* lg: 1024px */
      @media (min-width: 1024px) {
        .tournaments-grid {
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2rem;
          margin-bottom: 3rem;
        }
      }

      /* xl: 1280px */
      @media (min-width: 1280px) {
        .tournaments-grid {
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 2rem;
        }
      }

      /* 2xl: 1536px */
      @media (min-width: 1536px) {
        .tournaments-grid {
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2.25rem;
        }
      }

      .tournaments-grid.list-view {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .tournament-card-modern {
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        transition: all 0.3s ease;
        border: 1px solid #f1f5f9;
        position: relative;
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      @media (min-width: 768px) {
        .tournament-card-modern {
          border-radius: 20px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
      }

      .tournament-card-modern:hover {
        transform: translateY(-4px);
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        border-color: #e2e8f0;
      }

      .tournament-card-modern:active {
        transform: translateY(-2px) scale(0.99);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
      }

      @media (min-width: 768px) {
        .tournament-card-modern:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
        }

        .tournament-card-modern:active {
          transform: translateY(-4px) scale(0.98);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.12);
        }
      }

      .tournament-card-modern.joining {
        transform: scale(0.98);
        opacity: 0.7;
      }

      /* ===== CARD HEADER ===== */
      .card-header {
        position: relative;
        height: 200px;
        overflow: hidden;
      }

      @media (min-width: 640px) {
        .card-header {
          height: 200px;
        }
      }

      @media (min-width: 768px) {
        .card-header {
          height: 200px;
        }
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

      .tournament-card-modern:hover .game-background {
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
        top: 0.75rem;
        left: 0.75rem;
        right: 0.75rem;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        z-index: 2;
      }

      @media (min-width: 768px) {
        .card-top {
          top: 1rem;
          left: 1rem;
          right: 1rem;
        }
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

      @media (min-width: 768px) {
        .status-badge-modern {
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          border-radius: 25px;
          font-size: 0.875rem;
          font-weight: 700;
          letter-spacing: 0.3px;
        }
      }

      .status-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        animation: pulse 2s infinite;
        box-shadow: 0 0 10px currentColor;
      }

      .status-upcoming .status-dot {
        background: #ffa500;
        color: #ffa500;
      }

      .status-active .status-dot {
        background: #4caf50;
        color: #4caf50;
      }

      .status-completed .status-dot {
        background: #9e9e9e;
        color: #9e9e9e;
      }

      @keyframes pulse {
        0% {
          opacity: 1;
        }
        50% {
          opacity: 0.5;
        }
        100% {
          opacity: 1;
        }
      }

      .card-menu {
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.2);
      }

      .menu-btn {
        background: none;
        border: none;
        color: white;
        padding: 0.75rem;
        cursor: pointer;
        border-radius: 8px;
        transition: all 0.2s ease;
        min-width: 44px;
        min-height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      .menu-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: scale(1.05);
      }

      .menu-btn:active {
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0.98);
      }

      .card-title-section {
        position: absolute;
        bottom: 0.75rem;
        left: 0.75rem;
        right: 0.75rem;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      @media (min-width: 768px) {
        .card-title-section {
          bottom: 1rem;
          left: 1rem;
          right: 1rem;
          gap: 1rem;
        }
      }

      .game-icon-container {
        flex-shrink: 0;
        width: 48px;
        height: 48px;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.15));
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(15px);
        border: 2px solid rgba(255, 255, 255, 0.3);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.4);
        position: relative;
        overflow: hidden;
      }

      @media (min-width: 768px) {
        .game-icon-container {
          width: 60px;
          height: 60px;
          border-radius: 16px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4);
        }
      }

      .game-icon-container::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(
          45deg,
          transparent 30%,
          rgba(255, 255, 255, 0.1) 50%,
          transparent 70%
        );
        transform: translateX(-100%);
        transition: transform 0.6s ease;
      }

      .tournament-card-modern:hover .game-icon-container::before {
        transform: translateX(100%);
      }

      .game-icon {
        font-size: 1.5rem;
        background: linear-gradient(45deg, #ffffff, #f0f0f0);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8));
        z-index: 2;
        position: relative;
      }

      @media (min-width: 768px) {
        .game-icon {
          font-size: 2rem;
        }
      }

      .title-content {
        flex: 1;
        min-width: 0;
      }

      .tournament-title-modern {
        color: white;
        font-size: 1.125rem;
        font-weight: 700;
        margin: 0 0 0.25rem 0;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.2;
      }

      @media (min-width: 640px) {
        .tournament-title-modern {
          font-size: 1.25rem;
          margin: 0 0 0.375rem 0;
        }
      }

      @media (min-width: 768px) {
        .tournament-title-modern {
          font-size: 1.5rem;
          margin: 0 0 0.5rem 0;
        }
      }

      .tournament-game {
        color: rgba(255, 255, 255, 0.9);
        font-size: 0.875rem;
        margin: 0;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      @media (min-width: 768px) {
        .tournament-game {
          font-size: 1rem;
        }
      }

      /* ===== CARD BODY ===== */
      .card-body {
        padding: 0.75rem;
      }

      @media (min-width: 640px) {
        .card-body {
          padding: 1rem;
        }
      }

      @media (min-width: 768px) {
        .card-body {
          padding: 1.5rem;
        }
      }

      .tournament-description-modern {
        color: var(--secondary-text);
        font-size: 0.875rem;
        line-height: 1.4;
        margin-bottom: 1rem;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      @media (min-width: 768px) {
        .tournament-description-modern {
          font-size: 0.95rem;
          line-height: 1.5;
          margin-bottom: 1.5rem;
        }
      }

      .tournament-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      @media (min-width: 768px) {
        .tournament-metrics {
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
      }

      .metric-item {
        text-align: center;
        padding: 0.875rem 0.5rem;
        background: linear-gradient(
          135deg,
          var(--background-color),
          rgba(var(--primary-color-rgb), 0.05)
        );
        border-radius: 8px;
        border: 1px solid var(--border-color);
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }

      @media (min-width: 768px) {
        .metric-item {
          padding: 1.25rem 1rem;
          border-radius: 12px;
        }
      }

      .metric-item::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      .metric-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        border-color: var(--primary-color);
      }

      .metric-item:hover::before {
        opacity: 1;
      }

      .metric-item i {
        color: var(--primary-text);
        font-size: 1.125rem;
        margin-bottom: 0.5rem;
        display: block;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1)) brightness(1.2);
        text-shadow: 0 0 15px rgba(255, 255, 255, 0.5), 0 0 30px rgba(255, 255, 255, 0.2);
        opacity: 1;
      }

      @media (min-width: 768px) {
        .metric-item i {
          font-size: 1.5rem;
          margin-bottom: 0.75rem;
        }
      }

      .metric-value {
        display: block;
        font-size: 1rem;
        font-weight: 800;
        color: var(--primary-text);
        margin-bottom: 0.25rem;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1), 0 0 10px rgba(255, 255, 255, 0.3);
        opacity: 1;
      }

      @media (min-width: 768px) {
        .metric-value {
          font-size: 1.25rem;
          margin-bottom: 0.5rem;
        }
      }

      .metric-label {
        display: block;
        font-size: 0.625rem;
        color: var(--secondary-text);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        font-weight: 600;
        text-shadow: 0 0 8px rgba(255, 255, 255, 0.2);
        opacity: 0.9;
      }

      @media (min-width: 768px) {
        .metric-label {
          font-size: 0.75rem;
          letter-spacing: 1px;
        }
      }

      .participation-progress {
        margin-bottom: 1.5rem;
      }

      .progress-bar {
        width: 100%;
        height: 8px;
        background: var(--border-color);
        border-radius: 6px;
        overflow: hidden;
        margin-bottom: 0.75rem;
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
      }

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
        border-radius: 6px;
        transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;
      }

      .progress-fill::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        animation: shimmer 2s infinite;
      }

      @keyframes shimmer {
        0% {
          transform: translateX(-100%);
        }
        100% {
          transform: translateX(100%);
        }
      }

      .progress-text {
        font-size: 0.875rem;
        color: var(--secondary-text);
        font-weight: 600;
      }

      /* ===== CARD FOOTER ===== */
      .card-footer {
        padding: 0 0.75rem 0.75rem;
      }

      @media (min-width: 640px) {
        .card-footer {
          padding: 0 1rem 1rem;
        }
      }

      @media (min-width: 768px) {
        .card-footer {
          padding: 0 1.5rem 1.5rem;
        }
      }

      .tournament-tags {
        display: flex;
        gap: 0.375rem;
        margin-bottom: 0.75rem;
        flex-wrap: wrap;
      }

      @media (min-width: 768px) {
        .tournament-tags {
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
      }

      .tag {
        background: var(--secondary-bg);
        color: var(--secondary-text);
        padding: 0.1875rem 0.5rem;
        border-radius: 8px;
        font-size: 0.625rem;
        font-weight: 500;
        border: 1px solid var(--border-color);
      }

      @media (min-width: 768px) {
        .tag {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
        }
      }

      .tag.featured {
        background: linear-gradient(45deg, #ffd700, #ffa500);
        color: white;
        border: none;
      }

      .card-actions {
        display: flex;
        gap: 0.5rem;
        flex-direction: column;
      }

      @media (min-width: 640px) {
        .card-actions {
          flex-direction: row;
          gap: 0.75rem;
        }
      }

      .btn-outline-modern {
        flex: 1;
        background: none;
        border: 2px solid var(--border-color);
        color: var(--primary-text);
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        position: relative;
        overflow: hidden;
        min-height: 44px;
        min-width: 44px;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      @media (min-width: 768px) {
        .btn-outline-modern {
          padding: 0.875rem 1.25rem;
          border-radius: 12px;
          gap: 0.5rem;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
      }

      .btn-outline-modern::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(var(--primary-color-rgb), 0.1),
          transparent
        );
        transition: left 0.6s ease;
      }

      .btn-outline-modern:hover {
        border-color: var(--primary-color);
        background: var(--primary-color);
        color: white;
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(var(--primary-color-rgb), 0.3);
      }

      .btn-outline-modern:active {
        transform: translateY(0);
        box-shadow: 0 4px 12px rgba(var(--primary-color-rgb), 0.2);
        background: var(--primary-color);
        border-color: var(--primary-color);
        color: white;
      }

      .btn-outline-modern:hover::before {
        left: 100%;
      }

      .btn-primary-modern {
        flex: 1;
        position: relative;
        background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
        border: none;
        color: white;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.875rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(var(--primary-color-rgb), 0.25);
        min-height: 44px;
        min-width: 44px;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      @media (min-width: 640px) {
        .btn-primary-modern {
          flex: 2;
        }
      }

      @media (min-width: 768px) {
        .btn-primary-modern {
          padding: 0.875rem 1.25rem;
          border-radius: 12px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 15px rgba(var(--primary-color-rgb), 0.3);
        }
      }

      .btn-primary-modern::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.6s ease;
      }

      .btn-primary-modern:hover:not(:disabled) {
        transform: translateY(-3px) scale(1.02);
        box-shadow: 0 12px 30px rgba(var(--primary-color-rgb), 0.4);
      }

      .btn-primary-modern:active:not(:disabled) {
        transform: translateY(-1px) scale(0.98);
        box-shadow: 0 6px 18px rgba(var(--primary-color-rgb), 0.3);
        background: linear-gradient(
          135deg,
          color-mix(in srgb, var(--primary-color) 90%, black),
          color-mix(in srgb, var(--accent-color) 90%, black)
        );
      }

      .btn-primary-modern:hover:not(:disabled)::before {
        left: 100%;
      }

      .btn-primary-modern:disabled {
        opacity: 0.8;
        cursor: not-allowed;
        transform: none;
        background: var(--secondary-bg) !important;
        color: var(--secondary-text) !important;
        border: 1px solid var(--border-color);
      }

      .btn-primary-modern:disabled .btn-content span {
        color: var(--secondary-text) !important;
        font-weight: 500;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
      }

      .btn-content {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        position: relative;
        z-index: 2;
      }

      .btn-ripple {
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        transition: left 0.5s;
      }

      .btn-primary-modern:hover .btn-ripple {
        left: 100%;
      }

      /* ===== EMPTY STATE ===== */
      .empty-state-modern {
        text-align: center;
        padding: 2rem 1rem;
        background: linear-gradient(
          135deg,
          var(--surface-color),
          rgba(var(--primary-color-rgb), 0.02)
        );
        border-radius: 16px;
        border: 2px dashed rgba(var(--primary-color-rgb), 0.3);
        margin: 1.5rem 0;
        position: relative;
        overflow: hidden;
      }

      @media (min-width: 768px) {
        .empty-state-modern {
          padding: 5rem 3rem;
          border-radius: 24px;
          margin: 3rem 0;
        }
      }

      .empty-state-modern::before {
        content: '';
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background: radial-gradient(
          circle,
          rgba(var(--primary-color-rgb), 0.05) 0%,
          transparent 70%
        );
        animation: rotate 20s linear infinite;
      }

      @keyframes rotate {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      .empty-illustration {
        position: relative;
        display: inline-block;
        margin-bottom: 1.5rem;
        z-index: 2;
      }

      @media (min-width: 768px) {
        .empty-illustration {
          margin-bottom: 3rem;
        }
      }

      .empty-illustration i {
        font-size: 3rem;
        background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
        animation: bounce 3s ease-in-out infinite;
      }

      @media (min-width: 768px) {
        .empty-illustration i {
          font-size: 6rem;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
        }
      }

      @keyframes bounce {
        0%,
        100% {
          transform: translateY(0px) scale(1);
        }
        50% {
          transform: translateY(-10px) scale(1.05);
        }
      }

      .empty-particles {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
      }

      .particle {
        position: absolute;
        width: 6px;
        height: 6px;
        background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
        border-radius: 50%;
        opacity: 0.8;
        box-shadow: 0 0 10px currentColor;
      }

      .particle:nth-child(1) {
        top: 20%;
        left: 20%;
        animation: float 3s ease-in-out infinite;
      }

      .particle:nth-child(2) {
        top: 30%;
        right: 25%;
        animation: float 4s ease-in-out infinite 1s;
      }

      .particle:nth-child(3) {
        bottom: 25%;
        left: 30%;
        animation: float 5s ease-in-out infinite 2s;
      }

      @keyframes float {
        0%,
        100% {
          transform: translateY(0px) scale(1);
          opacity: 0.8;
        }
        50% {
          transform: translateY(-15px) scale(1.2);
          opacity: 1;
        }
      }

      .empty-state-modern h2 {
        color: var(--primary-text);
        font-size: 1.25rem;
        font-weight: 700;
        margin-bottom: 0.75rem;
        position: relative;
        z-index: 2;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      }

      @media (min-width: 768px) {
        .empty-state-modern h2 {
          font-size: 2rem;
          margin-bottom: 1rem;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
      }

      .empty-state-modern p {
        color: var(--secondary-text);
        font-size: 0.875rem;
        margin-bottom: 1.5rem;
        position: relative;
        z-index: 2;
        max-width: 300px;
        margin-left: auto;
        margin-right: auto;
        line-height: 1.5;
      }

      @media (min-width: 768px) {
        .empty-state-modern p {
          font-size: 1.1rem;
          margin-bottom: 3rem;
          max-width: 400px;
          line-height: 1.6;
        }
      }

      /* ===== RESPONSIVE DESIGN ===== */
      @media (max-width: 1024px) {
        .filters-container {
          grid-template-columns: 1fr;
          gap: 1.5rem;
          padding: 1.25rem 1.5rem;
        }

        .filter-chips {
          justify-content: center;
        }

        .view-options {
          justify-self: center;
        }
      }

      @media (max-width: 768px) {
        .hero-content {
          grid-template-columns: 1fr;
          text-align: center;
          gap: 2rem;
        }

        .hero-title {
          font-size: 2.5rem;
        }

        .hero-stats {
          justify-content: center;
        }

        .filters-container {
          grid-template-columns: 1fr;
          gap: 1.25rem;
          padding: 1rem 1.25rem;
          margin: 0 1rem 2rem 1rem;
        }

        .search-box {
          padding: 0.875rem 1rem;
        }

        .filter-chips {
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .filter-chip {
          padding: 0.625rem 1rem;
          font-size: 0.8rem;
        }

        .tournaments-grid {
          grid-template-columns: 1fr;
          gap: 1.5rem;
          padding: 0 1rem;
        }

        .hero-decoration {
          display: none;
        }

        .card-actions {
          flex-direction: column;
          gap: 0.75rem;
        }

        .btn-outline-modern,
        .btn-primary-modern {
          flex: none;
          width: 100%;
        }

        .game-icon-container {
          width: 50px;
          height: 50px;
        }

        .game-icon {
          font-size: 1.5rem;
        }

        .tournament-title-modern {
          font-size: 1.1rem;
        }
      }

      @media (max-width: 480px) {
        .hero-section {
          min-height: 400px;
          padding: 2rem 1rem;
        }

        .hero-title {
          font-size: 2rem;
          line-height: 1.2;
        }

        .hero-stats {
          flex-direction: column;
          gap: 1rem;
        }

        .stat-divider {
          display: none;
        }

        .filters-container {
          padding: 0.875rem 1rem;
          margin: 0 0.5rem 1.5rem 0.5rem;
          border-radius: 16px;
        }

        .search-box {
          padding: 0.75rem 0.875rem;
          border-radius: 12px;
        }

        .filter-chips {
          gap: 0.375rem;
        }

        .filter-chip {
          padding: 0.5rem 0.875rem;
          font-size: 0.75rem;
          border-radius: 20px;
        }

        .chip-count {
          padding: 0.125rem 0.5rem;
          font-size: 0.7rem;
        }

        .view-options {
          padding: 0.375rem;
          border-radius: 10px;
        }

        .view-btn {
          width: 36px;
          height: 36px;
          padding: 0.5rem;
        }

        .tournament-metrics {
          grid-template-columns: 1fr;
          gap: 0.75rem;
        }

        .tournaments-main {
          padding: 0 0.5rem;
        }

        .tournaments-grid {
          padding: 0;
          gap: 1rem;
        }

        .card-title-section {
          gap: 0.75rem;
        }

        .game-icon-container {
          width: 45px;
          height: 45px;
        }

        .game-icon {
          font-size: 1.25rem;
        }

        .tournament-title-modern {
          font-size: 1rem;
          line-height: 1.3;
        }

        .tournament-game {
          font-size: 0.8rem;
        }
      }

      /* ===== DARK THEME ===== */
      .dark .tournament-card-modern {
        background: #1e293b;
        border-color: #334155;
      }

      .dark .tournament-card-modern:hover {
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
        color: #e2e8f0;
      }

      .dark .tag:hover {
        background: #475569;
      }
    `,
  ],
})
export class TournamentsComponent implements OnInit {
  @Output() viewTournamentDetails = new EventEmitter<string>();
  @Output() createTournamentEvent = new EventEmitter<void>();

  tournaments: any[] = [];
  filteredTournaments: any[] = [];
  isLoading = false;
  currentUser: any = null;
  joiningTournaments: Set<string> = new Set();

  // Search and Filter Properties
  searchTerm = '';
  selectedStatus = 'all';
  viewMode: 'grid' | 'list' = 'grid';

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadTournaments();
    this.filteredTournaments = this.tournaments;
  }

  // Search and Filter Methods
  onSearch() {
    this.applyFilters();
  }

  clearSearch() {
    this.searchTerm = '';
    this.applyFilters();
  }

  filterByStatus(status: string) {
    this.selectedStatus = status;
    this.applyFilters();
  }

  setViewMode(mode: 'grid' | 'list') {
    this.viewMode = mode;
  }

  private applyFilters() {
    let filtered = [...this.tournaments];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (tournament) =>
          tournament.name.toLowerCase().includes(term) ||
          tournament.game.toLowerCase().includes(term) ||
          tournament.description.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter((tournament) => tournament.status === this.selectedStatus);
    }

    this.filteredTournaments = filtered;
  }

  // Utility Methods
  getStatusCount(status: string): number {
    return this.tournaments.filter((t) => t.status === status).length;
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      UPCOMING: 'Próximo',
      ACTIVE: 'En Vivo',
      COMPLETED: 'Finalizado',
    };
    return statusMap[status] || status;
  }

  getGameImage(game: string): string {
    // Return game-specific background images with responsive variants
    const gameImages: { [key: string]: string } = {
      'League of Legends': '/assets/games/lol-bg.webp',
      Valorant: '/assets/games/valorant-bg.webp',
      CS2: '/assets/games/cs2-bg.webp',
      Fortnite: '/assets/games/fortnite-bg.webp',
      'Street Fighter 6': '/assets/games/sf6-bg.webp',
      'Tekken 8': '/assets/games/tekken8-bg.webp',
    };
    return gameImages[game] || '/assets/games/default-bg.webp';
  }

  getGameImageMobile(game: string): string {
    // Return mobile-optimized versions (smaller file size)
    const gameImagesMobile: { [key: string]: string } = {
      'League of Legends': '/assets/games/mobile/lol-bg-mobile.webp',
      Valorant: '/assets/games/mobile/valorant-bg-mobile.webp',
      CS2: '/assets/games/mobile/cs2-bg-mobile.webp',
      Fortnite: '/assets/games/mobile/fortnite-bg-mobile.webp',
      'Street Fighter 6': '/assets/games/mobile/sf6-bg-mobile.webp',
      'Tekken 8': '/assets/games/mobile/tekken8-bg-mobile.webp',
    };
    return gameImagesMobile[game] || '/assets/games/mobile/default-bg-mobile.webp';
  }

  isMobile(): boolean {
    return window.innerWidth < 768;
  }

  formatDateShort(date: string): string {
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
    });
  }

  getParticipationPercentage(tournament: any): number {
    const current = tournament.currentParticipants || 0;
    const max = tournament.maxParticipants || 1;
    return Math.round((current / max) * 100);
  }

  trackByTournament(index: number, tournament: any): any {
    return tournament.id;
  }

  loadTournaments() {
    this.isLoading = true;
    this.apiService.getTournaments().subscribe({
      next: (response) => {
        // El backend devuelve { data: [...], meta: {...} }
        this.tournaments = response.data || response || [];
        this.applyFilters(); // Apply filters after loading
        this.isLoading = false;
        console.log('Torneos cargados:', this.tournaments);
      },
      error: (error: any) => {
        console.error('Error loading tournaments:', error);
        this.isLoading = false;
        // Mock data for demonstration
        this.tournaments = [
          {
            id: '1',
            name: 'Torneo de Prueba',
            description: 'Un torneo de demostración para probar la funcionalidad',
            game: 'Street Fighter 6',
            maxParticipants: 32,
            startDate: new Date(),
            status: 'UPCOMING',
          },
        ];
        this.filteredTournaments = [];
      },
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  createTournament() {
    console.log('🎯 createTournament() called - emitting createTournamentEvent');
    this.createTournamentEvent.emit();
  }

  canJoinTournament(tournament: any): boolean {
    if (!this.currentUser || !tournament) return false;

    // Check if already joined
    const alreadyJoined = tournament.participants?.some(
      (p: any) => p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
    if (alreadyJoined) return false;

    // Check if tournament is full
    if (
      tournament.maxParticipants &&
      tournament.participants?.length >= tournament.maxParticipants
    ) {
      return false;
    }

    // Check if registration is still open
    if (tournament.registrationDeadline) {
      const deadline = new Date(tournament.registrationDeadline);
      if (new Date() > deadline) return false;
    }

    // Check tournament status
    return tournament.status === 'UPCOMING';
  }

  getJoinButtonText(tournament: any): string {
    if (this.joiningTournaments.has(tournament.id)) return 'Uniéndose...';
    if (!this.currentUser) return 'Inicia sesión';

    const alreadyJoined = tournament.participants?.some(
      (p: any) => p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
    if (alreadyJoined) return 'Ya participas';

    if (
      tournament.maxParticipants &&
      tournament.participants?.length >= tournament.maxParticipants
    ) {
      return 'Torneo lleno';
    }

    if (tournament.registrationDeadline) {
      const deadline = new Date(tournament.registrationDeadline);
      if (new Date() > deadline) return 'Registro cerrado';
    }

    if (tournament.status !== 'UPCOMING') {
      return 'No disponible';
    }

    return 'Unirse';
  }

  isUserParticipating(tournament: any): boolean {
    if (!this.currentUser || !tournament.participants) return false;
    return tournament.participants.some(
      (p: any) => p.userId === this.currentUser.id || p.user?.id === this.currentUser.id
    );
  }

  viewTournament(id: string) {
    this.viewTournamentDetails.emit(id);
  }

  joinTournament(id: string) {
    if (this.joiningTournaments.has(id)) return;

    this.joiningTournaments.add(id);
    this.apiService.joinTournament(id).subscribe({
      next: (response) => {
        console.log('Successfully joined tournament:', response);
        this.joiningTournaments.delete(id);
        // Refresh tournaments list to get updated participant data
        this.loadTournaments();
      },
      error: (error: any) => {
        console.error('Error joining tournament:', error);
        this.joiningTournaments.delete(id);
        alert('Error al unirse al torneo: ' + (error.error?.message || error.message));
      },
    });
  }

  getGameIcon(gameName: string): string {
    const gameIcons: { [key: string]: string } = {
      'Street Fighter 6': 'fas fa-fist-raised',
      'Tekken 8': 'fas fa-dragon',
      'Mortal Kombat 1': 'fas fa-skull-crossbones',
      'Guilty Gear Strive': 'fas fa-sword',
      'King of Fighters XV': 'fas fa-crown',
      'Dragon Ball FighterZ': 'fas fa-bolt',
      'Granblue Fantasy Versus': 'fas fa-magic',
      BlazBlue: 'fas fa-fire',
      'Soul Calibur VI': 'fas fa-shield-alt',
      'Injustice 2': 'fas fa-mask',
      'Marvel vs Capcom': 'fas fa-star',
      'Super Smash Bros Ultimate': 'fas fa-gamepad',
      'Super Smash Bros Melee': 'fas fa-trophy',
      Valorant: 'fas fa-crosshairs',
      'Counter-Strike 2': 'fas fa-bullseye',
      'League of Legends': 'fas fa-chess-king',
      'Dota 2': 'fas fa-chess-queen',
      'Rocket League': 'fas fa-rocket',
      Fortnite: 'fas fa-parachute-box',
      'Apex Legends': 'fas fa-mountain',
    };

    return gameIcons[gameName] || 'fas fa-gamepad';
  }
}
