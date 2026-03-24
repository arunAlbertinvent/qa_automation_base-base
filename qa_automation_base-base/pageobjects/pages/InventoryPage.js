import { expect } from '@playwright/test';
import { waitForTableLoad, waitForPageLoad, waitForMediumDelay } from '../../utils/wait.util.js';
const { InventoryPageLocators } = require('../locators/InventoryPageLocators.js');

class InventoryPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.locators = new InventoryPageLocators(page);

    // Assign locator properties for easy access
    Object.keys(this.locators).forEach(key => {
      this[key] = this.locators[key];
    });
  }

  async navigateToInventory() {
    await this.locators.inventoryNavBtn.click();
  }

  async clickCreateTask() {
    await this.locators.createTaskBtn.click();
  }

  async expectInventoryPageActive() {
    await this.locators.inventoryPageTitle.waitFor({ state: 'visible' });
    await this.locators.inventoryActiveBar.waitFor({ state: 'visible' });
  }

  async clickCreateInventory() {
    await this.locators.createInventoryBtn.click();
  }

  async expectCreateInventoryDialog() {
    const dialogTitle = this.locators.createInventoryDialogTitle;
    await expect(dialogTitle).toBeVisible();
    console.log('Create Inventory Dialog is visible');
  }

  async fillInventoryForm(data) {
    await this.locators.advLSINV1Dropdown.click({ timeout: 20000 });
    await this.locators.advLSINV1Option1.click({ timeout: 20000 });

    await this.locators.advMULINV6Dropdown.click({ timeout: 20000 });
    await this.locators.advMULINV6Option1.click({ timeout: 20000 });

    await this.locators.nameInput.fill(data.name);

    await this.locators.manufacturerDropdown.click({ timeout: 20000 });
    await this.locators.manufacturerOption2.click({ timeout: 20000 });

    // await this.locators.aliasInput.scrollIntoViewIfNeeded();
    // await this.locators.aliasInput.fill(data.alias);
    // await this.locators.descriptionInput.fill(data.description);

    await this.locators.customFieldInvDropdown.click({ timeout: 20000 });
    await this.locators.customFieldInvOption1.click({ timeout: 10000 });

    // await this.locators.colorGroupInput.fill(data.colorGroup);

    // await this.locators.advPRO2Dropdown.click({ timeout: 10000 });
    // await this.locators.advPRO2Option1.click();

    // await this.locators.advLSINV7Dropdown.click();
    // await this.locators.advLSINV7Option1.click();

    // await this.locators.advPRO2Dropdown.click();
    // await this.locators.advPRO2Option1.click();

    await this.locators.advLSINV8Dropdown.click();
    await this.locators.advLSINV8Option1.click();

    // await this.locators.advINV3Dropdown.click();
    // await this.locators.advINV3Option1.click();

    await this.locators.invStringType1Input.scrollIntoViewIfNeeded();
    await this.locators.invStringType1Input.fill(data.invStringType1);
    // await this.locators.invStringType4Input.fill(data.invStringType4);
    
    await this.locators.rawinvStringType7Input.fill(data.invStringType7);
    // await this.locators.string1Input.fill(data.string1);
    // await this.locators.string2Input.fill(data.string2);

    await this.locators.listruleDropdown.click();
    await this.locators.listruleOption1.click();

    await this.locators.numruleInput.fill(data.numrule);

    // await this.locators.advCtfStrLot1Input.fill(data.advCtfStrLot1);

    await this.locators.options_multiDropdown.click();
    await this.locators.optionsMultiInput.click();
    // await this.locators.mulSelectDropdown.click();
    // await this.locators.mulSelectOption1.click();

    await this.locators.mulSelectMinMaxDropdown.click();
    await this.locators.mulSelectMinMaxOption1.click();
    await this.locators.mulSelectMinMaxDropdown.click();
    await this.locators.mulSelectMinMaxOption1.click();

    // await this.locators.gsloGroupDropdown.click();
    // await this.locators.gsloGroupOption1.click();
  }

  async clickCreateButton() {
    await this.locators.createBtn.click();
  }

  async expectSuccessToast() {
    await this.locators.successToast.waitFor({ state: 'visible' });
  }

  async expectInventoryCreated(name) {
    await this.locators.inventoryList.waitFor({ state: 'visible' });
    // Optionally, add assertion for the name if needed
  }

  async waitForInventoryCreatedMessage() {
    // await this.locators.inventoryCreatedMsg.waitFor({ state: 'visible', timeout: 10000 });
    await expect(this.locators.inventoryCreatedMsg).toContainText('Raw Material Created Successfully');
  }

  async openInventoryByName(name) {
    await waitForTableLoad(this.page);
    console.log(`Attempting to select inventory with name: ${name}`);
    await this.locators.inventoryNameLink(name).click();

    // get inventoryNametext
    const inventoryNametext = await this.locators.inventoryTitle.textContent();
    console.log(`Inventory name: ${inventoryNametext}`);
    // await this.locators.inventoryTitleLocator(name).waitFor({ state: 'visible', timeout: 5000 });
    // console.log('Inventory title is visible');
  }

  async createInventoryAndValidate(data) {
    // Step 4: Navigate to Inventory
    await this.navigateToInventory();

    // Step 5: Click on "Create Inventory"
    await this.clickCreateInventory();

    // Step 6: Validate "Create New Inventory Item" title in popup
    await this.expectCreateInventoryDialog();

    // Step 7: Fill in inventory details
    await this.fillInventoryForm(data);

    // Step 8: Click on Create button
    await this.clickCreateButton();

    // Step 9: Validate popup message
    // await this.waitForInventoryCreatedMessage();
  }

  // Lot Creation Methods
  async clickAddLot() {
    await this.locators.addLotBtn.click();
  }

  async expectAddNewLotDialog() {
    await this.locators.addNewLotHeader.waitFor({ state: 'visible' });
  }

  async selectQuantityAndEnterValue(unit, value) {
    const locator = this.inventoryFrame.getByRole('button', { name: unit, exact: true });
    console.log('Locator:', locator);
    console.log('Locator visible:', await expect(locator).toBeVisible());
    await locator.click();
    await this.locators.quantityInput.click();
    await this.locators.quantityInput.fill(value);
  }

  async enterManufacturerLot(lotName) {
    await this.locators.manufacturerLotInput.click();
    await this.locators.manufacturerLotInput.fill(lotName);
  }

  async selectTransferLocation(index = 0) {
    await this.locators.locationDropdown.click();
    
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const locationOption = inventoryFrame.locator(`(//ul[@role='listbox']//li)[${index + 1}]`);
    await locationOption.click();
  }

  async selectTransferStorageLocation(index = 0) {
    await this.locators.storageLocationDropdown.click();

    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const storageLocationOption = inventoryFrame.locator(`(//ul[@role='listbox']//li)[${index + 1}]`);
    await storageLocationOption.click();
  }

  async selectOwner(index = 0) {
    await this.locators.ownerDropdown.click();
    
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const ownerOption = inventoryFrame.locator(`(//ul[@role='listbox']//li)[${index + 1}]`);
    await ownerOption.click();
  }


  async selectCostAndEnterValue(costUnit, value) {
    await this.locators.costDropdown.click();
    await this.locators.costInput.click();
    await this.locators.costInput.fill(value);
  }

  async clickCreateLotButton() {
    await this.locators.createLotBtn.click();
  }

  async expectLotCreatedSuccessfully() {
    await this.locators.createdSuccessfullyMsg.waitFor({ state: 'visible' });
  }

  async verifyManufacturerLotVisible(lotName) {
    await waitForTableLoad(this.page);
    await expect(this.locators.lotDetailsText).toBeVisible({timeout: 15000});

  }

  async handlePrintDialog() {
   await this.page.addInitScript(() => {
    window.print = () => {
      console.log("Print prevented in automation");
    };
  });
  }

  async createLotAndValidate(lotData) {
    // Step 9: Click on "Add Lot" button
    await this.clickAddLot();

    // Step 10: Validate the "Add New Lot" header in popup
    await this.expectAddNewLotDialog();

    // Step 11: Select "kg" from Quantity option and enter value
    await this.selectQuantityAndEnterValue(lotData.quantityUnit, lotData.quantityValue);

    // Step 12: Enter the Manufacturer Lot
    await this.enterManufacturerLot(lotData.manufacturerLot);

    // Step 13: Click on location dropdown and select option
    await this.selectTransferLocation(lotData.locationIndex);

    // Step 14: Click on Storage location dropdown and select option
    await this.selectTransferStorageLocation(lotData.storageLocationIndex);

    // Step 15: Select "$/kg" from Cost option and enter Cost value
    await this.selectCostAndEnterValue(lotData.costUnit, lotData.costValue);

    // Step 16: Click on Create button & validate the Created Successfully
    await this.clickCreateLotButton();
    await this.expectLotCreatedSuccessfully();

    // Step 17: Validate the "User Manufacturer" text should be visible on the page
    await this.verifyManufacturerLotVisible(lotData.manufacturerLot);

    // Step 18: Handle print dialog
    await this.handlePrintDialog();
  }



  // Transfer Methods
  async getLotNumber() {
    const lotNumber = await this.locators.lotNumberSpan.textContent();
    console.log(`Lot number retrieved: ${lotNumber}`);
    return lotNumber;
  }

  async getLocation() {
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const locationElement = inventoryFrame.locator("(//div[contains(@class,'mat-tooltip-trigger text-truncate')]//../div)[1]");
    const location = await locationElement.textContent();
    console.log(`Location retrieved: ${location}`);
    return location;
  }

  async hoverOverTransferRow(lotNumber) {
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const dynamicRow = inventoryFrame.locator(`//div[contains(@class,"p-grid ng-star-inserted")]//span[text()='${lotNumber}']//ancestor::tr`);
    console.log("Dynamic row locator:", dynamicRow);
    await dynamicRow.hover();
  }

  async clickMoreButton(lotNumber) {
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const moreButton = inventoryFrame.locator(`//span[text()='${lotNumber}']//parent::div//parent::div//parent::td//..//span[@mattooltip='More']`);
    await moreButton.click();
  }

  async selectTransferOption() {
    await this.locators.transferOption.click();
  }

  async validateTransferPopupHeader() {
    await this.locators.transferPopupHeader.waitFor({ state: 'visible' });
  }

  async validateTransferGrid(lotNumber) {
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');

    // Scope to Transfer dialog first
    const transferDialog = inventoryFrame.getByRole('dialog', {
      name: /Inventory Transfer/i
    });

    const transferInput = transferDialog.getByRole('searchbox', {
      name: /Lots/i
    });

    await expect(transferInput).toBeVisible();
    await expect(transferInput).toHaveValue(
      expect.stringContaining(lotNumber)
    );
  }

  async selectUnit(unit) {
    switch (unit.toLowerCase()) {
      case 'kg':
        await this.locators.kgButton.click();
        break;
      case 'lb':
        await this.locators.lbButton.click();
        break;
      case 'g':
        await this.locators.gButton.click();
        break;
      default:
        throw new Error(`Unsupported unit: ${unit}`);
    }
  }

  async enterTransferAdjustmentQuantity(quantity) {
    await this.locators.quantityInputTransferAdjustment.fill(quantity);
  }

  async clickSaveButton() {
    await this.locators.saveButton.click();
  }

  async validateTransferLocation(location) {
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const locationValidationText = inventoryFrame.locator(`//div[contains(@class,'mat-tooltip-trigger text-truncate')]//../div[text()='${location}']`);
    await locationValidationText.waitFor({ state: 'detached' });
    // const actualLocation = await locationValidationText.textContent();
    // console.log(`Expected location: ${location}, Actual: ${actualLocation}`);
    // Validate that expected location is present after transfer
    // await expect(locationValidationText).toContainText(location);
  }

  async validateTransferError(expectedError) {
    const inventoryFrame = this.page.frameLocator('albert-alinventory iframe');
    const errorValidationText = inventoryFrame.locator(`//small[text()='${expectedError}']`);
    await errorValidationText.waitFor({ state: 'attached' });
  }
  
  async clickTransferGrid() {
    await this.locators.transferGrid.click();
  }

  async enterPackSize(packSize) {
    await this.locators.packSizeInput.fill(packSize);
  }

  async enterTransferDescription(description) {
    await this.locators.descriptionInputTransfer.fill(description);
  }

  // Individual action methods for history validation (TC-9973)
  async clickExpandHistoryButton(lotNumber) {
    const expandButton = this.locators.expandHistoryButton(lotNumber);
    await expandButton.click();
  }

  async validateTransferHistory() {
    await this.locators.transferHistoryText.waitFor({ state: 'visible', timeout: 10000 });
  }

  async validateTransferSuccessMessage() {
    await this.locators.transferSuccessMessage.waitFor({ state: 'visible', timeout: 10000 });
  }

  async performTransfer(lotNumber, unit, quantity, expectedQuantity) {
    // Steps for transfer operation (reusable for kg, lb, g)
    await waitForPageLoad(this.page);
    await this.hoverOverTransferRow(lotNumber);
    await waitForTableLoad(this.page);
    await this.clickMoreButton(lotNumber);
    await this.selectTransferOption();
    await this.validateTransferPopupHeader();
    // await this.validateTransferGrid(lotNumber);
    await this.selectTransferLocation();
    await this.selectTransferStorageLocation();

    await this.selectUnit(unit);
    await this.enterTransferAdjustmentQuantity(quantity);
    await this.clickSaveButton();
    // await this.validateTransferQuantity(expectedQuantity);
  }

  async performAllTransfers(lotNumber) {
    // Transfer 1: kg - 50 (validate 50)
    await this.performTransfer(lotNumber, 'kg', '50', '50');

    // Transfer 2: lb - 25 (validate 50 - note: validation shows remaining quantity)
    await this.performTransfer(lotNumber, 'lb', '25', '50');

    // Transfer 3: g - 15 (validate 15)
    await this.performTransfer(lotNumber, 'g', '15', '15');
  }

  async performFullTransfer(lotNumber, unit, quantity, expectedQuantity, location) {
    // Steps for full transfer operation
    await waitForPageLoad(this.page);
    await this.hoverOverTransferRow(lotNumber);
    await waitForTableLoad(this.page);
    await this.clickMoreButton(lotNumber);
    await this.selectTransferOption();
    await this.validateTransferPopupHeader();
    // await this.validateTransferGrid(lotNumber);
    await this.selectTransferLocation(1);
    await this.selectTransferStorageLocation(2);
    
    await this.selectUnit(unit);
    await this.enterTransferAdjustmentQuantity(quantity);
    await this.clickSaveButton();
    await waitForPageLoad(this.page);
    await this.validateTransferLocation(location);
  }

  async performTransferWithOwner(lotNumber, unit, quantity, expectedQuantity, location, ownerIndex = 1) {
    // Steps for transfer operation with owner selection (TC-9969)
    await waitForPageLoad(this.page);
    await this.hoverOverTransferRow(lotNumber);
    await waitForMediumDelay(this.page);
    await this.clickMoreButton(lotNumber);
    await this.selectTransferOption();
    await this.validateTransferPopupHeader();
    // await this.validateTransferGrid(lotNumber);
    await this.selectTransferLocation(2);
    await this.selectTransferStorageLocation(2);
    
    await this.selectUnit(unit);
    await this.enterTransferAdjustmentQuantity(quantity);
    
    // Step 29: Select owner from dropdown
    await this.selectOwner(ownerIndex);
    
    await this.clickSaveButton();
    await this.validateTransferLocation(location);
  }

  async performExcessTransfer(lotNumber, unit, quantity, expectedError) {
    // Steps for transfer operation with excess quantity (TC-9971)
    await waitForPageLoad(this.page);
    await this.hoverOverTransferRow(lotNumber);
    await waitForTableLoad(this.page);
    await this.clickMoreButton(lotNumber);
    await this.selectTransferOption();
    await this.validateTransferPopupHeader();
    // await this.validateTransferGrid(lotNumber);
    await this.selectTransferLocation();
    await this.selectTransferStorageLocation();
    
    await this.selectUnit(unit);
    await this.enterTransferAdjustmentQuantity(quantity);
    
    await this.clickSaveButton();
    await this.validateTransferError(expectedError);
  }

  async performTransferWithPackSizeAndDescription(lotNumber, location, packSize, unit, quantity, description) {
    // Steps for transfer operation with pack size and description (TC-9972)
    await waitForPageLoad(this.page);
    await this.hoverOverTransferRow(lotNumber);
    await waitForTableLoad(this.page);
    await this.clickMoreButton(lotNumber);
    await this.selectTransferOption();
    await this.validateTransferPopupHeader();
    
    // Click on Transfer grid
    await this.clickTransferGrid();
    
    // Select location and storage location
    await this.selectTransferLocation(2);
    await this.selectTransferStorageLocation(2);
    
    // Enter pack size
    await this.enterPackSize(packSize);
    
    // Enter quantity with unit
    await this.selectUnit(unit);
    await this.enterTransferAdjustmentQuantity(quantity);
    
    // Enter description
    await this.enterTransferDescription(description);
    
    // Click save button
    await this.clickSaveButton();

    // Validate success message
    await this.validateTransferSuccessMessage();
  }

  async performTransferAndValidateHistory(lotNumber, unit, quantity) {
    // Steps for transfer operation with history validation (TC-9973)
    await waitForPageLoad(this.page);
    await this.hoverOverTransferRow(lotNumber);
    await waitForTableLoad(this.page);
    await this.clickMoreButton(lotNumber);
    await this.selectTransferOption();
    await this.validateTransferPopupHeader();
    
    // Click on Transfer grid
    await this.clickTransferGrid();
    
    // Select storage location only (no location selection as per steps)
    await this.selectTransferStorageLocation();
    
    // Select unit and enter quantity
    await this.selectUnit(unit);
    await this.enterTransferAdjustmentQuantity(quantity);
    
    // Click save button
    await this.clickSaveButton();
    
    // Step 29: Click on expand history button near lot number
    await this.clickExpandHistoryButton(lotNumber);
    
    // Step 31: Validate the page should have '-50' in text
    await this.validateTransferHistory();
  }

}

module.exports = { InventoryPage };
