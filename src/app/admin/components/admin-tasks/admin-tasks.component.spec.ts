import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CardListComponent } from '@common/card-list/card-list.component';
import { AdminTasksComponent } from './admin-tasks.component';

describe('AdminTasksComponent', () => {
  let component: AdminTasksComponent;
  let fixture: ComponentFixture<AdminTasksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminTasksComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the Admin Tasks heading', () => {
    const heading = fixture.nativeElement.querySelector('h1');
    expect(heading.textContent.trim()).toBe('Admin Tasks');
  });

  it('should display the introductory text', () => {
    const paragraph = fixture.nativeElement.querySelector('p.govuk-body');
    expect(paragraph.textContent.trim()).toBe('Select an administrative task to get started.');
  });

  it('should define Import Linked Case CSV file as the first card', () => {
    expect(component.cards[0]).toEqual({
      heading: 'Import Linked Case CSV file',
      description: 'Import a CSV file containing case-to-case links.',
      link: '/admin/admin-tasks/import-linked-cases',
    });
  });

  it('should pass the admin task cards to the card list', () => {
    const cardList = fixture.debugElement.query(By.directive(CardListComponent)).componentInstance as CardListComponent;
    expect(cardList.cards()).toEqual(component.cards);
  });
});
