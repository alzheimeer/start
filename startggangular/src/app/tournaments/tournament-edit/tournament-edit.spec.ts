import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TournamentEdit } from './tournament-edit';

describe('TournamentEdit', () => {
  let component: TournamentEdit;
  let fixture: ComponentFixture<TournamentEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TournamentEdit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TournamentEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
