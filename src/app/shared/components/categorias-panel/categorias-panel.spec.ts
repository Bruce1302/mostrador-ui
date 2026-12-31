import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriasPanel } from './categorias-panel';

describe('CategoriasPanel', () => {
  let component: CategoriasPanel;
  let fixture: ComponentFixture<CategoriasPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriasPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriasPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
