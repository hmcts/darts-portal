import 'cypress-axe';
import './commands';
const path = require('path');
const downloadsFolder = Cypress.config('downloadsFolder');

describe('View Transcript', () => {
  beforeEach(() => {
    cy.login('requester-approver');
    cy.injectAxe();
    cy.contains('Search').click();
    cy.get('h1').should('contain', 'Search for a case');
    cy.get('#case_number').type('C20220620001');
    cy.get('button').contains('Search').click();

    cy.get('.govuk-table__row').contains('C20220620001');
  });

  it('should get to view transcripts from the case level', () => {
    cy.get('a').contains('C20220620001').click();
    cy.get('#transcripts-tab').contains('All Transcripts').click();
    cy.get('.govuk-tag--green').should('contain', 'Complete');
    cy.contains('Complete').parents('tr').contains('View').click();
    cy.contains('Case ID').parents('.govuk-summary-list__row').should('contain', 'C20220620001');
    cy.get('.govuk-details__summary-text').click();
    cy.get('.restriction').should('contain', 'Section 4(2) of the Contempt of Court Act 1981');
  });

  it('should get to view transcripts from the hearing level', () => {
    cy.get('a').contains('C20220620001').click();
    cy.get('h1').should('contain', 'C20220620001');
    cy.get('#hearingsTable').should('contain', '1 Sep 2023');
    cy.get('#hearingsTable a').contains('1 Sep 2023').click();
    cy.get('#hearing-transcripts-tab').contains('Transcripts').click();
    cy.get('.govuk-caption-l').should('contain', 'Hearing');
    cy.get('.flex-space-between > .govuk-heading-m').should('contain', 'Transcripts for this hearing');
    cy.contains('Complete').parents('tr').should('contain', 'Sentencing remarks');
    cy.get('.govuk-button').should('contain', 'Request a new transcript');
    cy.get('.govuk-tag--green').should('contain', 'Complete');
    cy.get('table tr:eq(2) a:contains("View")').click();
    cy.get('h1').should('contain', 'C20220620001_0.docx');
    cy.contains('Case ID').parents('.govuk-summary-list__row').should('contain', 'C20220620001');
    cy.get('.restriction').should('contain', 'Section 4(2) of the Contempt of Court Act 1981');
    cy.a11y();
  });

  it('should show default filename when it does not exist on view transcripts', () => {
    cy.get('a').contains('C20220620001').click();
    cy.get('h1').should('contain', 'C20220620001');
    cy.get('#hearingsTable').should('contain', '1 Sep 2023');
    cy.get('#hearingsTable a').contains('1 Sep 2023').click();
    cy.get('.govuk-caption-l').should('contain', 'Hearing');
    cy.get('#hearing-transcripts-tab').contains('Transcripts').click();
    cy.get('.flex-space-between > .govuk-heading-m').should('contain', 'Transcripts for this hearing');
    cy.contains('Complete').parents('tr').should('contain', 'Sentencing remarks');
    cy.get('.govuk-button').should('contain', 'Request a new transcript');
    cy.get('.govuk-tag--green').should('contain', 'Complete');
    cy.contains('21 Oct 2023').parents('tr').contains('View').click();
    cy.get('h1').should('contain', 'No transcription document has been uploaded for this request');
    cy.get('.restriction').should('contain', 'Section 4(2) of the Contempt of Court Act 1981');
  });

  it('should get to a completed transcript from Your transcripts', () => {
    cy.get('.moj-primary-navigation__link').contains('Your transcripts').click();
    cy.contains('FGH12345').parents('tr').contains('View').click();
    cy.get('.govuk-tag').should('contain', 'Complete');
  });

  it('should get to a rejected transcript from Your transcripts', () => {
    cy.get('.moj-primary-navigation__link').contains('Your transcripts').click();
    cy.contains('REJ12345').parents('tr').contains('View').click();
    cy.get('.govuk-tag').should('contain', 'Rejected');
    cy.get('.govuk-heading-m').should('contain', 'Your request was rejected');
    cy.get('p.govuk-body').should(
      'contain',
      '"This request will take longer to transcribe within the urgency level you require."'
    );
  });

  it('download a transcript', () => {
    cy.get('.moj-primary-navigation__link').contains('Your transcripts').click();
    cy.contains('FGH12345').parents('tr').contains('View').click();
    cy.get('#download-button').click();
    cy.readFile(path.join(downloadsFolder, 'C20220620001_0.docx')).should('exist');
  });
});

