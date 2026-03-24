// @ts-check
import { defineConfig } from '@playwright/test';

const config = defineConfig({
  testDir: './tests',
  timeout: 130 * 1000,
  expect: {
    timeout: 30 * 1000,
  },
  retries: 1, // Retry failed tests up to 2 times

  reporter: [
    ['html'],
    ['allure-playwright', {
      detail: true,
      outputFolder: 'allure-results',
      suiteTitle: false
    }]
  ],

  use: {
    trace: 'retain-on-failure',
    screenshot: 'on',

    // Allow real browser window to be fully maximized
    viewport: null,

    // Sets the web browser resolution
    // launchOptions: {
    //   args: [
    //     '--start-maximized',
    //     '--force-device-scale-factor=0.85'       // Prevent shared memory issues
    //   ]
    // }
  },

  projects: [
    {
      name: 'chromium',
      use: { 
        ...require('@playwright/test').devices['Desktop Chrome'],
        headless: process.env.CI ? true : false,
      },
    },
  ],
});

export default config;