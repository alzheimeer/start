import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TournamentTree } from './tournament-tree';

describe('TournamentTree', () => {
  let component: TournamentTree;
  let fixture: ComponentFixture<TournamentTree>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TournamentTree]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TournamentTree);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
