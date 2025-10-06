import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TournamentManagement } from './tournament-management';

describe('TournamentManagement', () => {
  let component: TournamentManagement;
  let fixture: ComponentFixture<TournamentManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TournamentManagement]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TournamentManagement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
