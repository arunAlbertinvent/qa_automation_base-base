# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Playwright-based UI automation framework (with API integration) for the Albert Inventory Management System. JavaScript (CommonJS with ES module config), Playwright v1.58.1.

## Common Commands

```bash
# Run all tests
npx playwright test

# Run a single test file
npx playwright test tests/web/Worksheet.spec.js

# Run tests matching a grep pattern
npx playwright test --grep "test name"

# Run by tag
npx playwright test --grep "@smoke"

# Run headed (visible browser)
npx playwright test --headed

# Run in CI mode (headless)
CI=true npx playwright test

# Switch environment (default: stage)
ENV=dev npx playwright test

# View HTML test report
npx playwright show-report

# Allure reporting
npm run allure:generate
npm run allure:open
npm run allure:serve

# Clean all artifacts
npm run clean:all
```

## Architecture

### Three-Layer Page Object Model

1. **Locators** (`pageobjects/locators/{Page}PageLocators.js`) — all selectors live here, never inline in page methods
2. **Page Objects** (`pageobjects/pages/{Page}Page.js`) — action methods, verification methods, and business methods that compose them
3. **BasePage** (`pageobjects/BasePage.js`) — coordinator that initializes all page objects and exposes them via uppercase getters (`.Dashboard`, `.Project`, `.WorkSheet`, etc.)

### Fixture System

- `fixture/web.fixture.js` — extends Playwright test with auto-login (email + authenticator CODE), environment config loading, and page context. Provides `page` and `basePage` to tests.
- `fixture/api.fixture.js` — JWT-authenticated API client. Creates resources (project, location, report) during setup, auto-deletes them during teardown. Provides `apiSetup` with `token`, `projectId`, `locationId`, `reportId`. Persists created resource IDs to `testdata/fechedCreatedData.json`.
- `fixture/combined.fixture.js` — uses `mergeTests()` to combine web + API fixtures for integration tests.

```js
// Pure UI test
import { webTest } from '../fixture/web.fixture.js';
webTest('test name', async ({ page, basePage }) => { ... });

// Integration test (API setup + web)
import { combinedTest } from '../fixture/combined.fixture.js';
combinedTest('test name', async ({ page, basePage, apiSetup }) => { ... });
```

### API Client Layer

`api/` uses a factory pattern: `apiFactory(apiContext)` returns typed clients (`auth`, `project`, `location`, `report`). The `apiContext` holds a Playwright `request` object, `baseUrl`, and JWT token.

### Key Utilities

- `utils/uiHelper.js` — element interaction wrappers (`click`, `fill`, `hover`, `scrollIntoView`, `getText`, `wait`, `waitForElement`). Instantiated in page objects.
- `utils/wait.util.js` — named delays: `waitForSmallDelay` (1s), `waitForTableLoad` (2s), `waitForFormLoad` (3s), `waitForMediumDelay` (4s), `waitForPageLoad` (5s), `waitForLongDelay` (8s), `waitForProcessCompletion` (10s), `waitForOfficeEditorLoad` (12s)
- `utils/fileHandling.util.js` — `readJSON`, `writeJSON`, `readCSV`, `writeCSV`, `parseHTMLTable`, `fileExists`, `deleteFile`
- `utils/env.util.js` — `loadEnv()` loads `config/{env}_config.env` (defaults to `stage`); `getEnvValue()` reads vars (throws if missing)
- `utils/logger.util.js` — structured logging to `logs/` directory (info, error, warn, debug)

### Test Data

- `testdata/dataSetGenerator.js` — Faker-based generators with `STATIC_DATA` and `FAKER_GENERATORS` objects. Supports: project, task, parameterGroup, user, inventory.
- `testdata/testdata.json` — static test data (projects, notebooks, worksheets, parameters)
- `testdata/fechedCreatedData.json` — dynamically updated by API fixture with created resource IDs (projectId, albertId, name, etc.)

### Environment Config

Two environments (`dev`, `stage`) via `config/{env}_config.env`. Stage is default. Key variables: `BASE_URL`, `BASE_URL_API`, `email`, `CODE`, `API_USERNAME`, `API_PASSWORD`, `JWT_TOKEN`.

## Code Rules (from AI_RULES.md)

- **No inline locators** — all locators in separate `{Page}PageLocators.js` classes
- **Atomic methods** — one UI action per method, compose into business methods
- **Tests call business methods only** — never raw action or verification methods directly
- **Method naming**: actions use verb-noun (`clickProjectMenu`), verifications use `verify` prefix, business methods describe the full flow (`navigateToProjectAndApplyTemplate`)
- **Use `frameLocator()` for iframes**
- **Don't create duplicate test files** — modify existing ones
- **Reuse existing page object methods** — add missing ones to the page object, don't put logic in test files
- **Test tags**: use `@smoke`, `@regression`, `@TCxxx` for categorization

### Code Structure Pattern

```javascript
// Locator class — all selectors here
class ExamplePageLocators {
  constructor(page) {
    this.menuIcon = page.locator('#menu');
    this.optionLink = page.getByRole('link', { name: 'Option' });
  }
}

// Page class — atomic actions → business methods
async clickMenu() { await this.locators.menuIcon.click(); }
async selectOption() { await this.locators.optionLink.click(); }
// Business method composes atomics
async completeBusinessFlow() {
  await this.clickMenu();
  await this.selectOption();
}

// Test — only calls business methods
combinedTest('should complete flow @TC011', async ({ basePage }) => {
  await basePage.Example.completeBusinessFlow();
});
```

### New Tab / Popup Pattern

```javascript
const [newPage] = await Promise.all([
  page.context().waitForEvent('page'),
  actionThatOpensNewTab(),
]);
```

## Playwright Config Highlights

- Test timeout: 130s, expect timeout: 30s
- Retries: 1 (2 total attempts)
- Browser: Chromium (headless when `CI=true`, headed locally)
- Viewport: null (maximized window)
- Screenshots: always; traces: retained on failure
- Reporters: HTML + Allure

## CI/CD

- **Jenkins** (`Jenkinsfile`): Docker-based parallel execution across 5 test suites (Worksheet, NotebookCreation, TasksESignature, Reports, ProjectCreation), Allure reporting, email notifications
- **CircleCI** (`.circleci/config.yml`): Node-based with npm caching, parallel worksheet and task test jobs
