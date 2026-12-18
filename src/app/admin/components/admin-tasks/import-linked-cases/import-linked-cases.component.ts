import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GovukHeadingComponent } from '@common/govuk-heading/govuk-heading.component';

@Component({
  selector: 'app-import-linked-cases',
  imports: [RouterLink, GovukHeadingComponent],
  templateUrl: './import-linked-cases.component.html',
  styleUrl: './import-linked-cases.component.scss',
})
export class ImportLinkedCasesComponent {}
