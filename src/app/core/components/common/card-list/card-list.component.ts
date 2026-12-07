import { Component, input } from '@angular/core';
import { CardComponent } from './card/card.component';

export interface Card {
  heading: string;
  description: string;
  link: string;
}

@Component({
  selector: 'app-card-list',
  imports: [CardComponent],
  templateUrl: './card-list.component.html',
  styleUrl: './card-list.component.scss',
})
export class CardListComponent {
  readonly cards = input.required<readonly Card[]>();
}
