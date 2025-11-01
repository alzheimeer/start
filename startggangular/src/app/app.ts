import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LayoutService, LayoutType } from './services/layout.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  protected readonly title = signal('startggangular');
  currentLayout: LayoutType = 'main';
  private subscription = new Subscription();

  constructor(
    private router: Router,
    private layoutService: LayoutService
  ) {}

  ngOnInit() {
    // Escuchar cambios de ruta para determinar el layout
    this.subscription.add(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        this.setLayoutBasedOnRoute(event.url);
      })
    );

    // Escuchar cambios en el servicio de layout
    this.subscription.add(
      this.layoutService.layoutType$.subscribe(layoutType => {
        this.currentLayout = layoutType;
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
