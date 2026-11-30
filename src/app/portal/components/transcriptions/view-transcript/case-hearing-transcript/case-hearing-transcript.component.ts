import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BreadcrumbComponent } from '@components/common/breadcrumb/breadcrumb.component';
import { DetailsTableComponent } from '@components/common/details-table/details-table.component';
import { ReportingRestrictionComponent } from '@components/common/reporting-restriction/reporting-restriction.component';
import { BreadcrumbDirective } from '@directives/breadcrumb.directive';
import { TranscriptionDetails } from '@portal-types/transcriptions/transcription-details.type';
import { FileDownloadService } from '@services/file-download/file-download.service';
import { TranscriptionService } from '@services/transcription/transcription.service';
import { GovukBannerComponent } from '@common/govuk-banner/govuk-banner.component';
import { AppConfigService } from '@services/app-config/app-config.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ARM_MAINTENANCE_TRANSCRIPT_MESSAGE } from '@constants/arm-maintenance-messages';

@Component({
  selector: 'app-case-hearing-transcript',
  standalone: true,
  templateUrl: './case-hearing-transcript.component.html',
  styleUrl: './case-hearing-transcript.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReportingRestrictionComponent,
    DetailsTableComponent,
    BreadcrumbComponent,
    BreadcrumbDirective,
    GovukBannerComponent,
  ],
})
export class CaseHearingTranscriptComponent implements OnInit {
  route = inject(ActivatedRoute);
  transcriptionService = inject(TranscriptionService);
  fileDownloadService = inject(FileDownloadService);
  appConfigService = inject(AppConfigService);

  @Input() fileName!: string;
  @Input() transcript!: TranscriptionDetails;

  transcriptId = this.route.snapshot.params.transcriptId;

  armMaintenanceError = false;

  readonly armMaintenanceMessage = ARM_MAINTENANCE_TRANSCRIPT_MESSAGE;

  caseDetails = {};
  requestDetails = {};

  ngOnInit(): void {
    this.caseDetails = this.transcriptionService.getCaseDetailsFromTranscript(this.transcript);
    this.requestDetails = this.transcriptionService.getHearingRequestDetailsFromTranscript(this.transcript);
  }

  onDownloadClicked() {
    this.armMaintenanceError = false;

    const armDown = this.appConfigService.getAppConfig()?.armDownForMaintenance === 'true';

    if (armDown && this.transcript.isArchived) {
      this.armMaintenanceError = true;
      return;
    }

    if (this.transcript.transcriptFileName) {
      this.transcriptionService.downloadTranscriptDocument(this.transcriptId).subscribe({
        next: (blob: Blob) => {
          this.fileDownloadService.saveAs(blob, this.transcript.transcriptFileName as string);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 503) {
            this.armMaintenanceError = true;
          }
        },
      });
    }
  }
}
