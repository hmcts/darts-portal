import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatePipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { LABELS } from '@constants/labels.constant';
import { CaseRetentionHistoryData } from '@portal-types/case/case-retention-history.interface';
import { CaseRetentionHistory } from '@portal-types/case/case-retention-history.type';
import { Case } from '@portal-types/case/case.type';
import { CaseService } from '@services/case/case.service';
import { FeatureFlagService } from '@services/app-config/feature-flag.service';
import { HeaderService } from '@services/header/header.service';
import { DateTime } from 'luxon';
import { of } from 'rxjs';
import { CaseRetentionDateComponent } from './case-retention-date.component';

describe('CaseRetentionDateComponent', () => {
  let component: CaseRetentionDateComponent;
  let fixture: ComponentFixture<CaseRetentionDateComponent>;
  const featureFlags = { isEnabled: jest.fn() };
  const names = ['Zoe Taylor', 'Alex Brown', 'Morgan Reed'];

  const mockActivatedRoute = {
    snapshot: {
      params: {
        caseId: 1,
      },
    },
  };

  const fakeHeaderService = {
    showNavigation: jest.fn(),
    hideNavigation: jest.fn(),
  };

  const mockRetentionHistory: CaseRetentionHistoryData[] = [
    {
      retention_last_changed_date: '2023-01-01T00:00:00Z',
      retention_date: '2030-09-15',
      amended_by: 'Judge Phil',
      retention_policy_applied: 'Permanent',
      comments: 'Permanent policy applied',
      status: 'COMPLETE',
    },
    {
      retention_last_changed_date: '2023-01-03T00:00:00Z',
      retention_date: '2030-09-15',
      amended_by: 'Judge Phil',
      retention_policy_applied: 'Permanent',
      comments: 'Permanent policy applied',
      status: 'PENDING',
    },
    {
      retention_last_changed_date: '2023-01-02T00:00:00Z',
      retention_date: '2030-09-15',
      amended_by: 'Judge Phil',
      retention_policy_applied: 'Permanent',
      comments: 'Permanent policy applied',
      status: 'PENDING',
    },
  ];

  const mockRetentionHistoryVm: CaseRetentionHistory[] = [
    {
      retentionLastChangedDate: DateTime.fromISO(mockRetentionHistory[0].retention_last_changed_date),
      retentionDate: DateTime.fromISO(mockRetentionHistory[0].retention_date),
      amendedBy: 'Judge Phil',
      retentionPolicyApplied: 'Permanent',
      comments: 'Permanent policy applied',
      status: 'COMPLETE',
    },
    {
      retentionLastChangedDate: DateTime.fromISO(mockRetentionHistory[1].retention_last_changed_date),
      retentionDate: DateTime.fromISO(mockRetentionHistory[1].retention_date),
      amendedBy: 'Judge Phil',
      retentionPolicyApplied: 'Permanent',
      comments: 'Permanent policy applied',
      status: 'PENDING',
    },
    {
      retentionLastChangedDate: DateTime.fromISO(mockRetentionHistory[2].retention_last_changed_date),
      retentionDate: DateTime.fromISO(mockRetentionHistory[2].retention_date),
      amendedBy: 'Judge Phil',
      retentionPolicyApplied: 'Permanent',
      comments: 'Permanent policy applied',
      status: 'PENDING',
    },
  ];

  const mockCaseData: Case = {
    id: 1,
    courthouse: 'Swansea',
    number: 'C20220620001',
    defendants: ['Defendant Dave'],
    judges: ['Judge Judy'],
    prosecutors: ['Polly Prosecutor'],
    defenders: ['Derek Defender'],
    retainUntilDateTime: DateTime.fromISO('2030-08-10T11:23:24.858Z'),
    closedDateTime: DateTime.fromISO('2023-08-15T14:57:24.858Z'),
    retentionDateTimeApplied: DateTime.fromISO('2023-12-12T11:02:24.858Z'),
    retentionPolicyApplied: 'Manual',
  };

  const mockCaseService = {
    getCase: jest.fn().mockReturnValue(of(mockCaseData)),
    getCaseRetentionHistory: jest.fn().mockReturnValue(of(mockRetentionHistory)),
  };
  const mockDatePipe = new DatePipe('en-GB');

  function getDisplayedJudgeNamesValue(): HTMLElement {
    const caseDetailsElement = fixture.nativeElement as HTMLElement;
    const rows = Array.from(
      caseDetailsElement.querySelectorAll('#case-details .govuk-summary-list__row')
    ) as HTMLElement[];
    const judgeRow = rows.find((row) => row.querySelector('dt')?.textContent?.trim().startsWith('Judge'));

    return judgeRow!.querySelector('dd')!;
  }

  function getDisplayedJudgeNames(): string[] {
    return Array.from(getDisplayedJudgeNamesValue().querySelectorAll('span')).map(
      (name) => name.textContent?.trim() ?? ''
    );
  }

  beforeEach(async () => {
    featureFlags.isEnabled.mockReturnValue(false);
    mockCaseService.getCase.mockReturnValue(of(mockCaseData));
    mockActivatedRoute.snapshot.params.caseId = 1;

    await TestBed.configureTestingModule({
      imports: [CaseRetentionDateComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: DatePipe },
        { provide: CaseService, useValue: mockCaseService },
        { provide: FeatureFlagService, useValue: featureFlags },
        { provide: HeaderService, useValue: fakeHeaderService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CaseRetentionDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('#getLatestDate', () => {
    const result = component.getLatestDate(mockRetentionHistoryVm);
    expect(result).toEqual(mockRetentionHistoryVm[1]);
  });

  it('#getEarliestDate', () => {
    const result = component.getEarliestDate(mockRetentionHistoryVm);
    expect(result).toEqual(mockRetentionHistoryVm[0]);
  });

  it('#getOriginalRetentionDateString', () => {
    const result = component.getOriginalRetentionDateString(mockRetentionHistoryVm);
    const expectedDateString = mockDatePipe.transform(mockRetentionHistory[0].retention_date, 'dd/MM/yyyy');
    expect(result).toEqual(expectedDateString);
  });

  describe('#showOpenBanner', () => {
    it('should return true if the case closed date is missing', () => {
      expect(component.showOpenBanner(undefined)).toBe(true);
    });

    it('should return false if the case closed date exists', () => {
      expect(component.showOpenBanner(mockCaseData.closedDateTime)).toBe(false);
    });
  });

  describe('#showGraceBanner', () => {
    it('should return false if rows array is empty', () => {
      expect(component.showGraceBanner([])).toBe(false);
    });

    it('should return false if the status of the latest row is not PENDING', () => {
      jest.spyOn(component, 'getLatestDate').mockReturnValue(mockRetentionHistoryVm[0]);
      expect(component.showGraceBanner(mockRetentionHistoryVm)).toBe(false);
    });

    it('should return true if the status of the latest row is PENDING', () => {
      jest.spyOn(component, 'getLatestDate').mockReturnValue(mockRetentionHistoryVm[1]);
      expect(component.showGraceBanner(mockRetentionHistoryVm)).toBe(true);
    });
  });

  describe('#buttonGroupHide', () => {
    it('should return true if rows array is empty', () => {
      expect(component.buttonGroupHide([])).toBe(true);
    });

    it('should return true if the latest date status is not COMPLETE', () => {
      const mockLatestDate = mockRetentionHistoryVm[2];
      expect(mockLatestDate.status).not.toBe('COMPLETE');

      jest.spyOn(component, 'getLatestDate').mockReturnValue(mockLatestDate);

      const result = component.buttonGroupHide(mockRetentionHistoryVm);
      expect(result).toBe(true);
    });

    it('should return false if the latest date status is COMPLETE', () => {
      jest.spyOn(component, 'getLatestDate').mockReturnValue(mockRetentionHistoryVm[0]);
      expect(component.buttonGroupHide(mockRetentionHistoryVm)).toBe(false);
    });
  });

  describe('#changeRetentionDate', () => {
    it('should return true if rows array is empty', () => {
      component.changeRetentionDate();
      expect(component.state).toEqual('Change');
    });
  });

  describe('#onStateChanged', () => {
    it('should change state value to "Change"', () => {
      const testValue = 'Change';
      component.onStateChanged(testValue);
      expect(component.state).toEqual(testValue);
      expect(fakeHeaderService.hideNavigation).toHaveBeenCalled();
    });

    it('should change state value to "Success"', () => {
      const testValue = 'Success';
      component.onStateChanged(testValue);
      expect(component.state).toEqual(testValue);
      expect(mockCaseService.getCase).toHaveBeenCalled();
      expect(mockCaseService.getCaseRetentionHistory).toHaveBeenCalled();
    });

    it('should change state value to "Default"', () => {
      const testValue = 'Default';
      component.onStateChanged(testValue);
      expect(component.state).toEqual(testValue);
      expect(fakeHeaderService.showNavigation).toHaveBeenCalled();
    });
  });

  describe('#onRetentionDateChanged', () => {
    it('should change newRetentionDate to date', () => {
      const testDate = new Date(2024, 0, 1);
      component.onRetentionDateChanged(testDate);
      expect(component.newRetentionDate).toEqual(testDate);
    });
  });

  describe('#onRetentionReasonChanged', () => {
    it('should change newRetentionReason value to "Change"', () => {
      const testValue = 'I have reasons';
      component.onRetentionReasonChanged(testValue);
      expect(component.newRetentionReason).toEqual(testValue);
    });
  });

  describe('#onRetentionPermanentChanged', () => {
    it('should change state value to true', () => {
      const testValue = true;
      component.onRetentionPermanentChanged(testValue);
      expect(component.newRetentionPermanent).toEqual(testValue);
    });
  });

  describe('#onRetentionDateChanged', () => {
    it('should change date', () => {
      const testDate = new Date(2024, 0, 1);
      component.onRetentionDateChanged(testDate);
      expect(component.newRetentionDate).toEqual(testDate);
    });
  });

  describe('#onRetentionReasonChanged', () => {
    it('should change state value to "Change"', () => {
      const testValue = 'I have reasons';
      component.onRetentionReasonChanged(testValue);
      expect(component.newRetentionReason).toEqual(testValue);
    });
  });

  it('should transform case details correctly', (done) => {
    component.caseDetails$.subscribe((caseDetails) => {
      expect(caseDetails.details).toEqual({
        'Case ID': mockCaseData.number,
        'Case closed date': mockDatePipe.transform(mockCaseData.closedDateTime?.toISO(), 'dd MMM yyyy') || '-',
        Courthouse: 'Swansea',
        'Judge(s)': [' Judge Judy'],
        'Defendant(s)': [' Defendant Dave'],
      });

      expect(caseDetails.currentRetention).toEqual({
        'Date applied': mockCaseData.retentionDateTimeApplied?.toFormat('dd LLL yyyy'),
        'Retain case until': mockCaseData.retainUntilDateTime?.toFormat('dd LLL yyyy'),
        'DARTS Retention policy applied': 'Manual',
      });
      expect(caseDetails.case_id).toBe(1);
      expect(caseDetails.case_number).toBe('C20220620001');
      expect(caseDetails.closedDateTime).toBe(mockCaseData.closedDateTime);
      done();
    });
  });

  describe('retention warning message', () => {
    it('should show the retention warning text when a date exists', () => {
      expect(fixture.nativeElement.textContent).toContain(
        'Date applied is closure date + grace period, or manual retention date'
      );
    });

    it('should show the empty state message when date applied does not exist', () => {
      mockCaseService.getCase = jest.fn().mockReturnValue(
        of({
          ...mockCaseData,
          retentionDateTimeApplied: undefined,
        })
      );

      const emptyStateFixture = TestBed.createComponent(CaseRetentionDateComponent);
      emptyStateFixture.detectChanges();

      expect(emptyStateFixture.nativeElement.textContent).toContain(
        'A retention policy has yet to be applied to this case.'
      );
      expect(emptyStateFixture.nativeElement.textContent).not.toContain(
        'Date applied is closure date + grace period, or manual retention date'
      );
    });
  });

  describe('judge/magistrate labels and values', () => {
    it.each([
      { flagState: false, expectedLabel: 'Judge(s)' },
      { flagState: true, expectedLabel: LABELS.judgesAndMagistrates },
    ])(
      'should display "$expectedLabel" when the updated-judge-label flag is $flagState',
      ({ flagState, expectedLabel }) => {
        featureFlags.isEnabled.mockReturnValue(flagState);
        mockCaseService.getCase.mockReturnValue(of(mockCaseData));
        fixture = TestBed.createComponent(CaseRetentionDateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const caseDetailsElement = fixture.nativeElement as HTMLElement;
        const judgeLabel = (Array.from(caseDetailsElement.querySelectorAll('dt')) as HTMLElement[]).find(
          (label: HTMLElement) => label.textContent?.trim() === expectedLabel
        );

        expect(judgeLabel).toBeTruthy();
      }
    );

    it.each([
      { flagState: false, judges: undefined, description: 'undefined' },
      { flagState: false, judges: [], description: 'an empty list' },
      { flagState: true, judges: undefined, description: 'undefined' },
      { flagState: true, judges: [], description: 'an empty list' },
    ])(
      'should display "-" when names are $description and the updated-judge-label flag is $flagState',
      ({ flagState, judges }) => {
        featureFlags.isEnabled.mockReturnValue(flagState);
        mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, judges }));
        fixture = TestBed.createComponent(CaseRetentionDateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(getDisplayedJudgeNamesValue().textContent?.trim()).toBe('-');
      }
    );

    it.each([false, true])('should display a single name when the updated-judge-label flag is %s', (flagState) => {
      featureFlags.isEnabled.mockReturnValue(flagState);
      mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, judges: ['Zoe Taylor'] }));
      fixture = TestBed.createComponent(CaseRetentionDateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(getDisplayedJudgeNames()).toEqual(['Zoe Taylor']);
    });

    it.each([
      {
        flagState: false,
        nameOrder: 'supplied',
        expectedNames: ['Zoe Taylor', 'Alex Brown'],
      },
      {
        flagState: true,
        nameOrder: 'alphabetical',
        expectedNames: ['Alex Brown', 'Zoe Taylor'],
      },
    ])(
      'should display two names in $nameOrder order when the updated-judge-label flag is $flagState',
      ({ flagState, expectedNames }) => {
        featureFlags.isEnabled.mockReturnValue(flagState);
        mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, judges: ['Zoe Taylor', 'Alex Brown'] }));
        fixture = TestBed.createComponent(CaseRetentionDateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(getDisplayedJudgeNames()).toEqual(expectedNames);
      }
    );

    it.each([
      {
        flagState: false,
        nameOrder: 'supplied',
        expectedNames: ['Zoe Taylor', 'Alex Brown', 'Morgan Reed'],
      },
      {
        flagState: true,
        nameOrder: 'alphabetical',
        expectedNames: ['Alex Brown', 'Morgan Reed', 'Zoe Taylor'],
      },
    ])(
      'should display all three names in $nameOrder order and the updated-judge-label flag is $flagState',
      ({ flagState, expectedNames }) => {
        featureFlags.isEnabled.mockReturnValue(flagState);
        mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, judges: names }));
        fixture = TestBed.createComponent(CaseRetentionDateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(getDisplayedJudgeNames()).toEqual(expectedNames);
      }
    );

    it('should preserve the supplied names when the updated-judge-label flag is enabled', () => {
      const originalNames = [...names];
      featureFlags.isEnabled.mockReturnValue(true);
      mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, judges: names }));
      fixture = TestBed.createComponent(CaseRetentionDateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(originalNames).toEqual(names);
    });

    it('should display the new case names alphabetically when changing to another case and the updated-judge-label flag is enabled', () => {
      featureFlags.isEnabled.mockReturnValue(true);
      mockActivatedRoute.snapshot.params.caseId = 1;
      mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, judges: names }));
      fixture = TestBed.createComponent(CaseRetentionDateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      mockActivatedRoute.snapshot.params.caseId = 2;
      mockCaseService.getCase.mockReturnValue(of({ ...mockCaseData, id: 2, judges: ['Priya Shah', 'Ben Lewis'] }));
      fixture = TestBed.createComponent(CaseRetentionDateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(getDisplayedJudgeNames()).toEqual(['Ben Lewis', 'Priya Shah']);
    });
  });
});
