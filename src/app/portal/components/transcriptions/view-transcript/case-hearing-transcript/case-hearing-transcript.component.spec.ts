import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { TranscriptionDetails } from '@portal-types/transcriptions/transcription-details.type';
import { AppConfigService } from '@services/app-config/app-config.service';
import { FileDownloadService } from '@services/file-download/file-download.service';
import { TranscriptionService } from '@services/transcription/transcription.service';
import { DateTime } from 'luxon';
import { of, throwError } from 'rxjs';
import { CaseHearingTranscriptComponent } from './case-hearing-transcript.component';
import { By } from '@angular/platform-browser';

describe('CaseHearingTranscriptComponent', () => {
  let component: CaseHearingTranscriptComponent;
  let fixture: ComponentFixture<CaseHearingTranscriptComponent>;

  const mockActivatedRoute = {
    snapshot: {
      params: {
        hearing_id: '1',
        transcriptId: '2',
      },
    },
  };

  const appConfigServiceMock = {
    getAppConfig: jest.fn(),
  };

  const mockTranscriptionDetails: TranscriptionDetails = {
    caseId: 0,
    caseNumber: '',
    courthouse: '',
    defendants: [],
    transcriptionObjectId: 1,
    courtroom: '1',
    judges: [],
    transcriptFileName: 'test-file-name.docx',
    hearingDate: DateTime.fromISO('2021-01-01'),
    urgency: {
      transcription_urgency_id: 1,
      description: 'Standard',
      priority_order: 1,
    },
    requestType: '',
    transcriptionId: 0,
    transcriptionStartTs: DateTime.fromISO('2021-01-01'),
    transcriptionEndTs: DateTime.fromISO('2021-01-01'),
    isManual: false,
    hearingId: 0,
    courthouseId: 0,
    isArchived: false,
  };

  const blob = new Blob();
  beforeEach(async () => {
    appConfigServiceMock.getAppConfig.mockReturnValue({
      armDownForMaintenance: 'false',
    });

    await TestBed.configureTestingModule({
      imports: [CaseHearingTranscriptComponent, DatePipe],
      providers: [
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AppConfigService, useValue: appConfigServiceMock },
        {
          provide: TranscriptionService,
          useValue: {
            downloadTranscriptDocument: jest.fn().mockReturnValue(of(blob)),
            getCaseDetailsFromTranscript: jest.fn(),
            getHearingRequestDetailsFromTranscript: jest.fn(),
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

    fixture = TestBed.createComponent(CaseHearingTranscriptComponent);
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
      fixture.detectChanges();

      const header = fixture.debugElement.query(By.css('.govuk-heading-l')).nativeElement.textContent;
      expect(header).toContain('No transcription document has been uploaded for this request');
    });
  });

  describe('#onDownloadClicked', () => {
    it('calls downloadTranscriptDocument', () => {
      component.onDownloadClicked();
      expect(component.transcriptionService.downloadTranscriptDocument).toHaveBeenCalledWith('2');
      expect(component.fileDownloadService.saveAs).toHaveBeenCalledWith(blob, 'test-file-name.docx');
    });

    it('does not call downloadTranscriptDocument when fileName is not set', () => {
      component.transcript = { ...mockTranscriptionDetails, transcriptFileName: undefined };
      fixture.detectChanges();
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
          expect(component.transcriptionService.downloadTranscriptDocument).toHaveBeenCalledWith('2');
          expect(component.fileDownloadService.saveAs).toHaveBeenCalledWith(blob, 'test-file-name.docx');
          expect(banner).toBeFalsy();
        }
      }
    );

    //test both a 503 and some other error code
    it.each([
      [503, true],
      [500, false],
    ] as const)('when a %s error is returned, maintenance warning should be %s', (status, expectedWarning) => {
      const errorResponse = new HttpErrorResponse({ status, url: '/api/transcriptions/2/document' });

      jest
        .spyOn(component.transcriptionService, 'downloadTranscriptDocument')
        .mockReturnValue(throwError(() => errorResponse));

      component.onDownloadClicked();
      fixture.detectChanges();

      expect(component.transcriptionService.downloadTranscriptDocument).toHaveBeenCalledWith('2');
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
