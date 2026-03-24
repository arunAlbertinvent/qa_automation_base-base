

import { webTest } from '../../fixture/web.fixture.js';
import { expect } from '@playwright/test';
import { BasePage } from '../../pageobjects/BasePage.js';
import { waitForFormLoad, waitForPageLoad } from '../../utils/wait.util.js';
import fs from 'fs';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';

// Generate project-specific data with faker only for first test
updateSpecificDataType('task', true);

// Load test data
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));

const { name, quantity, advCtfNum } = testData.tasks.task1;

webTest.describe('Task E-Signature Tests', () => {
    webTest('TC-6624 | Verify that a Witnesser must authenticate before witnessing a task', { tag: ['@smoke', '@TC6624'] }, async ({ page }) => {
        const basePage = new BasePage(page);
        const tasksESignaturePage = basePage.TasksESignature;

        // 12: Navigate to Tasks page
        await tasksESignaturePage.navigateToTasksPage();

        // 13: Click on "Create Task" button
        await tasksESignaturePage.clickCreateTask();

        // 14: Create Task popup should be opened, fill in all the details and click on Create button
        await tasksESignaturePage.verifyCreateTaskPopup();

        // Select inventory, Enter quantity, task name, assign to, adv ctf num and click create
        await tasksESignaturePage.enterMandatoryFieldsToCreateTask({ quantity: "12", name, advCtfNum: "10" });

        // 14: wait For Create Btn To Disappear
        await tasksESignaturePage.waitForCreateBtnToDisappear();
        // 15: validate the text as 'has been created and sent to the Task Module'.
        await tasksESignaturePage.waitForTaskCreatedAndSentMessage();

        // 16: Click on "Filter" then select "Created By" then "Current User".
        await waitForPageLoad(page);
        await tasksESignaturePage.filterByCreatedByCurrentUser();

        // 16: Search the created task.
        await tasksESignaturePage.searchTaskByName(name);
        
        // 17: Click on Name which is having "Task name" value.
        await tasksESignaturePage.openTaskByName(name);

        // 18: wait for task page to be loaded by visibility of task name and more icon
        // await tasksESignaturePage.waitForTaskPageLoaded();

        // 19: now click on more icon
        await tasksESignaturePage.openMoreMenu();

        // 20: select Witness Task option
        await tasksESignaturePage.selectWitnessTask();

        // 21: Validate the visibility of Witness Task header and Authenticator Code
        await tasksESignaturePage.verifyWitnessTaskUI();
    });

    webTest('TC-6634 | Verify that entering an expired code displays an invalid code message.', { tag: ['@smoke', '@TC6634'] }, async ({ page }) => {
        const basePage = new BasePage(page);
        const tasksESignaturePage = basePage.TasksESignature;

        await tasksESignaturePage.navigateToTasksPage();
        await waitForPageLoad(page);
        await tasksESignaturePage.filterByCreatedByCurrentUser();
        await tasksESignaturePage.searchTaskByName(name);
        await tasksESignaturePage.openTaskByName(name);
        await tasksESignaturePage.openMoreMenu();
        await tasksESignaturePage.selectWitnessTask();
        await tasksESignaturePage.verifyWitnessTaskUI();

        // Step 22: Enter invalid code as "123456"
        await tasksESignaturePage.enterAuthenticatorCode("123456");
        // Step 23: Click on "I Agree" button
        await tasksESignaturePage.clickIAgreeButton();
        // Step 24: Validate the text as "Invalid code, retry with another code".
        await tasksESignaturePage.verifyInvalidCodeMessage();
    });

    webTest('TC-6635 | Verify that the authenticator code field accepts only six digits.', { tag: ['@smoke', '@TC6635'] }, async ({ page }) => {
        const basePage = new BasePage(page);
        const tasksESignaturePage = basePage.TasksESignature;

        await tasksESignaturePage.navigateToTasksPage();
        await waitForPageLoad(page);
        await tasksESignaturePage.filterByCreatedByCurrentUser();
        await tasksESignaturePage.searchTaskByName(name);
        await tasksESignaturePage.openTaskByName(name);
        await tasksESignaturePage.openMoreMenu();
        await tasksESignaturePage.selectWitnessTask();
        await tasksESignaturePage.verifyWitnessTaskUI();

        // Step 22: Enter the code as "1234567890"
        await tasksESignaturePage.enterAuthenticatorCode("12345678");

        // Step 23: Click on "I Agree" button/tab
        await page.keyboard.press('Tab');

        // Step 24: Validate the text as Maximum 6 characters allowed
        await tasksESignaturePage.verifyMaxSixCharsMessage();
    });

    webTest('TC-6665 | Verify validation when no authenticator code is entered.', { tag: ['@smoke', '@TC6665'] }, async ({ page }) => {
        const basePage = new BasePage(page);
        const tasksESignaturePage = basePage.TasksESignature;

        // Steps 1-21: Same as TC-6635
        await tasksESignaturePage.navigateToTasksPage();
        await waitForPageLoad(page);
        await tasksESignaturePage.filterByCreatedByCurrentUser();
        await tasksESignaturePage.searchTaskByName(name);
        await tasksESignaturePage.openTaskByName(name);
        await tasksESignaturePage.openMoreMenu();
        await tasksESignaturePage.selectWitnessTask();
        await tasksESignaturePage.verifyWitnessTaskUI();

        //verify that the I Agree button is disabled when the code field is empty
        await tasksESignaturePage.verifyIAgreeButtonDisabled();

        // Step 22: Leave code field empty
        await tasksESignaturePage.enterAuthenticatorCode("");
        await page.keyboard.press('Tab');
        // Step 24: Validate the text as "Authenticator Code is required"
        await tasksESignaturePage.verifyCodeRequiredMessage();
    });

    webTest('TC-6636 | Verify that leaving the authenticator code field empty displays a validation message (Login Flow).', { tag: ['@smoke', '@TC6636', '@login'] }, async ({ page }) => {
        const basePage = new BasePage(page);
        const loginPage = basePage.Login;

        // Step 3: Click on right side avatar/profile icon & click on logout button
        await loginPage.logout();

        // Step 4: Enter correct email again
        await loginPage.clickaddNewAccountBtnAlt();
        await loginPage.enterEmail('appstore@albertinvent.com');
        await loginPage.clickContinue();

        // Step 5: Click on Sign in with Authenticator, leave code blank, click Continue
        await loginPage.clickSigninWithAuthenticator();
        await loginPage.enterAuthenticatorCode('');
        await loginPage.clickContinueForAuth();

        // Step 6: Validate the error message
        await waitForFormLoad(page);
        const errorMsg = page.getByText('should NOT be shorter than 6 characters. Try another code or');
        await expect(errorMsg).toBeVisible();
    });
});
