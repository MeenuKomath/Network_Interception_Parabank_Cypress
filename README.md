# ParaBank Network Interception Framework (Cypress & JavaScript)

[![Cypress E2E Automation Pipeline](https://github.com)](https://github.com)
![Cypress](https://shields.io)
![JavaScript](https://shields.io)
![Mochawesome](https://shields.io)

An automated end-to-end (E2E) testing framework built with **Cypress** and **JavaScript** demonstrating advanced **Network Interception** (`cy.intercept()`) against the [ParaBank Online Banking](https://parabank.parasoft.com) demo application. The framework follows the **Page Object Model (POM)** design pattern, abstracts repetitive workflows into custom Cypress commands, attaches structured HTTP logs and execution videos directly to **Mochawesome HTML reports** via `cy.addTestContext()`, and integrates with **GitHub Actions** for continuous testing.

---

## Key Features

* **Mochawesome HTML Reporting with Embedded Videos & Context:** Generates self-contained HTML reports (`cypress/reports/html`) featuring embedded MP4 execution videos for **both passed and failed** test runs alongside structured HTTP request/response logs via `cy.addTestContext()`.
* **Custom Cypress Commands (`commands.js`):** Encapsulates authentication (`cy.loginToParaBank()`), interception setup (`cy.setupParaBankIntercept()`), and silent report logging (`cy.logReport()`) to keep spec files clean and readable.
* **Live Traffic Spying:** Intercepts `POST **/parabank/login.htm*` requests and embeds HTTP methods, request/response headers, payloads, and status codes directly into the test report.
* **API Response Mocking:** Stubs `GET **/services_proxy/bank/customers/*/accounts` using external JSON fixtures (`mockdata.json`) to validate UI rendering of positive, negative, and zero account balances without relying on backend database state.
* **Network Failure & Error Simulation:** Forces `500 Internal Server Error` responses on login requests to verify application resilience and graceful error handling.
* **Modern Cypress Security Compliance:** Uses asynchronous `cy.env()` with `{ log: false }` masking for sensitive credentials (`TEST_USERNAME`, `TEST_PASSWORD`) and synchronous `Cypress.expose()` for non-sensitive route paths (`loginPath`).
* **Page Object Model (POM):** Decouples DOM selectors and table row assertions (`LoginPage.js` and `AccountPage.js`) from test specifications.
* **CI/CD Ready:** Configured with a GitHub Actions workflow that injects repository secrets via `CYPRESS_*` environment variables and bundles HTML reports and execution videos into a single downloadable artifact.

---

## Project Structure

```text
Network_Interception_Parabank_Cypress/
├── .github/
│   └── workflows/
│       └── cypress.yml             # GitHub Actions CI/CD pipeline configuration
├── cypress/
│   ├── e2e/
│   │   └── test.spec.cy.js         # Network interception test suite (TC-01 to TC-03)
│   ├── fixtures/
│   │   └── mockdata.json           # Mock JSON payload for Accounts Overview table
│   ├── pages/
│   │   ├── AccountPage.js          # Locators & row verification methods for Accounts Overview
│   │   └── LoginPage.js            # Locators & navigation/login actions for ParaBank
│   ├── reports/
│   │   └── html/                   # Generated Mochawesome HTML/JSON reports & assets
│   ├── support/
│   │   ├── commands.js             # Custom commands (loginToParaBank, setupParaBankIntercept, logReport)
│   │   └── e2e.js                  # Global reporter registration & support imports
│   └── videos/                     # Recorded MP4 execution videos (retained for pass & fail)
├── cypress.config.js               # Base URL, exposed paths, video & Mochawesome reporter config
├── cypress.env.json                # Local sensitive credentials (excluded from Git)
└── package.json                    # Project dependencies and scripts
```

---

## Test Scenarios Covered

| Test Case | Intercept Type | Target Endpoint | Validation Objective |
| :--- | :--- | :--- | :--- |
| **TC : 01** | **Spy / Monitor** | `POST **/parabank/login.htm*` | Captures live login traffic, attaches request/response headers, method, and status code to the Mochawesome report via `cy.logReport()`, and verifies dashboard visibility. |
| **TC : 02** | **Stub / Mock** | `GET **/services_proxy/bank/customers/*/accounts` | Replaces live account data with `mockdata.json` and verifies row balances (`-$3310.00`, `$420.45`) and the calculated `Total` (`-$2889.55`). |
| **TC : 03** | **Abort / Fault** | `POST **/parabank/login.htm*` | Injects a `500 Internal Server Error` response, logs error details to the report, and confirms the user stays safely on `login.htm`. |

---

## Setup & Local Execution

### 1. Prerequisites
* **Node.js** (v20 or v24+ recommended)
* **npm**

### 2. Install Dependencies
Clone the repository and install the required packages:
```bash
git clone https://github.com
cd Network_Interception_Parabank_Cypress
npm ci
```

### 3. Configure Local Credentials
Create a `cypress.env.json` file in the project root (ensure this file is listed in `.gitignore` so credentials are never committed):
```json
{
  "TEST_USERNAME": "john",
  "TEST_PASSWORD": "demo"
}
```

### 4. Run Tests
* **Headless Mode (Generates Mochawesome HTML Report & Execution Videos):**
  ```bash
  npx cypress run --browser chrome
  ```
* **Interactive Mode (Cypress Test Runner):**
  ```bash
  npx cypress open
  ```

---

## Viewing Test Reports & Execution Videos

After running tests in headless mode (`npx cypress run`):
1. Open `cypress/reports/html/index.html` in any web browser.
2. Expand any passed or failed test case (`TC : 01` – `TC : 03`) to inspect:
   * **Structured HTTP Context Logs:** Request URLs, methods, headers, payloads, and response codes attached via `cy.addTestContext()`.
   * **Embedded Execution Videos:** Full MP4 recordings of the browser run attached automatically for both successful and failed tests.

---

## CI/CD Pipeline (GitHub Actions)

The workflow in `.github/workflows/cypress.yml` triggers automatically on every `push` or `pull_request` to `main` or `master`.

1. Navigate to your GitHub repository **Settings > Secrets and variables > Actions**.
2. Add the following **Repository Secrets**:
   * `TEST_USERNAME`: Your ParaBank test username
   * `TEST_PASSWORD`: Your ParaBank test password
3. GitHub Actions maps these secrets to `CYPRESS_TEST_USERNAME` and `CYPRESS_TEST_PASSWORD`, allowing `cy.env(['TEST_USERNAME', 'TEST_PASSWORD'])` to resolve them securely at runtime.
4. Once completed, download **`cypress-mochawesome-report-and-videos`** from the **Artifacts** section of the workflow run, unzip it, and open `reports/html/index.html` to view the report with working offline video playback (failure screenshots are archived separately under `cypress-failure-screenshots`).
