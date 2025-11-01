import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type LayoutType = 'main' | 'dashboard' | 'auth';

@Injectable({
  providedIn: 'root'
})
export class LayoutService {
  private layoutTypeSubject = new BehaviorSubject<LayoutType>('main');
  public layoutType$: Observable<LayoutType> = this.layoutTypeSubject.asObservable();

  setLayoutType(layoutType: LayoutType): void {
    this.layoutTypeSubject.next(layoutType);
  }

  getCurrentLayoutType(): LayoutType {
    return this.layoutTypeSubject.value;
  }
}