import { TestBed } from '@angular/core/testing';
import { VitrinaService } from './vitrina-service';

describe('VitrinaService', () => {
  let service: VitrinaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VitrinaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
