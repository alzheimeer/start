import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" (click)="closeModal()">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md mx-4" (click)="$event.stopPropagation()">
        <!-- Modal Header -->
        <div class="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 class="text-xl font-semibold text-gray-900">
            {{ isLoginMode() ? 'Iniciar Sesión' : 'Crear Cuenta' }}
          </h2>
          <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600 transition-colors">
            <i class="fas fa-times text-xl"></i>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-6">
          <!-- Toggle Buttons -->
          <div class="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button 
              (click)="setMode('login')"
              [class]="isLoginMode() ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600'"
              class="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200">
              Iniciar Sesión
            </button>
            <button 
              (click)="setMode('register')"
              [class]="!isLoginMode() ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600'"
              class="flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200">
              Registrarse
            </button>
          </div>

          <!-- Login Form -->
          @if (isLoginMode()) {
            <form (ngSubmit)="onLogin()" class="space-y-4">
              <div>
                <label for="loginEmail" class="block text-sm font-medium text-gray-700 mb-1">
                  Email o Usuario
                </label>
                <input
                  id="loginEmail"
                  type="text"
                  [(ngModel)]="loginForm.emailOrUsername"
                  name="emailOrUsername"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Ingresa tu email o usuario">
              </div>
              <div>
                <label for="loginPassword" class="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña
                </label>
                <input
                  id="loginPassword"
                  type="password"
                  [(ngModel)]="loginForm.password"
                  name="password"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Ingresa tu contraseña">
              </div>
              <button
                type="submit"
                [disabled]="isLoading()"
                class="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200">
                @if (!isLoading()) {
                  <span>Iniciar Sesión</span>
                } @else {
                  <span class="flex items-center justify-center">
                    <i class="fas fa-spinner fa-spin mr-2"></i>
                    Iniciando...
                  </span>
                }
              </button>
            </form>
          }

          <!-- Register Form -->
          @if (!isLoginMode()) {
            <form (ngSubmit)="onRegister()" class="space-y-4">
              <div>
                <label for="registerUsername" class="block text-sm font-medium text-gray-700 mb-1">
                  Usuario
                </label>
                <input
                  id="registerUsername"
                  type="text"
                  [(ngModel)]="registerForm.username"
                  name="username"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Elige un nombre de usuario">
              </div>
              <div>
                <label for="registerEmail" class="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="registerEmail"
                  type="email"
                  [(ngModel)]="registerForm.email"
                  name="email"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Ingresa tu email">
              </div>
              <div>
                <label for="registerPassword" class="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña
                </label>
                <input
                  id="registerPassword"
                  type="password"
                  [(ngModel)]="registerForm.password"
                  name="password"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Crea una contraseña">
              </div>
              <button
                type="submit"
                [disabled]="isLoading()"
                class="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200">
                @if (!isLoading()) {
                  <span>Crear Cuenta</span>
                } @else {
                  <span class="flex items-center justify-center">
                    <i class="fas fa-spinner fa-spin mr-2"></i>
                    Creando...
                  </span>
                }
              </button>
            </form>
          }

          <!-- Error Message -->
          @if (errorMessage()) {
            <div class="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p class="text-sm text-red-600">{{ errorMessage() }}</p>
            </div>
          }

          <!-- Success Message -->
          @if (successMessage()) {
            <div class="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <p class="text-sm text-green-600">{{ successMessage() }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DashboardAuthModalComponent {
  @Output() closeModalEvent = new EventEmitter<void>();
  @Output() loginSuccess = new EventEmitter<void>();

  private mode = signal<'login' | 'register'>('login');
  private loading = signal(false);
  private error = signal<string | null>(null);
  private success = signal<string | null>(null);

  loginForm = {
    emailOrUsername: '',
    password: ''
  };

  registerForm = {
    username: '',
    email: '',
    password: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  isLoginMode() {
    return this.mode() === 'login';
  }

  isLoading() {
    return this.loading();
  }

  errorMessage() {
    return this.error();
  }

  successMessage() {
    return this.success();
  }

  setMode(mode: 'login' | 'register') {
    this.mode.set(mode);
    this.clearMessages();
  }

  closeModal() {
    this.closeModalEvent.emit();
  }

  onLogin() {
    if (!this.loginForm.emailOrUsername || !this.loginForm.password) {
      this.error.set('Por favor completa todos los campos');
      return;
    }

    this.loading.set(true);
    this.clearMessages();

    // Llamar al AuthService con los parámetros separados
    this.authService.login(this.loginForm.emailOrUsername, this.loginForm.password).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.success.set('¡Inicio de sesión exitoso!');
        setTimeout(() => {
          this.loginSuccess.emit();
          this.closeModal();
        }, 1000);
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.message || 'Error al iniciar sesión. Verifica tus credenciales.');
      }
    });
  }

  onRegister() {
    if (!this.registerForm.username || !this.registerForm.email || !this.registerForm.password) {
      this.error.set('Por favor completa todos los campos');
      return;
    }

    if (this.registerForm.password.length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    this.loading.set(true);
    this.clearMessages();

    this.authService.register(this.registerForm).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.success.set('¡Cuenta creada exitosamente!');
        setTimeout(() => {
          this.loginSuccess.emit();
          this.closeModal();
        }, 1000);
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.message || 'Error al crear la cuenta. Intenta con otros datos.');
      }
    });
  }

  private clearMessages() {
    this.error.set(null);
    this.success.set(null);
  }
}