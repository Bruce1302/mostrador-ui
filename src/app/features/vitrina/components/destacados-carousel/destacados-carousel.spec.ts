import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DestacadosCarousel } from './destacados-carousel';

describe('DestacadosCarousel', () => {
  let component: DestacadosCarousel;
  let fixture: ComponentFixture<DestacadosCarousel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DestacadosCarousel],
    }).compileComponents();

    fixture = TestBed.createComponent(DestacadosCarousel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
