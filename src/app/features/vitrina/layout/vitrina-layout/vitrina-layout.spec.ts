import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VitrinaLayout } from './vitrina-layout';

describe('VitrinaLayout', () => {
  let component: VitrinaLayout;
  let fixture: ComponentFixture<VitrinaLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VitrinaLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(VitrinaLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
