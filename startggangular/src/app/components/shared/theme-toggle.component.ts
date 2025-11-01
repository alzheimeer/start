import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { ThemeService, Theme } from '../../services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      (click)="toggleTheme()"
      [title]="currentTheme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'"
      class="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-md hover:bg-gray-50"
      [class.text-yellow-500]="currentTheme === 'light'"
      [class.text-blue-400]="currentTheme === 'dark'">
      <i [class]="currentTheme === 'light' ? 'fas fa-moon text-lg' : 'fas fa-sun text-lg'"></i>
    </button>
  `,
  styles: [`
    .theme-toggle-btn {
      transition: all 0.3s ease;
    }
    
    .theme-toggle-btn:hover {
      transform: scale(1.1);
    }
  `]
})
export class ThemeToggleComponent implements OnInit, OnDestroy {
  currentTheme: Theme = 'light';
  private destroy$ = new Subject<void>();

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme: Theme) => {
        this.currentTheme = theme;
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}