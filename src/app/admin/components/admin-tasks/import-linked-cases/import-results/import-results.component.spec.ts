import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportResultsComponent } from './import-results.component';

describe('ImportResultsComponent', () => {
  let component: ImportResultsComponent;
  let fixture: ComponentFixture<ImportResultsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportResultsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportResultsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('filename', 'success.csv');
    fixture.componentRef.setInput('result', {
      importId: 1,
      status: 'COMPLETED',
      totalRows: 4,
      successfulRows: 4,
      failedRows: 0,
      currentPage: 1,
      pageSize: 100,
      totalPages: 0,
      totalItems: 0,
      failures: [],
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
