import { test, expect } from '@playwright/test';
import { LoginPage } from '../pageobjects/pages/LoginPage';
import fs from 'fs';
import path from 'path';

// Load configuration data
const config = fs.readFileSync(path.resolve('config/stage_config.env'), 'utf8');
const lines = config.split('\n');
const BASE_URL = lines.find(line => line.startsWith('BASE_URL='))?.split('=')[1]?.trim();
const EMAIL = lines.find(line => line.startsWith('email='))?.split('=')[1]?.trim();
const CODE = lines.find(line => line.startsWith('CODE='))?.split('=')[1]?.trim();

export class AuthHelper {
  constructor(page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
  }

  async performLogin() {
    await this.page.goto(BASE_URL);
    await this.loginPage.login(EMAIL, CODE);
  }

  async performLogout() {
    await this.loginPage.logout();
  }

  async setupAuthenticatedPage() {
    await this.performLogin();
    return this.page;
  }
}

// Export a function that can be used in tests
export async function createAuthenticatedPage(page) {
  const authHelper = new AuthHelper(page);
  await authHelper.performLogin();
  return page;
}
