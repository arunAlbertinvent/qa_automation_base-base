// this below test is for login and logout
import { webTest, expect } from '../../fixture/web.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';

// const email = process.env.EMAIL;
// const CODE = process.env.CODE;

webTest('Login and Logout', { tag: ['@smoke', '@TC011'] }, async ({ page }) => {
  const basePage = new BasePage(page);

  // Login using BasePage
  // await basePage.Login.login(email, CODE);
  
  // Logout using BasePage
  await basePage.Login.logout();
  // await basePage.Project.createProject();

  // await expect(page.getByRole('textbox', { name: 'john.doe@company.com' })).toBeVisible();
});