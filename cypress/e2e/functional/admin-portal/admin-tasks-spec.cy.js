import 'cypress-axe';
import '../commands';

const adminTasksUrl = '/admin/admin-tasks';
const importLinkedCasesUrl = `${adminTasksUrl}/import-linked-cases`;
const importLinkedCasesHeading = 'Import Linked Case CSV file';

describe('Admin - Admin Tasks screen', () => {
  beforeEach(() => {
    cy.login('admin');
    cy.visit(adminTasksUrl);
    cy.injectAxe();
  });

  it('Load page', () => {
    cy.get('h1').should('have.text', 'Admin Tasks');

    cy.get('p.govuk-body').should('contain', 'Select an administrative task to get started.');
    cy.contains('app-card a', importLinkedCasesHeading)
      .should('be.visible')
      .and('have.attr', 'href', importLinkedCasesUrl);

    cy.a11y();
  });

  it('Navigate to Admin Tasks from the primary navigation', () => {
    cy.visit('/admin/courthouses');

    cy.contains('#admin-nav a', 'Admin Tasks').click();

    cy.location('pathname').should('eq', adminTasksUrl);
    cy.get('h1').should('have.text', 'Admin Tasks');

    cy.contains('#admin-nav a', 'Admin Tasks').should('have.class', 'active').and('have.attr', 'aria-current', 'page');
  });

  it('Display Admin Tasks after System configuration', () => {
    cy.contains('#admin-nav a', 'System configuration').parent().next().find('a').should('have.text', 'Admin Tasks');
  });

  it('Navigate to Import Linked Case CSV file', () => {
    cy.contains('app-card a', importLinkedCasesHeading).click();

    cy.location('pathname').should('eq', importLinkedCasesUrl);
    cy.get('h1').should('have.text', importLinkedCasesHeading);

    cy.contains('#admin-nav a', 'Admin Tasks').should('have.class', 'active').and('have.attr', 'aria-current', 'page');

    cy.a11y();
  });

  it('Navigate by clicking the card description area', () => {
    cy.contains('app-card a', importLinkedCasesHeading).closest('.card').click('center');

    cy.location('pathname').should('eq', importLinkedCasesUrl);
    cy.get('h1').should('have.text', importLinkedCasesHeading);
  });

  it('Return to Admin Tasks using the Back link', () => {
    cy.contains('app-card a', importLinkedCasesHeading).click();

    cy.get('a.govuk-back-link').should('contain', 'Back').click();

    cy.location('pathname').should('eq', adminTasksUrl);
    cy.get('h1').should('have.text', 'Admin Tasks');
  });

  [
    { width: 1280, height: 800, columns: 3 },
    { width: 768, height: 1024, columns: 2 },
    { width: 375, height: 812, columns: 1 },
  ].forEach(({ width, height, columns }) => {
    it(`Display cards in ${columns} column(s) at ${width}px`, () => {
      cy.viewport(width, height);

      cy.get('app-card-list .card-group').should(($cardGroup) => {
        const gridTemplateColumns = getComputedStyle($cardGroup[0]).gridTemplateColumns;
        expect(gridTemplateColumns.split(' ')).to.have.length(columns);
      });
    });
  });

  it('Allow the Import Linked Case CSV file link to receive focus', () => {
    cy.contains('app-card a', importLinkedCasesHeading).focus();
    cy.focused().should('contain.text', importLinkedCasesHeading).and('have.attr', 'href', importLinkedCasesUrl);
  });

  it('Navigate to Import Linked Case CSV file using the keyboard', () => {
    cy.contains('app-card a', importLinkedCasesHeading).focus();

    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.location('pathname').should('eq', importLinkedCasesUrl);
    cy.get('h1').should('have.text', importLinkedCasesHeading);
  });
});

describe('Admin - Admin Tasks permissions', () => {
  beforeEach(() => {
    cy.login('superuser');
  });

  it('Do not display Admin Tasks for a super user', () => {
    cy.visit('/admin/courthouses');

    cy.get('#admin-nav').should('be.visible');
    cy.contains('#admin-nav a', 'Admin Tasks').should('not.exist');
  });

  it('Prevent direct access to Admin Tasks for a super user', () => {
    cy.visit(adminTasksUrl);
    cy.location('pathname').should('eq', '/page-not-found');
  });

  it('Prevent direct access to Import Linked Cases for a super user', () => {
    cy.visit(importLinkedCasesUrl);
    cy.location('pathname').should('eq', '/page-not-found');
  });
});
