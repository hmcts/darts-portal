import { TestBed } from '@angular/core/testing';
import { CaseLinkImportService } from './case-link-import.service';

describe('CaseLinkImportService', () => {
  let service: CaseLinkImportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CaseLinkImportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
