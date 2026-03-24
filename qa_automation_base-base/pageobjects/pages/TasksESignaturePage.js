import { TasksESignaturePageLocators } from '../locators/TasksESignaturePageLocators';
import { expect } from '@playwright/test';
import { waitForTableLoad, waitForFormLoad, waitForPageLoad } from '../../utils/wait.util';

class TasksESignaturePage {
    constructor(page) {
        this.page = page;
        this.locators = new TasksESignaturePageLocators(page);
    }

    isCurrentPage() {
        this.locators.taskPageActive.isVisible();
        this.locators.createTaskBtn.isVisible();
    }

    waitForLoadingToComplete() {
        this.locators.loadingText.waitFor({ state: 'hidden', timeout: 10000 });
    }

    // Action Methods
    async navigateToTasksPage() {
        await waitForTableLoad(this.page);
        await this.locators.taskNavigationButton.click();
        await waitForTableLoad(this.page);
    }

    async clickCreateTask() {
        await this.page.waitForLoadState('domcontentloaded');
        // await this.locators.createTaskBtn.waitFor({ state: 'visible', timeout: 10000 });
        await this.locators.createTaskBtn.click();
    }

    /**
     * Fills all mandatory fields and creates a task.
     * @param {Object} params
     * @param {string} params.quantity
     * @param {string} params.name
     * @param {string} params.advCtfNum
     */
    async enterMandatoryFieldsToCreateTask({ quantity, name, advCtfNum }) {
        await this.selectInventory();
        await this.enterQuantity(quantity);
        await this.enterTaskName(name);
        await this.assignTo();
        await this.enterAdvCtfNum(advCtfNum);
        await this.clickCreateButton();
    }

    async selectInventory(inventoryName = 'MO133510-001') {
        await this.locators.selectInventoryBtn.click();
        await this.locators.createdByMeOption.click();
        await waitForTableLoad(this.page);
        await this.searchInventory(inventoryName);
        await this.locators.firstInventoryOption.click();
        await waitForTableLoad(this.page);
        await this.locators.clearInventoryBtn.waitFor({ state: 'visible', timeout: 3000 });
        await this.locators.selectedInventoryCount.waitFor({ state: 'visible', timeout: 3000 });
        await this.locators.closeBtn.click();
        await waitForTableLoad(this.page);
    }

    async searchInventory(inventoryName) {
        await this.locators.searchInventoryBox.fill(inventoryName);
    }

    async enterQuantity(quantity) {
        await this.locators.gOptionBtn.click();
        await this.locators.quantityInput.fill(quantity);
    }

    async enterTaskName(name) {
        await this.locators.taskNameInput.scrollIntoViewIfNeeded();
        await this.locators.taskNameInput.fill(name);
    }

    async assignTo() {
        await this.locators.assignToLink.scrollIntoViewIfNeeded();
        await this.locators.assignToLink.click();
    }

    async enterAdvCtfNum(value) {
        await this.locators.advCtfNumInput.scrollIntoViewIfNeeded();
        await this.locators.advCtfNumInput.fill(value);
    }

    async clickCreateButton() {
        await this.locators.createBtn.click();
    }

    async filterByCreatedByCurrentUser() {
        await waitForFormLoad(this.page);
        await this.locators.filterBtn.click();
        await this.locators.createdByFilterOption.click();
        await this.locators.currentUserOption.waitFor({ state: 'visible', timeout: 10000 });
        await this.locators.currentUserOption.click();
        // press Escape to close the filter dropdown
        await this.page.keyboard.press('Escape');
    }

    // Wait for "Creating Task..." notification to appear and disappear
    async waitForCreatingTaskVisible() {
        // Debug: log all visible snackbar <p> messages
        const messages = await this.page.$$eval('div#snackbar.show span.snackbar-message p', els => els.map(e => e.textContent));
        console.log('Visible snackbar messages:', messages);
        await this.locators.creatingTaskMsg.waitFor({ state: 'visible', timeout: 10000 });
        await this.locators.creatingTaskMsg.waitFor({ state: 'detached', timeout: 20000 });
    }

    // wait till "this.createBtn" text is visible
    async waitForCreateBtnToDisappear() {
        await expect(this.locators.createBtn).toBeHidden();
    }

    // Wait for "has been created and sent to the Task Module" message
    async waitForTaskCreatedAndSentMessage() {
        await this.locators.snackbarCreatedMsg.waitFor({ state: 'visible', timeout: 10000 });
        await expect(this.locators.snackbarCreatedMsg).toContainText('has been created and sent to the Task Module');
    }

    async openTaskByName(name) {
        await waitForTableLoad(this.page);
        console.log(`Attempting to select task with name: ${name}`);
        await this.locators.taskNameLink(name).click();
        const taskTitleLocator = this.locators.taskTitleLocator(name);
        await taskTitleLocator.waitFor({ state: 'visible', timeout: 5000 });
        console.log('Task title is visible');
    }

    async openMoreMenu() {
        await this.locators.moreIcon.click();
    }

    async selectWitnessTask() {
        await this.locators.witnessTaskOption.click();
    }

    // TC-6634: Enter invalid code, click I Agree, and verify error message
    async enterAuthenticatorCode(code) {
        await this.locators.authenticatorCodeInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.locators.authenticatorCodeInput.fill(code);
    }

    async clickIAgreeButton() {
        await this.locators.iAgreeButton.click();
    }

    async verifyIAgreeButtonDisabled() {
        const classAttr = await this.locators.iAgreeButton.getAttribute('class');
        expect(classAttr).toContain('disabled');
    }

    async verifyInvalidCodeMessage() {
        await expect(this.locators.invalidCodeMsg).toBeVisible();
    }

    async verifyMaxSixCharsMessage() {
        await expect(this.locators.maxSixCharsMsg).toBeVisible();
    }

    async verifyCodeRequiredMessage() {
        await expect(this.locators.codeRequiredMsg).toBeVisible();
    }

    // Verification Methods
    async verifyCreateTaskPopup() {
        await expect(this.locators.createTaskPopup).toBeVisible();
    }

    async verifyTaskCreated() {
        await expect(this.locators.creationMsg).toBeVisible();
        await expect(this.locators.creationMsg).toHaveText(' has been created and sent to the Task Module');
    }

    async verifyTaskPageLoaded() {
        await expect(this.locators.taskPageLoaded).toBeVisible();
        await expect(this.locators.moreIcon).toBeVisible();
    }

    async verifyWitnessTaskUI() {
        await expect(this.locators.witnessTaskHeader).toBeVisible();
        await expect(this.locators.authenticatorCodeText).toBeVisible();
    }

    async searchTaskByName(name) {
        await this.page.getByRole("searchbox", { name: "Search" }).click();
        await this.page.getByRole("searchbox", { name: "Search" }).fill(name);
        await waitForTableLoad(this.page);
    }

    async navigateAndSearchInventory(inventoryPage, name) {
        // Step 10: Navigate to Inventory
        await waitForPageLoad(this.page);
        await inventoryPage.navigateToInventory();

        // Step 11: Click on "Filter" then select "Created By" then "Current User".
        await waitForPageLoad(this.page);
        await this.filterByCreatedByCurrentUser();

        // Step 12: Search the created task.
        await this.searchTaskByName(name);

        // Step 13: Click on Name which is having "inventory name" value.
        await inventoryPage.openInventoryByName(name);
    }
}

module.exports = { TasksESignaturePage };
