import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CardComponent } from './card/card.component';
import { Card, CardListComponent } from './card-list.component';

describe('CardListComponent', () => {
  let component: CardListComponent;
  let fixture: ComponentFixture<CardListComponent>;

  const cards: Card[] = [
    {
      heading: 'Card A',
      description: 'Description for Card A',
      link: '/card-a',
    },
    {
      heading: 'Card B',
      description: 'Description for Card B',
      link: '/card-b',
    },
    {
      heading: 'Card C',
      description: 'Description for Card C',
      link: '/card-c',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardListComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CardListComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('cards', cards);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the correct number of cards', () => {
    const renderedCards = fixture.debugElement.queryAll(By.directive(CardComponent));
    expect(renderedCards).toHaveLength(cards.length);
  });

  it('should pass the correct inputs to each card', () => {
    const renderedCards = fixture.debugElement.queryAll(By.directive(CardComponent));

    renderedCards.forEach((renderedCard, index) => {
      const card = renderedCard.componentInstance as CardComponent;

      expect(card.heading()).toBe(cards[index].heading);
      expect(card.description()).toBe(cards[index].description);
      expect(card.link()).toBe(cards[index].link);
    });
  });

  it('should render cards in the supplied order', () => {
    const headings = Array.from(fixture.nativeElement.querySelectorAll('h2')) as HTMLHeadingElement[];
    expect(headings.map((heading) => heading.textContent?.trim())).toEqual(['Card A', 'Card B', 'Card C']);
  });

  it('should render a single card', () => {
    fixture.componentRef.setInput('cards', [cards[0]]);
    fixture.detectChanges();

    const renderedCards = fixture.debugElement.queryAll(By.directive(CardComponent));
    expect(renderedCards).toHaveLength(1);
  });

  it('should not render any cards when the list is empty', () => {
    fixture.componentRef.setInput('cards', []);
    fixture.detectChanges();

    const renderedCards = fixture.debugElement.queryAll(By.directive(CardComponent));
    expect(renderedCards).toHaveLength(0);
  });

  it('should update the rendered cards when the input changes', () => {
    const updatedCards: Card[] = [
      {
        heading: 'Card D',
        description: 'Description for Card D',
        link: '/card-d',
      },
      {
        heading: 'Card E',
        description: 'Description for Card E',
        link: '/card-e',
      },
    ];

    fixture.componentRef.setInput('cards', updatedCards);
    fixture.detectChanges();

    const renderedCards = fixture.debugElement.queryAll(By.directive(CardComponent));
    expect(renderedCards).toHaveLength(2);
    expect(renderedCards.map((card) => (card.componentInstance as CardComponent).heading())).toEqual([
      'Card D',
      'Card E',
    ]);
  });
});
