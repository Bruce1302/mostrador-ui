import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TiendaPerfilModal } from './tienda-perfil-modal';

describe('TiendaPerfilModal', () => {
  let component: TiendaPerfilModal;
  let fixture: ComponentFixture<TiendaPerfilModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TiendaPerfilModal],
    }).compileComponents();

    fixture = TestBed.createComponent(TiendaPerfilModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
