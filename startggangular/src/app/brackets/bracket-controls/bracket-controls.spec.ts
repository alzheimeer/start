import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BracketControls } from './bracket-controls';

describe('BracketControls', () => {
  let component: BracketControls;
  let fixture: ComponentFixture<BracketControls>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BracketControls]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BracketControls);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
