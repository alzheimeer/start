import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TournamentStats } from './tournament-stats';

describe('TournamentStats', () => {
  let component: TournamentStats;
  let fixture: ComponentFixture<TournamentStats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TournamentStats]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TournamentStats);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
