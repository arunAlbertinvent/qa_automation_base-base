import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../../pageobjects/pages/LoginPage';

// Custom fixtures
export const test = base.extend({
  // Authenticated page fixture
  authenticatedPage: async ({ page }, use) => {
    const BASE_URL = process.env.BASE_URL;
    const email = process.env.email;
    const CODE = process.env.CODE;

    const loginPage = new LoginPage(page);
    await page.goto(BASE_URL);
    await loginPage.login(email, CODE);

    // Use the authenticated page
    await use(page);

    // Optional: Logout after test
    // await loginPage.logout();
  },
});

export { expect };
