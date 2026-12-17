import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { GovukBannerComponent } from '@common/govuk-banner/govuk-banner.component';
import { GovukTagComponent } from '@common/govuk-tag/govuk-tag.component';
import { BreadcrumbComponent } from '@components/common/breadcrumb/breadcrumb.component';
import { DataTableComponent } from '@components/common/data-table/data-table.component';
import { DetailsTableComponent } from '@components/common/details-table/details-table.component';
import { GovukHeadingComponent } from '@components/common/govuk-heading/govuk-heading.component';
import { LoadingComponent } from '@components/common/loading/loading.component';
import { NotificationBannerComponent } from '@components/common/notification-banner/notification-banner.component';
import { SummaryListMessageComponent } from '@components/common/summary-list-message/summary-list-message.component';
import { DatatableColumn } from '@core-types/data-table/data-table-column.interface';
import { BreadcrumbDirective } from '@directives/breadcrumb.directive';
import { GovukSummaryKeyDirective } from '@directives/govuk-summary-list/govuk-summary-key.directive';
import { GovukSummaryListDirective } from '@directives/govuk-summary-list/govuk-summary-list.directive';
import { GovukSummaryListRowDirective } from '@directives/govuk-summary-list/govuk-summary-list-row.directive';
import { GovukSummaryValueDirective } from '@directives/govuk-summary-list/govuk-summary-value.directive';
import { TableRowTemplateDirective } from '@directives/table-row-template.directive';
import { LuxonDatePipe } from '@pipes/luxon-date.pipe';
import { Case, CaseRetentionHistory, CaseRetentionPageState } from '@portal-types/index';
import { CaseService } from '@services/case/case.service';
import { FeatureFlagService } from '@services/app-config/feature-flag.service';
import { HeaderService } from '@services/header/header.service';
import { getJudgesAndMagistratesLabel, getJudgesAndMagistratesNames } from '@utils/judges-and-magistrates.utils';
import { combineLatest, map } from 'rxjs';
import { CaseRetentionChangeComponent } from './case-retention-change/case-retention-change.component';
import { CaseRententionConfirmComponent } from './case-retention-confirm/case-retention-confirm.component';

@Component({
  selector: 'app-case-retention-date',
  standalone: true,
  templateUrl: './case-retention-date.component.html',
  styleUrl: './case-retention-date.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    BreadcrumbComponent,
    BreadcrumbDirective,
    LoadingComponent,
    CommonModule,
    GovukHeadingComponent,
    DetailsTableComponent,
    GovukSummaryListDirective,
    GovukSummaryListRowDirective,
    GovukSummaryKeyDirective,
    GovukSummaryValueDirective,
    DataTableComponent,
    RouterLink,
    TableRowTemplateDirective,
    NotificationBannerComponent,
    SummaryListMessageComponent,
    CaseRetentionChangeComponent,
    CaseRententionConfirmComponent,
    GovukBannerComponent,
    LuxonDatePipe,
    GovukTagComponent,
  ],
})
export class CaseRetentionDateComponent implements OnInit {
  private readonly featureFlagService = inject(FeatureFlagService);
  private _state: CaseRetentionPageState = 'Default';
  newRetentionDate = new Date();
  newRetentionReason = '';
  newRetentionPermanent: boolean = false;
  headerService = inject(HeaderService);
  route = inject(ActivatedRoute);
  caseService = inject(CaseService);
  datePipe = inject(DatePipe);
  title = inject(Title);

  caseId = this.route.snapshot.params.caseId;
  readonly retentionWarningText = 'Date applied is closure date + grace period, or manual retention date';

