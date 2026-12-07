import { Component } from '@angular/core';
import { Card, CardListComponent } from '@common/card-list/card-list.component';
import { GovukHeadingComponent } from '@common/govuk-heading/govuk-heading.component';

@Component({
  selector: 'app-admin-tasks',
  imports: [GovukHeadingComponent, CardListComponent],
  templateUrl: './admin-tasks.component.html',
  styleUrl: './admin-tasks.component.scss',
})
export class AdminTasksComponent {
  readonly cards: Card[] = [
    {
      heading: 'Import Linked Case CSV file',
      description: 'Import a CSV file containing case-to-case links.',
      link: '/admin/admin-tasks/import-linked-cases',
    },
    {
      heading: 'Task B',
      description: 'Carry out Task B.',
      link: '/admin/admin-tasks/taskB',
    },
    {
      heading: 'Task C',
      description: 'Carry out Task C.',
      link: '/admin/admin-tasks/taskC',
    },
    {
      heading: 'Task D',
      description: 'Carry out Task D.',
      link: '/admin/admin-tasks/taskD',
    },
        {
      heading: 'Task E',
      description: 'Carry out Task E.',
      link: '/admin/admin-tasks/taskE',
    },
    {
      heading: 'Task F',
      description: 'Carry out Task F.',
      link: '/admin/admin-tasks/taskF',
    },
  ];
}
