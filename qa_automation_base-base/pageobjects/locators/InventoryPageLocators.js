/**
 * Locators for Inventory Page and related dialogs, matching LoginPageLocators style.
 */
class InventoryPageLocators {
  constructor(page) {
    this.inventoryFrame = page.frameLocator('albert-alinventory iframe');

    this.inventoryNavBtn = page.getByText('Inventory', { exact: true });
    this.createTaskBtn = page.getByRole('button', { name: 'Create Task' });
    this.inventoryPageTitle = page.locator('h1, .page-title');
    this.inventoryActiveBar = page.locator('.nav-bar .active');
    this.inventoryList = page.locator("//*[@class='container-item tab-menu selected-text']//..//*[text()='Inventory']");
    this.createInventoryBtn = page.getByRole('button', { name: 'Create Inventory' });

    this.createInventoryDialogTitle = this.inventoryFrame.getByText('Create New Inventory Item')
    this.advLSINV1Dropdown = this.inventoryFrame.locator("//div[text()='Adv LS INV-1 ']/following-sibling::app-list-search//input")
    this.advLSINV1Option1 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[1]");

    this.advMULINV6Dropdown = this.inventoryFrame.locator("//div[text()='Adv MUL INV-6 ']/following-sibling::app-list-search//input")
    this.advMULINV6Option1 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");

    this.nameInput = this.inventoryFrame.locator("//input[@id='name']");

    this.manufacturerDropdown = this.inventoryFrame.locator("//*[@label='Manufacturer']//input");
    this.manufacturerOption2 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");

    this.aliasInput = this.inventoryFrame.locator("//input[@id='alias']");
    this.descriptionInput = this.inventoryFrame.locator('textarea[placeholder="Description"]');

    this.customFieldInvDropdown = this.inventoryFrame.locator("//div[text()='Custom_field _INV ']/following-sibling::app-list-search//input");
    this.customFieldInvOption1 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");
  
    this.colorGroupInput = this.inventoryFrame.locator('input[placeholder="Color Group"]');
    this.advPRO2Dropdown = this.inventoryFrame.getByText('AdvPRO-2').locator('..').locator('[role="button"]');
    this.advPRO2Option1 = this.inventoryFrame.locator('.option-list div[role="option"]:nth-child(1)');
    this.advLSINV7Dropdown = this.inventoryFrame.getByText('Adv LS INV-7').locator('..').locator('[role="button"]');
    this.advLSINV7Option1 = this.inventoryFrame.locator('.option-list div[role="option"]:nth-child(1)');

    this.advLSINV8Dropdown = this.inventoryFrame.locator("//div[text()='Adv LS INV-8 ']/following-sibling::app-list-search//input");
    this.advLSINV8Option1 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");

    this.advINV3Dropdown = this.inventoryFrame.getByText('ADVINV-3').locator('..').locator('[role="button"]');
    this.advINV3Option1 = this.inventoryFrame.locator('.option-list div[role="option"]:nth-child(1)');

    this.invStringType1Input = this.inventoryFrame.locator("//textarea[@id='invStringType1']");
    // this.invStringType4Input = this.inventoryFrame.locator("//textarea[@id='invStringType4']");
    
    this.rawinvStringType7Input = this.inventoryFrame.locator("//textarea[@id='rawinvStringType7']");
    this.string1Input = this.inventoryFrame.locator("//textarea[@id='string1']");
    this.string2Input = this.inventoryFrame.locator("//textarea[@id='string2']");

    this.listruleDropdown = this.inventoryFrame.locator("//div[text()='listrule ']/following-sibling::app-list-search//input");
    this.listruleOption1 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");
    this.numruleInput = this.inventoryFrame.locator('//input[@id="number1"]');

    this.options_multiDropdown = this.inventoryFrame.locator("//div[text()='options_multi ']/following-sibling::app-list-search//input");
    this.optionsMultiInput = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");

    this.mulSelectDropdown = this.inventoryFrame.locator("//div[text()='mul-select']");
    this.mulSelectOption1 = this.inventoryFrame.locator('.option-list div[role="option"]:nth-child(1)');

    this.mulSelectMinMaxDropdown = this.inventoryFrame.locator("//div[text()='mul-select-minmax ']/following-sibling::app-list-search//input");
    this.mulSelectMinMaxOption1 = this.inventoryFrame.locator("(//ul[@role='listbox']/li)[2]");
    
    this.gsloGroupDropdown = this.inventoryFrame.locator("//div[text()='GSLO Group']");
    this.gsloGroupOption1 = this.inventoryFrame.locator('.option-list div[role="option"]:nth-child(1)');

    this.createBtn = this.inventoryFrame.getByRole('button', { name: 'Create' });
    this.successToast = this.inventoryFrame.locator("//*[text()='Raw Material Created Successfully']");
    // this.inventoryCreatedMsg = page.locator("div#snackbar.show span.snackbar-message p", { hasText: 'Raw Material Created Successfully' });
    this.inventoryCreatedMsg = page.locator('maya-alheader').locator(':shadow(div#snackbar.show)').locator(':shadow(span.snackbar-message)');

    this.inventoryNameLink = (name) => page.getByRole('row', { name: new RegExp(name) }).first();
    this.inventoryTitle = this.inventoryFrame.locator("//textarea[@id='inventoryName']");

    // Lot Creation Locators
    this.addLotBtn = this.inventoryFrame.getByRole('button', { name: 'Add Lot', exact: true });
    this.addNewLotHeader = this.inventoryFrame.getByText('Add New Lot', { exact: true });
    this.quantityDropdown = this.inventoryFrame.getByRole('button', { name: 'kg', exact: true });
    this.quantityInput = this.inventoryFrame.locator('#initialQuantity');

    this.manufacturerLotInput = this.inventoryFrame.getByRole('textbox', { name: 'Manufacturer Lot # *' });
    this.locationDropdown = this.inventoryFrame.locator("//input[contains(@id,'autocompletes_Location')]");
    this.storageLocationDropdown = this.inventoryFrame.locator("//input[contains(@id,'Storage Location')]");
    this.locationOption = this.inventoryFrame.locator("(//ul[@role='listbox']//li)[1]");

    this.costDropdown = this.inventoryFrame.getByRole('button', { name: '$/kg' });
    this.costInput = this.inventoryFrame.locator('#cost');

    this.createLotBtn = this.inventoryFrame.getByRole('button', { name: 'Create' });
    this.createdSuccessfullyMsg = page.getByText('Created Successfully', { exact: true });
    this.userManufacturerText = page.getByText('User Manufacturer', { exact: false });

    // Transfer Locators
    this.lotNumberSpan = this.inventoryFrame.locator("(//div[@class='initial-content'])[1]//span");
    this.transferRow = this.inventoryFrame.locator("//div[contains(@class,'p-grid ng-star-inserted')]//tbody//tr");
    this.moreButton = this.inventoryFrame.locator("//span[@mattooltip='More']");
    this.transferOption = this.inventoryFrame.locator("//a[contains(@class,'mat-menu-item link-hover')]/..//*[text()='Transfer']");
    this.transferPopupHeader = this.inventoryFrame.locator("//div[contains(@class,'pn-heading')]/..//*[text()='Inventory Transfer / Adjustment']");
    this.transferGrid = this.inventoryFrame.locator("//div[text()=' Transfer ']");
    this.transferLotInput = this.inventoryFrame.locator("//input[contains(@id,'autocompletes_Lots')]");

    this.kgButton = this.inventoryFrame.locator("//button[@id='kgs']");
    this.lbButton = this.inventoryFrame.locator("//button[@id='lbs']");
    this.gButton = this.inventoryFrame.locator("//button[@id='grams']");
    this.quantityInputTransferAdjustment = this.inventoryFrame.locator("//input[@id='quantity']");
    this.saveButton = this.inventoryFrame.locator("button:has-text('Save')");
    this.transferValidationText = (expectedQuantity) => this.inventoryFrame.locator(`//div[contains(@class,'sop-parameter parameter-height')]/div[text()=' ${expectedQuantity} ']`);
    this.lotDetailsText = this.inventoryFrame.locator("(//div[text()='100.0000'])[1]");

    // Owner Transfer Locators
    this.ownerDropdown = this.inventoryFrame.locator("//input[contains(@id,'autocompletes_Owner')]");
    
    // Pack Size and Description Transfer Locators (TC-9972)
    this.packSizeInput = this.inventoryFrame.locator("//input[@id='packSize']");
    this.descriptionInputTransfer = this.inventoryFrame.locator("//form[@id='ngForm']//textarea[@formcontrolname='description']");
    this.transferSuccessMessage = page.getByText('Inventory transferred successfully', { exact: true });
    
    // History Validation Locators (TC-9973)
    this.expandHistoryButton = (lotNumber) => this.inventoryFrame.locator(`//div[@class='initial-content']//*[text()='${lotNumber}']//parent::div//parent::div//parent::td/following-sibling::td/..//button`);
    this.transferHistoryText = this.inventoryFrame.locator("//*[text()=' -50 ']");
  }
}

module.exports = { InventoryPageLocators };
