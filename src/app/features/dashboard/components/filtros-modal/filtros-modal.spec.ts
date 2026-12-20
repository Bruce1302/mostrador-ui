import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FiltrosModal } from './filtros-modal';

describe('FiltrosModal', () => {
  let component: FiltrosModal;
  let fixture: ComponentFixture<FiltrosModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FiltrosModal],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltrosModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
