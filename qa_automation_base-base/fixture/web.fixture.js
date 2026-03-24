import { test as base } from '@playwright/test';
import { loadEnv } from '../utils/env.util.js';
import { LoginPage } from '../pageobjects/pages/LoginPage';
import fs from 'fs';

// Load environment variables
loadEnv();

// Load test data
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));

export const webTest = base.extend({
  page: async ({ browser }, use) => {

    const context = await browser.newContext();
    const email = process.env.EMAIL;
    const CODE = process.env.CODE;

    const page = await context.newPage();
    // if (process.env.HEADLESS === 'true') {
    //   await page.setViewportSize({
    //     width: testData.viewport.width,
    //     height: testData.viewport.height
    //   });
    // }

    // await page.setViewportSize({
    //   width: testData.viewport.width,
    //   height: testData.viewport.height
    // });

    await page.goto(process.env.BASE_URL);

    const loginPage = new LoginPage(page);
    await loginPage.login(email, CODE);

    await use(page);

    await context.close();
  }
});
