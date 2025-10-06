import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatchSchedule } from './match-schedule';

describe('MatchSchedule', () => {
  let component: MatchSchedule;
  let fixture: ComponentFixture<MatchSchedule>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchSchedule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatchSchedule);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
