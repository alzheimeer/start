import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlayerPerformance } from './player-performance';

describe('PlayerPerformance', () => {
  let component: PlayerPerformance;
  let fixture: ComponentFixture<PlayerPerformance>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerPerformance]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlayerPerformance);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
