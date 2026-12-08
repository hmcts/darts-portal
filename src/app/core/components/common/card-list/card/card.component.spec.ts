import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CardComponent } from './card.component';

describe('CardComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('heading', 'Test card');
    fixture.componentRef.setInput('description', 'Test card description');
    fixture.componentRef.setInput('link', '/test-route');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the card heading', () => {
    const heading = fixture.nativeElement.querySelector('h2');
    expect(heading.textContent.trim()).toBe('Test card');
  });

  it('should display the card description', () => {
    const description = fixture.nativeElement.querySelector('.card__description');
    expect(description.textContent.trim()).toBe('Test card description');
  });

  it('should render a link to the specified route', () => {
    const link = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/test-route');
    expect(link.textContent.trim()).toBe('Test card');
  });

  it('should update the card when its inputs change', () => {
    fixture.componentRef.setInput('heading', 'Updated heading');
    fixture.componentRef.setInput('description', 'Updated description');
    fixture.componentRef.setInput('link', '/updated-route');

    fixture.detectChanges();

    const heading = fixture.nativeElement.querySelector('h2');
    const description = fixture.nativeElement.querySelector('.card__description');
    const link = fixture.nativeElement.querySelector('a');

    expect(heading.textContent.trim()).toBe('Updated heading');
    expect(description.textContent.trim()).toBe('Updated description');
    expect(link.getAttribute('href')).toBe('/updated-route');
  });
});
