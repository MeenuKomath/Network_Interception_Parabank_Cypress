import { AccountPage } from '../pages/AccountPage';

describe('Network Interception - ParaBank Application', () => {
    const accountPage = new AccountPage();
    let username = '';
    let password = '';

    beforeEach(() => {
        cy.env(['TEST_USERNAME', 'TEST_PASSWORD']).then((env) => {
            username = env.TEST_USERNAME || '';
            password = env.TEST_PASSWORD || '';
        });
    });

    it('TC : 01 - Intercept and Verification of ParaBank Login', () => {
        cy.setupParaBankIntercept('interceptLoginRequest');
        cy.loginToParaBank(username, password);

        cy.wait('@loginRequest').then((interception) => {
            accountPage.accountTable.should('be.visible');

            // Single call logs to Terminal, Browser UI, and Mochawesome Report
            cy.logReport('Intercepted Login Request & Response', {
                requestUrl: interception.request.url,
                requestMethod: interception.request.method,
                requestHeaders: interception.request.headers,
                requestBody: interception.request.body,
                responseStatusCode: interception.response?.statusCode,
                responseHeaders: interception.response?.headers,
            });
        });
    });

    it('TC : 02 - Intercept and Mock Accounts Overview Table', () => {
        cy.setupParaBankIntercept('mockAccountOverview');
        cy.loginToParaBank(username, password);

        cy.wait('@mockAccountOverview');

        accountPage.accountTable.should('be.visible');
        accountPage.verifyAccountRow(0, '12345', '-$3310.00', '$0.00');
        accountPage.verifyAccountRow(1, '12456', '$420.45', '$420.45');
        accountPage.verifyTotalRow('-$2889.55');

        cy.logReport('All mock data assertions passed successfully!');
    });

    it('TC : 03 - Abort Interception (Network Failure)', () => {
        cy.setupParaBankIntercept('abortLoginRequest');
        cy.loginToParaBank(username, password, true);

        cy.wait('@abortLoginRequest').then((interception) => {
            expect(interception.response.statusCode).to.eq(500);

            cy.logReport('Simulated 500 Server Error Details', {
                statusCode: interception.response.statusCode,
                body: interception.response.body,
            });
        });

        cy.url().should('include', 'login.htm');
    });
});
