import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportLinkedCasesComponent } from './import-linked-cases.component';

describe('ImportLinkedCases', () => {
  let component: ImportLinkedCasesComponent;
  let fixture: ComponentFixture<ImportLinkedCasesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportLinkedCasesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportLinkedCasesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
