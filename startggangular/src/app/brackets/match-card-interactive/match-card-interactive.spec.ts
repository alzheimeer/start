import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatchCardInteractive } from './match-card-interactive';

describe('MatchCardInteractive', () => {
  let component: MatchCardInteractive;
  let fixture: ComponentFixture<MatchCardInteractive>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatchCardInteractive]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatchCardInteractive);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
