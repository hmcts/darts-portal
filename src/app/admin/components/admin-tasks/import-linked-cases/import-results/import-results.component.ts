import { CaseLinkImportResponse } from '@admin-types/case-link-import/case-link-import.type';
import { Component, computed, input, output } from '@angular/core';
import { DataTableComponent } from '@common/data-table/data-table.component';
import { GovukBannerComponent } from '@common/govuk-banner/govuk-banner.component';
import { GovukHeadingComponent } from '@common/govuk-heading/govuk-heading.component';
import { LoadingComponent } from '@common/loading/loading.component';
import { DatatableColumn } from '@core-types/index';
import { GovukSummaryListDirectives } from '@directives/govuk-summary-list';

@Component({
  selector: 'app-import-results',
  imports: [
    GovukBannerComponent,
    GovukHeadingComponent,
    GovukSummaryListDirectives,
    DataTableComponent,
    LoadingComponent,
  ],
  templateUrl: './import-results.component.html',
  styleUrl: './import-results.component.scss',
})
export class ImportResultsComponent {
  readonly result = input.required<CaseLinkImportResponse>();
  readonly filename = input.required<string>();
  readonly isLoadingPage = input(false);
  readonly pageError = input<string | null>(null);
  readonly pageChange = output<number>();

  readonly placeholderRow = [
    {
      rowNumber: '-',
      case1CaseNumber: '-',
      case1Courthouse: '-',
      case2CaseNumber: '-',
      errorCode: '-',
      errorMessage: '-',
    },
  ];

  readonly columns: DatatableColumn[] = [
    {
      name: 'Row number',
      prop: 'rowNumber',
    },
    {
      name: 'Case 1 case number',
      prop: 'case1CaseNumber',
    },
    {
      name: 'Courthouse',
      prop: 'case1Courthouse',
    },
    {
      name: 'Case 2 case number',
      prop: 'case2CaseNumber',
    },
    {
      name: 'Error code',
      prop: 'errorCode',
    },
    {
      name: 'Error message',
      prop: 'errorMessage',
    },
  ];

  readonly isSuccessful = computed(() => this.result().status === 'COMPLETED' && this.result().failedRows === 0);

  readonly statusLabel = computed(() => {
    switch (this.result().status) {
      case 'COMPLETED':
        return 'Completed successfully';
      case 'COMPLETED_WITH_ERRORS':
        return 'Completed with errors';
      case 'RECEIVED':
        return 'Received';
      case 'PROCESSING':
        return 'Processing';
      case 'REJECTED':
        return 'Rejected';
      case 'FAILED':
        return 'Failed';
      default:
        return this.result().status;
    }
  });

  onPageChange(page: number): void {
    this.pageChange.emit(page);
  }
}
