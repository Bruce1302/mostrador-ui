import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VitrinaProductosGrid } from './vitrina-productos-grid';

describe('VitrinaProductosGrid', () => {
  let component: VitrinaProductosGrid;
  let fixture: ComponentFixture<VitrinaProductosGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VitrinaProductosGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(VitrinaProductosGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
