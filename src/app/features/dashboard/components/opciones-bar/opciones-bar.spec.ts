import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OpcionesBar } from './opciones-bar';

describe('OpcionesBar', () => {
  let component: OpcionesBar;
  let fixture: ComponentFixture<OpcionesBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpcionesBar],
    }).compileComponents();

    fixture = TestBed.createComponent(OpcionesBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
