import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BuscadorToolbar } from './buscador-toolbar';

describe('BuscadorToolbar', () => {
  let component: BuscadorToolbar;
  let fixture: ComponentFixture<BuscadorToolbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscadorToolbar],
    }).compileComponents();

    fixture = TestBed.createComponent(BuscadorToolbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
