import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ImportLinkedCasesComponent } from './import-linked-cases.component';

describe('ImportLinkedCasesComponent', () => {
  let component: ImportLinkedCasesComponent;
  let fixture: ComponentFixture<ImportLinkedCasesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportLinkedCasesComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportLinkedCasesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the Import Linked Case CSV file heading', () => {
    const heading = fixture.nativeElement.querySelector('h1');
    expect(heading.textContent.trim()).toBe('Import Linked Case CSV file');
  });

  it('should display a Back link to the Admin Tasks page', () => {
    const backLink = fixture.nativeElement.querySelector('a.govuk-back-link');

    expect(backLink.textContent.trim()).toBe('Back');
    expect(backLink.getAttribute('href')).toBe('/admin/admin-tasks');
  });
});
