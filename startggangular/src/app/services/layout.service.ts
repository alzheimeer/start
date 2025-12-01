import { Injectable, signal } from '@angular/core';

export type LayoutType = 'main' | 'dashboard' | 'auth';

@Injectable({
  providedIn: 'root'
})
export class LayoutService {
  private readonly _layoutType = signal<LayoutType>('main');
  
  // Readonly signal para acceso externo
  readonly layoutType = this._layoutType.asReadonly();

  setLayoutType(layoutType: LayoutType): void {
    this._layoutType.set(layoutType);
  }

  getCurrentLayoutType(): LayoutType {
    return this._layoutType();
  }
}