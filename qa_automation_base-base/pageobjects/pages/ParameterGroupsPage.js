//const { UIHelper } = require('../../utils/uiHelper');
import { ParameterGroupsPageLocators } from '../locators/ParameterGroupsPageLocators';
import { DashboardPageLocators } from '../locators/DashboardPageLocators';
import { MDMPageLocators } from '../locators/MDMPage';
import { waitForSmallDelay, waitForTableLoad, waitForMediumDelay } from '../../utils/wait.util';

class ParameterGroupsPage {
  constructor(page) {
    this.page = page;
    //this.ui = new UIHelper(page);
    this.locators = new ParameterGroupsPageLocators(page);
    this.dashboardLocator = new DashboardPageLocators(page);
    this.mdmLocator = new MDMPageLocators(page);
  }

  async navigateToParameterGroups() {
    // Click MDM button first
    await this.dashboardLocator.mdmButton.click();

    const maxRetries = 5;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Wait for Parameter Groups button to become visible
        await this.mdmLocator.parameterGroupsButton.waitFor({
          state: 'visible',
          timeout: 3000,
        });

        // If visible, click and exit loop
        await this.mdmLocator.parameterGroupsButton.click();
        return;

      } catch (error) {
        console.warn(`Parameter Groups not visible. Refresh attempt ${attempt}/${maxRetries}`);

        if (attempt === maxRetries) {
          throw new Error(
            'Parameter Groups button did not become visible after 5 refresh attempts'
          );
        }

        // Refresh and retry
        await this.page.reload({ waitUntil: 'domcontentloaded' });

        // Optional small stabilization wait after reload
        await waitForSmallDelay(this.page);
      }
    }
  }

  async clickDoneButton() {
    await this.locators.doneBtn.click();
  }

  async clickManageParameterButton() {
    await this.locators.manageParameterBtn.click();
  }

  async clickDeleteParameterButton(paramName) {
    await this.page.locator(
      `//div[contains(text(),'${paramName}')]/../following-sibling::div[@class='mat-tooltip-trigger manage-flex deleteicon cursor']`
    ).click();
  }

  async clickConfirmDeleteInPopUp() {
    await this.locators.deleteBtn.click();
  }

  async clickDoneButtonInManageParameter() {
    await this.locators.manageParamDoneBtn.click();
  }

  async searchAndSelectPG1() {
    await waitForMediumDelay(this.page);
    await this.locators.searchInput.waitFor({ state: 'visible' });
    await this.locators.searchInput.fill('PG1');

    await this.locators.searchInput.press('Enter');

    // Wait for the exact result to appear after grid refresh
    await this.locators.pg1Option.click();
  }

  async addTemplateParameter() {
    // Wait for dialog to appear
    await this.page.waitForSelector('div[ref="f18e112"]');
    await this.locators.addParameterBtn.click();
    await this.locators.templateOption.click();
    await this.locators.doneBtn.click();
  }

  async deleteTemplateParameter() {
    await this.locators.templateHover.hover();
    await this.locators.pencilIcon.click();
    await this.locators.deleteParameterBtn.click();
    await this.locators.deleteBtn.click();
  }

  // Helper functions for parameter management
  async ensureParameterPresent(paramName) {
    // Locate the parent drop-list
    const parentLocator = this.locators.pgFrame.locator("//*[contains(@id, 'cdk-drop-list')]");
    // Look for the parameter span inside the parent
    const paramSpan = parentLocator.locator(`//*[contains(text(),"${paramName}")]`);
    const isPresent = await paramSpan.count() > 0;
    if (!isPresent) {
      await this.clickAddParameterButton();
      await this.enterParameterName(paramName);
      await this.selectParameterFromSearchResults(paramName);
      await this.clickDoneButton();
    }
    return isPresent;
  }

  async isParameterPresent(paramName) {
    await waitForTableLoad(this.page);
    const parentLocator = this.locators.pgFrame.locator("//*[contains(@id, 'cdk-drop-list')]");
    // Look for the parameter span inside the parent
    const paramSpan = parentLocator.locator(`//*[contains(text(),"${paramName}")]`);
    const isPresent = await paramSpan.count() > 0;
    return isPresent;
  }

  async deleteParameterIfPresent(paramName) {
    await waitForTableLoad(this.page);
    const isPresent = await this.isParameterPresent(paramName);
    if (isPresent) {
      await this.clickManageParameterButton();
      await this.clickDeleteParameterButton(paramName);
      await this.clickConfirmDeleteInPopUp();
      await this.clickDoneButtonInManageParameter();
    }
    return isPresent;
  }

  async addParameterIfNotPresent(paramName) {
    await waitForTableLoad(this.page);
    const isPresent = await this.isParameterPresent(paramName);
    if (!isPresent) {
      await this.clickAddParameterButton();
      await this.enterParameterName(paramName);
      await this.selectParameterFromSearchResults(paramName);
      await this.clickDoneButton();
    }
    return !isPresent;
  }

  async clickAddParameterButton() {
    await this.locators.addParameterButton.click();
  }

  async enterParameterName(parameterName) {
    await this.locators.searchParameterTextBox.fill(parameterName);
  }

  async selectParameterFromSearchResults(parameterName) {
    const parameterOption = this.locators.pgFrame.locator(`//*[contains(text(),"${parameterName}")]`).first();
    await parameterOption.click();
  }

  async clickDoneButton() {
    await this.locators.donebutton.click();
  }

  async clickManageParameterButton() {
    await this.locators.manageparameterButton.click();
  }

  async clickDeleteParameterButton(paramName) {
    await this.locators.pgFrame.locator(
      `//div[contains(text(),'${paramName}')]/../following-sibling::div[@class='mat-tooltip-trigger manage-flex deleteicon cursor']`
    ).click();
  }

  async clickConfirmDeleteInPopUp() {
    await this.locators.deleteparameterButton.click();
  }

  async clickDoneButtonInManageParameter() {
    await this.locators.ManageParamdonebutton.click();
  }

  async enterParameterInSearchBox(parameterName) {
    await this.locators.searchParamBox.fill(parameterName);
    await this.page.keyboard.press('Enter');
  }

  async getSuccessMessage() {
    return this.locators.successMessage;
  }
}

module.exports = { ParameterGroupsPage };
