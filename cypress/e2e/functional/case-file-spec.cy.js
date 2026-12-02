import 'cypress-axe';
import './commands';

describe('Case file screen', () => {
  // Remove this helper and its setup calls when updated-judge-label is removed.
  function setUpdatedJudgeLabelFlag(enabled) {
    cy.intercept('GET', '/app/config', (req) => {
      req.continue((res) => {
        res.body.launchDarklyLocalOverride = true;
        res.body.launchDarklyLocalFlags = {
          ...res.body.launchDarklyLocalFlags,
          'updated-judge-label': enabled,
        };
      });
    }).as('getJudgeLabelConfig');
  }

  function stubHearingNames() {
    cy.intercept('GET', '/api/cases/5/hearings', (req) => {
      req.continue((res) => {
        res.body[0].judges = ['Zoe Taylor', 'Alex Brown', 'Morgan Reed'];
      });
    }).as('getCaseHearings');
  }

  describe('error scenarios', () => {
    beforeEach(() => {
      cy.login();
    });

    it('shows the 400 error page', () => {
      cy.visit('/case/400');
      cy.injectAxe();
      cy.get('h1').should('contain', 'There is a problem with the service');

      cy.a11y();
    });

    it('shows the 403 error page', () => {
      cy.visit('/case/403');
      cy.injectAxe();
      cy.get('h1').should('contain', 'You do not have permission to access this page');

      cy.a11y();
    });

    it('shows the 404 error page', () => {
      cy.visit('/case/404');
      cy.injectAxe();
      cy.get('h1').should('contain', 'Page not found');

      cy.a11y();
    });
  });

  describe('Case file headings', () => {
    beforeEach(() => {
      cy.login();
      setUpdatedJudgeLabelFlag(true);
      stubHearingNames();

      cy.visit('/case/5');
      cy.wait(['@getJudgeLabelConfig', '@getCaseHearings']);
    });

    it('should display the case headings in the case file when updated-judge-label is enabled', () => {
      cy.get('app-case-file').should('exist');

      cy.get('app-govuk-heading h1').should('contain.text', 'C20220620005');
      cy.get('app-govuk-heading .govuk-caption-l').should('contain.text', 'Case ID');

      const headings = [
        'Courthouse',
        'Judge(s)/Magistrates',
        'Prosecutor(s)',
        'Defence(s)',
        'Defendant(s)',
        //'Linked case(s)' - this field does not appear in C20220620005 so will be checked elsewhere
        'Retained until',
      ];

      headings.forEach((headingText) => {
        cy.get('app-case-file h2')
          .filter((_, heading) => heading.textContent.trim() === headingText)
          .should('have.length', 1);
      });
    });

    it('should toggle judge list between expanded and collapsed states (with <details>)', () => {
      cy.visit('/case/5');

      cy.get('.govuk-details').should('not.have.attr', 'open');

      cy.get('.govuk-details summary .govuk-details__summary-text').should('contain.text', 'See more');

      cy.get('app-see-more-list .govuk-body').children().filter('br').should('have.length', 2);

      cy.get('.govuk-details summary').click();

      cy.get('.govuk-details').should('have.attr', 'open');

      cy.get('.govuk-details summary .govuk-details__summary-text').should('contain.text', 'See less');

      cy.get('app-see-more-list .govuk-body').children().filter('br').should('have.length.greaterThan', 2);

      cy.get('.govuk-details summary').click();

      cy.get('.govuk-details').should('not.have.attr', 'open');

      cy.get('.govuk-details summary .govuk-details__summary-text').should('contain.text', 'See more');

      cy.get('app-see-more-list .govuk-body').children().filter('br').should('have.length', 2);
    });

    it('should display "Judge(s)/Magistrates" label and alphabetical judge/magistrate names with commas and spaces when updated-judge-label is enabled', () => {
      cy.get('#hearingsTable th[aria-label="Judge(s)/Magistrates column header"]').should(($heading) => {
        expect($heading.text().trim()).to.equal('Judge(s)/Magistrates');
      });
      cy.get('#hearingsTable th[aria-label="Judge(s)/Magistrates column header"]').then(($heading) => {
        cy.get('#hearingsTable tbody tr')
          .first()
          .find('td')
          .eq($heading[0].cellIndex)
          .should(($cell) => {
            expect($cell.text().trim()).to.equal('Alex Brown, Morgan Reed, Zoe Taylor');
          });
      });
    });
  });

  // Remove this group when updated-judge-label is removed.
  describe('Case file headings - updated-judge-label disabled', () => {
    beforeEach(() => {
      cy.login();
      setUpdatedJudgeLabelFlag(false);
      stubHearingNames();

      cy.visit('/case/5');
      cy.wait(['@getJudgeLabelConfig', '@getCaseHearings']);
    });

    it('should display the case headings in the case file when updated-judge-label is disabled', () => {
      cy.get('app-case-file').should('exist');

      cy.get('app-govuk-heading h1').should('contain.text', 'C20220620005');
      cy.get('app-govuk-heading .govuk-caption-l').should('contain.text', 'Case ID');

      const headings = ['Courthouse', 'Judge(s)', 'Prosecutor(s)', 'Defence(s)', 'Defendant(s)', 'Retained until'];

      headings.forEach((headingText) => {
        cy.get('app-case-file h2')
          .filter((_, heading) => heading.textContent.trim() === headingText)
          .should('have.length', 1);
      });
    });

    it('should display "Judge" label and preserve judge/magistrate name order and comma-only separators when updated-judge-label is disabled', () => {
      cy.get('#hearingsTable th[aria-label="Judge column header"]').should(($heading) => {
        expect($heading.text().trim()).to.equal('Judge');
      });
      cy.get('#hearingsTable th[aria-label="Judge column header"]').then(($heading) => {
        cy.get('#hearingsTable tbody tr')
          .first()
          .find('td')
          .eq($heading[0].cellIndex)
          .should(($cell) => {
            expect($cell.text().trim()).to.equal('Zoe Taylor,Alex Brown,Morgan Reed');
          });
      });
    });
  });

  describe('Linked cases', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should display all linked cases with active and inactive links', () => {
      cy.visit('/case/24');

      cy.contains('h2.govuk-heading-s', 'Linked case(s)')
        .next('ul')
        .within(() => {
          cy.get('li').should('have.length', 3);
          cy.contains('a', 'C20220622021').should('have.attr', 'href', '/case/21');
          cy.contains('li', 'C20220622022').should('not.have.descendants', 'a');
          cy.contains('a', 'C20220622023').should('have.attr', 'href', '/case/23');
        });
    });

    it('should display linked cases when the case is anonymised', () => {
      cy.visit('/case/23');

      cy.get('#warning-message').should('contain.text', 'This case has passed its retention date');

      cy.contains('h2.govuk-heading-s', 'Linked case(s)')
        .next('ul')
        .within(() => {
          cy.get('li').should('have.length', 1);
          cy.contains('a', 'C20220622024').should('have.attr', 'href', '/case/24');
        });
    });

    it('should navigate to a linked case and display its details', () => {
      cy.visit('/case/24');

      cy.contains('h2.govuk-heading-s', 'Linked case(s)').next('ul').contains('a', 'C20220622021').click();
      cy.url().should('include', '/case/21');
      cy.get('app-govuk-heading h1').should('contain.text', 'C20220622021');

      cy.contains('h2.govuk-heading-s', 'Linked case(s)').next('ul').contains('a', 'C20220622024').click();
      cy.url().should('include', '/case/24');
      cy.get('app-govuk-heading h1').should('contain.text', 'C20220622024');
    });

    it('should display linked cases label when a case has some', () => {
      cy.visit('/case/21');
      cy.contains('h2.govuk-heading-s', 'Linked case(s)').should('exist');
    });

    it('should not display linked cases when a case has none', () => {
      cy.visit('/case/20');
      cy.contains('h2.govuk-heading-s', 'Linked case(s)').should('not.exist');
    });

    it('should display inactive linked cases as plain text', () => {
      cy.visit('/case/22');

      cy.contains('h2.govuk-heading-s', 'Linked case(s)')
        .next('ul')
        .within(() => {
          cy.contains('li', 'C20220622024').should('exist').and('not.have.descendants', 'a');
          cy.get('a').should('not.exist');
        });
    });

    it('should have no accessibility violations in linked cases', () => {
      cy.visit('/case/24');

      cy.injectAxe();
      cy.contains('h2.govuk-heading-s', 'Linked case(s)').should('exist');
      cy.a11y();
    });
  });

  describe('Winter/Summer date display', () => {
    beforeEach(() => {
      cy.login();
    });

    function verifyRetainedDate(caseId, retainedDate) {
      cy.visit(`/case/${caseId}`);
      cy.get('h2.govuk-heading-s').should('contain', 'Retained until');
      cy.get('p.govuk-body').should('contain', retainedDate);
    }

    it('should display winter date of 10 Feb 2030', () => {
      verifyRetainedDate(20, '10 Feb 2030');
    });

    it('should display summer date of 11 Aug 2030', () => {
      verifyRetainedDate(21, '11 Aug 2030');
    });
  });

  describe('expired cases', () => {
    beforeEach(() => {
      cy.login();
    });

    it('should show limited information for an expired case and not request hearings, transcripts or annotations from the server', () => {
      let hearingsCalls = 0;
      let transcriptsCalls = 0;
      let annotationsCalls = 0;

      cy.intercept('GET', '**/hearings**', (req) => {
        hearingsCalls += 1;
        req.reply({ statusCode: 200, body: [] });
      });

      cy.intercept('GET', '**/transcripts**', (req) => {
        transcriptsCalls += 1;
        req.reply({ statusCode: 200, body: [] });
      });

      cy.intercept('GET', '**/annotations**', (req) => {
        annotationsCalls += 1;
        req.reply({ statusCode: 200, body: [] });
      });

      cy.visit('/case/10');
      cy.injectAxe();
      cy.get('h1').should('contain', 'C20220622031');

      cy.get('.govuk-body').should('contain', 'Swansea');
      cy.get('.govuk-body').should('contain', '10 Aug 2023');

      //Should not contain

      cy.get('a.govuk-link').should('not.exist'); //View or change
      cy.get('a.moj-sub-navigation__link').should('not.exist'); //Tabs

      cy.get('#warning-message').should(
        'contain',
        'This case has passed its retention date on 10 Aug 2023. Data was deleted in line with HMCTS policy.'
      );

      cy.then(() => {
        expect(hearingsCalls).to.eq(0);
        expect(transcriptsCalls).to.eq(0);
        expect(annotationsCalls).to.eq(0);
      });

      cy.a11y();
    });

    it('should route to expired case page for expired case links', () => {
      cy.visit('/case/10/transcripts/1');
      cy.get('.govuk-heading-xl').contains('The page you are looking for no longer exists');
      cy.get('.govuk-body').contains('The case has passed its retention date and expired.');
      cy.get('.govuk-link').contains('Go back');

      cy.visit('/case/10/retention');
      cy.get('.govuk-heading-xl').contains('The page you are looking for no longer exists');
      cy.get('.govuk-body').contains('The case has passed its retention date and expired.');
      cy.get('.govuk-link').contains('Go back');

      cy.visit('/case/10/hearing/1');
      cy.get('.govuk-heading-xl').contains('The page you are looking for no longer exists');
      cy.get('.govuk-body').contains('The case has passed its retention date and expired.');
      cy.get('.govuk-link').contains('Go back');

      cy.visit('/case/10/hearing/1/request-transcript');
      cy.get('.govuk-heading-xl').contains('The page you are looking for no longer exists');
      cy.get('.govuk-body').contains('The case has passed its retention date and expired.');
      cy.get('.govuk-link').contains('Go back');

      cy.visit('/case/10/hearing/1/transcripts/1');
      cy.get('.govuk-heading-xl').contains('The page you are looking for no longer exists');
      cy.get('.govuk-body').contains('The case has passed its retention date and expired.');
      cy.get('.govuk-link').contains('Go back');

      cy.visit('/case/10/hearing/1/add-annotation');
      cy.get('.govuk-heading-xl').contains('The page you are looking for no longer exists');
      cy.get('.govuk-body').contains('The case has passed its retention date and expired.');
      cy.get('.govuk-link').contains('Go back');
    });
  });

  describe('valid cases', () => {
    beforeEach(() => {
      cy.login();
      cy.contains('Search').click();
      cy.get('#case_number').type('C20220620001');
      cy.get('button').contains('Search').click();
      cy.contains('C20220620001').click();
    });

    describe('Reporting restrictions', () => {
      it('Displays restrictions', () => {
        cy.contains('Show restrictions').click();
        cy.get('.govuk-details__text').contains(
          'Restriction applied: Section 4(2) of the Contempt of Court Act 1981 - Applied 01 Sep 2023'
        );
        cy.get('.govuk-details__text').contains('Restrictions lifted: 01 Sep 2023');
      });
    });

    describe('Hearings Tab', () => {
      it('Tab exists', () => {
        cy.get('a.moj-sub-navigation__link').first().should('contain', 'Hearings');
      });

      it('Displays table of hearings', () => {
        cy.injectAxe();
        cy.get('#hearingsTable')
          .find('.govuk-table__row')
          .then((rows) => {
            expect(rows.length).equal(8);
          });

        cy.a11y();
      });
    });

    describe('Court log tab', () => {
      it('Tab exists', () => {
        cy.get('a.moj-sub-navigation__link').eq(1).should('contain', 'Court log');
      });

      it('Displays table of court log', () => {
        cy.injectAxe();
        cy.contains('Court log').click();
        cy.get('#court-log-table')
          .find('.govuk-table__row')
          .then((rows) => {
            expect(rows.length).equal(5);
          });

        cy.a11y();
      });

      it('should show message for anonymised events', () => {
        cy.contains('Court log').click();
        cy.get('.govuk-hint').contains('The event text has been anonymised in line with HMCTS policy');
      });

      it('should load initial court log rows and paginate to next page', () => {
        cy.visit('/case/16');
        cy.contains('Court log').click();

        cy.get('#court-log-table tbody .govuk-table__row').should('have.length.at.least', 1);

        cy.get('.govuk-pagination__item--current').should('contain', '1');

        cy.get('.govuk-pagination__next a').click();

        cy.get('#court-log-table tbody .govuk-table__row').should('exist');
        cy.get('.govuk-pagination__item--current').should('contain', '2');
      });
    });

    describe('Transcripts Tab', () => {
      it('Tab exists', () => {
        cy.get('a.moj-sub-navigation__link').should('contain', 'All Transcripts');
      });

      it('Transcript count', () => {
        cy.get('#transcripts-tab .count').should('contain', '8');
      });

      it('Displays table of transcripts', () => {
        cy.injectAxe();
        cy.contains('All Transcripts').click();
        cy.get('#transcriptsTable')
          .find('tr')
          .then((rows) => {
            expect(rows.length).equal(9); // 9 including header row
          });

        cy.a11y();
      });
    });

    describe('Annotations Tab', () => {
      it('Tab exists', () => {
        cy.get('a.moj-sub-navigation__link').last().should('contain', 'All annotations');
      });

      it('Annotations count', () => {
        cy.get('#annotations-tab .count').should('contain', '2');
      });

      it('Displays table of annotations', () => {
        cy.injectAxe();
        cy.contains('All annotations').click();
        cy.get('#annotationsTable')
          .find('tr')
          .then((rows) => {
            expect(rows.length).equal(3); // 3 including header row
          });

        cy.a11y();
      });
    });
  });

  describe('Judicial Conduct role', () => {
    beforeEach(() => {
      cy.login('judicial-conduct');

      cy.contains('Search').click();
      cy.get('#case_number').type('C20220620001');
      cy.get('button').contains('Search').click();
      cy.contains('C20220620001').click();
    });

    it('can access the Hearings tab and displays the hearings (AC1)', () => {
      cy.get('a.moj-sub-navigation__link').contains('Hearings').should('be.visible').click();

      cy.get('#hearingsTable').find('.govuk-table__row').should('be.visible').should('have.length', 8);
    });

    it('can access the Court Log tab and displays the court log (AC2)', () => {
      cy.get('a.moj-sub-navigation__link').contains('Court log').should('be.visible').click();

      cy.get('#court-log-table').find('.govuk-table__row').should('be.visible').should('have.length', 5);
    });

    it('can access the All Transcripts tab and displays the transcripts (AC3)', () => {
      cy.get('a.moj-sub-navigation__link').contains('All Transcripts').should('be.visible').click();

      cy.get('#transcriptsTable').find('tr').should('be.visible').should('have.length', 9); // 9 including header row
    });
  });

  describe('retention date', () => {
    describe('valid role', () => {
      beforeEach(() => {
        cy.login();
      });

      it('should show retain until for valid role', () => {
        //Defaults to valid role
        cy.contains('Search').click();
        cy.get('#case_number').type('C20220620001');
        cy.get('button').contains('Search').click();
        cy.contains('C20220620001').click();

        cy.get('h2.govuk-heading-s').should('contain', 'Retained until');
        cy.get('p.govuk-body').should('contain', '15 Sep 2030');
        cy.get('a.govuk-link').should('contain', 'View or change');
      });

      it('should show no date applied for valid role', () => {
        //Defaults to valid role
        cy.contains('Search').click();
        cy.get('#case_number').type('C20220620002');
        cy.get('button').contains('Search').click();
        cy.contains('C20220620002').click();

        cy.get('h2.govuk-heading-s').should('contain', 'Retained until');
        cy.get('p.govuk-body').should('contain', 'No date applied');
        cy.get('a.govuk-link').should('contain', 'View or change');
      });

      it('should show warning message for valid role', () => {
        //Defaults to valid role
        cy.contains('Search').click();
        cy.get('#case_number').type('C20220620001');
        cy.get('button').contains('Search').click();
        cy.contains('C20220620001').click();

        cy.get('a.govuk-link').contains('View or change').click();

        cy.get('.govuk-warning-text__text').should(
          'contain',
          'Date applied is closure date + grace period, or manual retention date'
        );
      });

      it('should show no warning message for valid role', () => {
        //Defaults to valid role
        cy.contains('Search').click();
        cy.get('#case_number').type('C20220620002');
        cy.get('button').contains('Search').click();
        cy.contains('C20220620002').click();

        cy.get('a.govuk-link').contains('View or change').click();
        cy.get('.govuk-warning-text__text').should('not.exist');
      });
    });

    describe('invalid role', () => {
      beforeEach(() => {
        cy.login('transcriber');
      });

      it('should hide retain until for invalid role', () => {
        cy.contains('Search').click();
        cy.get('#case_number').type('C20220620002');
        cy.get('button').contains('Search').click();
        cy.contains('C20220620002').click();

        cy.contains('Retained until').should('not.exist');
        cy.contains('View or change').should('not.exist');
      });
    });
  });
});