describe('ARM maintenance', () => {
  const maintenanceMessage =
    'The transcript file you have requested has been archived. ' +
    'The archive service is currently unavailable due to maintenance, ' +
    'so we are unable to retrieve your transcript file at this time. ' +
    'Please try again tomorrow.';

  const login = (armDown) => {
    cy.intercept('GET', '**/app/config', (req) => {
      req.continue((res) => {
        res.body.armDownForMaintenance = armDown;
      });
    });

    cy.login('requester-approver');
    cy.injectAxe();
  };

  const openArchivedTranscript = (journey) => {
    if (journey === 'Your transcripts') {
      cy.get('.moj-primary-navigation__link').contains('Your transcripts').click();
      cy.contains('tr', 'C20220620001')
        .should('contain', 'Court log')
        .contains('View')
        .click();
    } else {
      cy.contains('Search').click();
      cy.get('#case_number').type('C20220620001');
      cy.get('button').contains('Search').click();
      cy.get('a').contains('C20220620001').click();

      if (journey === 'Case') {
        cy.get('#transcripts-tab').contains('All Transcripts').click();
      } else {
        cy.get('#hearingsTable a').contains('1 Sep 2023').click();
        cy.get('#hearing-transcripts-tab').contains('Transcripts').click();
      }

      cy.contains('Eric Bristow').parents('tr').contains('View').click();
    }

    cy.get('#download-button').should('be.visible').and('be.enabled');
  };

  ['Case', 'Hearing', 'Your transcripts'].forEach((journey) => {
    it(`displays a maintenance warning when downloading an archived transcript from ${journey} during ARM maintenance`, () => {
      login('true');

      cy.intercept('GET', '**/api/transcriptions/9/document').as('downloadTranscript');

      openArchivedTranscript(journey);

      cy.get('#download-button').click();

      cy.get('app-govuk-banner').should('be.visible').and('contain.text', maintenanceMessage);
      cy.get('#download-button').should('be.disabled');

      // The preventative check should stop the download request
      cy.get('@downloadTranscript.all').should('have.length', 0);

      cy.a11y();
    });

    it(`displays a maintenance warning when downloading a transcript from ${journey} returns a 503`, () => {
      login('false');

      cy.intercept('GET', '**/api/transcriptions/9/document').as('downloadTranscript');

      openArchivedTranscript(journey);

      cy.get('app-govuk-banner').should('not.exist');
      cy.get('#download-button').click();

      cy.wait('@downloadTranscript').its('response.statusCode').should('eq', 503);

      cy.get('app-govuk-banner').should('be.visible').and('contain.text', maintenanceMessage);
      cy.get('#download-button').should('be.disabled');

      cy.a11y();
    });
  });

  ['true', 'false'].forEach((armDown) => {
    it(`allows downloading an unarchived transcript when ARM maintenance is ${armDown}`, () => {
      login(armDown);

      cy.intercept('GET', '**/api/transcriptions/*/document').as('downloadTranscript');

      cy.get('.moj-primary-navigation__link').contains('Your transcripts').click();
      cy.contains('FGH12345').parents('tr').contains('View').click();

      cy.get('#download-button').should('be.enabled').click();

      cy.wait('@downloadTranscript').its('response.statusCode').should('eq', 200);

      cy.get('app-govuk-banner').should('not.exist');
      cy.get('#download-button').should('be.enabled');

      cy.readFile(path.join(downloadsFolder, 'C20220620001_0.docx')).should('exist');
    });
  });

  it('allows downloading an archived transcript when ARM is not under maintenance', () => {
    login('false');

    // Override the stub's simulated 503 with a successful document response
    cy.intercept('GET', '**/api/transcriptions/9/document', (req) => {
      req.url = req.url.replace('/9/document', '/1/document');
    }).as('downloadTranscript');

    openArchivedTranscript('Case');

    cy.get('#download-button').click();

    cy.wait('@downloadTranscript').its('response.statusCode').should('eq', 200);

    cy.get('app-govuk-banner').should('not.exist');
    cy.get('#download-button').should('be.enabled');

    cy.readFile(path.join(downloadsFolder, 'C20220620001_0.docx')).should('exist');
  });
});
