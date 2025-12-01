import { Component, signal, OnInit, OnDestroy, effect } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LayoutService, LayoutType } from './services/layout.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  protected readonly title = signal('startggangular');
  readonly currentLayout = signal<LayoutType>('main');
  private subscription = new Subscription();

  constructor(
    private router: Router,
    private layoutService: LayoutService
  ) {
    // Effect para reaccionar a cambios en el layout service
    effect(() => {
      this.currentLayout.set(this.layoutService.layoutType());
    });
  }

  ngOnInit() {
    // Escuchar cambios de ruta para determinar el layout
    this.subscription.add(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        this.setLayoutBasedOnRoute(event.url);
      })
    );

    // Establecer layout inicial
    this.setLayoutBasedOnRoute(this.router.url);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  private setLayoutBasedOnRoute(url: string) {
    if (url.includes('/dashboard')) {
      this.layoutService.setLayoutType('dashboard');
    } else if (url.includes('/login') || url.includes('/register')) {
      this.layoutService.setLayoutType('auth');
    } else {
      this.layoutService.setLayoutType('main');
    }
  }
}