  retentionHistory$ = this.caseService.getCaseRetentionHistory(this.caseId);
  caseDetails$ = this.caseService.getCase(this.caseId).pipe(
    map((data: Case) => {
      const judges = getJudgesAndMagistratesNames(this.featureFlagService, data.judges);
      // when the updated-judge-label feature flag is enabled, and data.judges is EITHER undefined or an empty array, we pass an empty array into the case details component to render a dash in the judges row.
      // This is different from the flag off behaviour which renders a dash for an empty array and omits the row for undefined data.judges.
      // This comment can be removed when the updated-judge-label flag is removed.
      const caseDetails = {
        details: {
          'Case ID': data.number,
          'Case closed date': data.closedDateTime?.toFormat('dd MMM yyyy') || '-',
          Courthouse: data.courthouse,
          [getJudgesAndMagistratesLabel(this.featureFlagService, 'Judge(s)')]: judges?.map((judge) => ' ' + judge),
          'Defendant(s)': data.defendants?.map((defendant) => ' ' + defendant),
        },
        currentRetention: {
          'Date applied': data.retentionDateTimeApplied?.toFormat('dd MMM yyyy'),
          'Retain case until': data.retainUntilDateTime?.toFormat('dd MMM yyyy'),
          'DARTS Retention policy applied': data.retentionPolicyApplied,
        },
        case_id: data.id,
        case_number: data.number,
        closedDateTime: data.closedDateTime,
      };
      return caseDetails;
    })
  );

  // getter for state variable
  public get state() {
    return this._state;
  }

  public set state(value: CaseRetentionPageState) {
    this.toggleNavigation(value);
    this.updateTitle(value);
    this._state = value;
  }

  updateTitle(value: CaseRetentionPageState) {
    switch (value) {
      case 'Change':
        this.title.setTitle('DARTS Change Case Retention Date');
        break;
      case 'Confirm':
        this.title.setTitle('DARTS Check Retention Date Change');
        break;
      default:
        this.title.setTitle('DARTS Case Retention Date');
    }
  }

  private toggleNavigation(value: CaseRetentionPageState) {
    switch (value) {
      case 'Success':
      case 'Default':
        this.headerService.showNavigation();
        break;
      default:
        this.headerService.hideNavigation();
    }
  }

  showOpenBanner(closedDateTime: Case['closedDateTime']): boolean {
    return !closedDateTime;
  }

  showGraceBanner(rows: CaseRetentionHistory[]): boolean {
    if (rows.length) {
      return this.getLatestDate(rows).status === 'PENDING';
    } else {
      return false;
    }
  }

  buttonGroupHide(rows: CaseRetentionHistory[]): boolean {
    if (rows.length) {
      return this.getLatestDate(rows).status !== 'COMPLETE';
    } else {
      return true;
    }
  }

  getLatestDate(rows: CaseRetentionHistory[]) {
    return rows.reduce(
      (max, item) => (item.retentionLastChangedDate > max.retentionLastChangedDate ? item : max),
      rows[0]
    );
  }

  getEarliestDate(rows: CaseRetentionHistory[]) {
    return rows.reduce(
      (max, item) => (item.retentionLastChangedDate < max.retentionLastChangedDate ? item : max),
      rows[0]
    );
  }

  getOriginalRetentionDateString(rows: CaseRetentionHistory[]) {
    const earliestDate = this.getEarliestDate(rows).retentionDate;
    return earliestDate.toFormat('dd/MM/yyyy');
  }

  changeRetentionDate() {
    this.state = 'Change';
  }

  onStateChanged(state: CaseRetentionPageState) {
    this.state = state;
    if (state === 'Success') {
      // Refetch case and retention data
      this.vm$ = combineLatest({
        caseDetails: this.caseDetails$,
        retentionHistory: this.retentionHistory$,
      });
    }
  }

  onRetentionDateChanged(value: Date) {
    this.newRetentionDate = value;
  }

  onRetentionReasonChanged(value: string) {
    this.newRetentionReason = value;
  }

  onRetentionPermanentChanged(value: boolean) {
    this.newRetentionPermanent = value;
  }

  vm$ = combineLatest({
    caseDetails: this.caseDetails$,
    retentionHistory: this.retentionHistory$,
  });

  columns: DatatableColumn[] = [
    { name: 'Date retention changed', prop: 'retentionLastChangedDate', sortable: true },
    { name: 'Retention date', prop: 'retentionDate', sortable: false },
    { name: 'Amended by', prop: 'amendedBy', sortable: false },
    { name: 'Retention policy', prop: 'retentionPolicyApplied', sortable: false },
    { name: 'Comments', prop: 'comments', sortable: false },
    { name: 'Status', prop: 'status', sortable: false },
  ];

  ngOnInit(): void {
    this.headerService.hideNavigation();
  }
}
