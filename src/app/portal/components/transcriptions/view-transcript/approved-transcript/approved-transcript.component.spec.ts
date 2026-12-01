import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatePipe } from '@angular/common';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { TranscriptionDetails } from '@portal-types/transcriptions/transcription-details.type';
import { AppConfigService } from '@services/app-config/app-config.service';
import { FileDownloadService } from '@services/file-download/file-download.service';
import { TranscriptionService } from '@services/transcription/transcription.service';
import { DateTime } from 'luxon';
import { of, throwError } from 'rxjs';
import { ApprovedTranscriptComponent } from './approved-transcript.component';

describe('ApprovedTranscriptComponent', () => {
  let component: ApprovedTranscriptComponent;
  let fixture: ComponentFixture<ApprovedTranscriptComponent>;

  const mockActivatedRoute = {
    snapshot: {
      params: {
        transcriptId: 12,
      },
    },
  };

  const appConfigServiceMock = {
    getAppConfig: jest.fn(),
  };

  const mockTranscriptionDetails: TranscriptionDetails = {
    caseId: 1,
    caseNumber: 'C20220620001',
    courthouse: 'Swansea',
    transcriptionObjectId: 1,
    courtroom: '1',
    status: 'Approved',
    from: 'MoJ CH Swansea',
    received: DateTime.fromISO('2023-11-17T12:53:07.468Z'),
    requestorComments: 'Please expedite my request',
    rejectionReason: 'This request will take longer to transcribe within the urgency level you require.',
    defendants: ['Defendant Dave', 'Defendant Bob'],
    judges: ['HHJ M. Hussain KC', 'Ray Bob'],
    transcriptFileName: 'C20220620001_0.docx',
    hearingDate: DateTime.fromISO('2023-11-08'),
    urgency: {
      transcription_urgency_id: 1,
      description: 'Standard',
      priority_order: 1,
    },
    requestType: 'Specified Times',
    transcriptionId: 12,
    transcriptionStartTs: DateTime.fromISO('2023-06-26T13:00:00Z'),
    transcriptionEndTs: DateTime.fromISO('2023-06-26T16:00:00Z'),
    isManual: true,
    hearingId: 1,
    caseReportingRestrictions: [],
    courthouseId: 1,
    isArchived: false,
  };

  const blob = new Blob();

  beforeEach(async () => {
    appConfigServiceMock.getAppConfig.mockReturnValue({
      armDownForMaintenance: 'false',
    });

    await TestBed.configureTestingModule({
      imports: [ApprovedTranscriptComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: DatePipe },
        { provide: AppConfigService, useValue: appConfigServiceMock },
        {
          provide: TranscriptionService,
          useValue: {
            getTranscriptionDetails: jest.fn().mockReturnValue(of(mockTranscriptionDetails)),
            downloadTranscriptDocument: jest.fn().mockReturnValue(of(blob)),
            getCaseDetailsFromTranscript: jest.fn(),
            getRequestDetailsFromTranscript: jest.fn(),
          },
        },
        {
          provide: FileDownloadService,
          useValue: {
            saveAs: jest.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ApprovedTranscriptComponent);
    component = fixture.componentInstance;
    component.transcript = mockTranscriptionDetails;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('transcriptFileName', () => {
    it('displays file name', () => {
      const header = fixture.debugElement.query(By.css('.govuk-heading-l')).nativeElement.textContent;
      expect(header).toContain(mockTranscriptionDetails.transcriptFileName);
    });

    it('handles undefined transcriptFileName', () => {
      component.transcript = { ...mockTranscriptionDetails, transcriptFileName: undefined };
      component.ngOnInit();
      fixture.detectChanges();

      const header = fixture.debugElement.query(By.css('.govuk-heading-l')).nativeElement.textContent;
      expect(header).toContain('No transcription document has been uploaded for this request');
    });
  });

  describe('#onDownloadClicked', () => {
    it('calls downloadTranscriptDocument', () => {
      component.onDownloadClicked();
      expect(component.transcriptionService.downloadTranscriptDocument).toHaveBeenCalledWith(12);
      expect(component.fileDownloadService.saveAs).toHaveBeenCalledWith(blob, 'C20220620001_0.docx');
    });

    it('does not call downloadTranscriptDocument when fileName is not set', () => {
      component.transcript = { ...mockTranscriptionDetails, transcriptFileName: undefined };
      component.ngOnInit();
      component.onDownloadClicked();
      expect(component.transcriptionService.downloadTranscriptDocument).not.toHaveBeenCalled();
    });

    it.each([
      ['true', true, true],
      ['true', false, false],
      ['false', true, false],
      ['false', false, false],
    ] as const)(
      'when maintenance is %s and transcript is archived is %s, warning should be %s',
      (armDown, isArchived, expectedWarning) => {
        appConfigServiceMock.getAppConfig.mockReturnValue({
          armDownForMaintenance: armDown,
        });

        component.transcript = { ...mockTranscriptionDetails, isArchived };

        component.onDownloadClicked();
        fixture.detectChanges();

        expect(component.armMaintenanceError).toBe(expectedWarning);

        const banner = fixture.debugElement.query(By.css('app-govuk-banner'));
        const button = fixture.debugElement.query(By.css('#download-button'));

        expect(button.nativeElement.disabled).toBe(expectedWarning);

        if (expectedWarning) {
          expect(component.transcriptionService.downloadTranscriptDocument).not.toHaveBeenCalled();
          expect(component.fileDownloadService.saveAs).not.toHaveBeenCalled();
          expect(banner).toBeTruthy();
          expect(banner.nativeElement.textContent).toContain(component.armMaintenanceMessage);
        } else {
          expect(component.transcriptionService.downloadTranscriptDocument).toHaveBeenCalledWith(12);
          expect(component.fileDownloadService.saveAs).toHaveBeenCalledWith(blob, 'C20220620001_0.docx');
          expect(banner).toBeFalsy();
        }
      }
    );

    //test both a 503 and some other error code
    it.each([
      [503, true],
      [500, false],
    ] as const)('when a %s error is returned, maintenance warning should be %s', (status, expectedWarning) => {
      const errorResponse = new HttpErrorResponse({ status, url: '/api/transcriptions/12/document' });

      jest
        .spyOn(component.transcriptionService, 'downloadTranscriptDocument')
        .mockReturnValue(throwError(() => errorResponse));

      component.onDownloadClicked();
      fixture.detectChanges();

      expect(component.transcriptionService.downloadTranscriptDocument).toHaveBeenCalledWith(12);
      expect(component.fileDownloadService.saveAs).not.toHaveBeenCalled();
      expect(component.armMaintenanceError).toBe(expectedWarning);

      const banner = fixture.debugElement.query(By.css('app-govuk-banner'));

      if (expectedWarning) {
        expect(banner).toBeTruthy();
        expect(banner.nativeElement.textContent).toContain(component.armMaintenanceMessage);
      } else {
        expect(banner).toBeFalsy();
      }
    });
  });
});
