
class TasksESignaturePageLocators {
    constructor(page) {
        this.page = page;
        // Use iframe context for all locators
        this.taskFrame = page.frameLocator('albert-altask iframe');

        this.taskNavigationButton = this.page.getByRole('link', { name: 'Tasks' });
        // this.createTaskBtn = this.taskFrame.getByRole('button', { name: 'Add Task' });
        this.taskPageActive = this.taskFrame.locator("//*[@class='container-item tab-menu selected-text']//..//*[text()='Tasks']");
        this.loadingText = this.taskFrame.locator("//span[@data-ref='eLoadingText']")

        this.createTaskBtn = page.getByRole('button', { name: 'Create Task' });
        this.createTaskPopup = this.taskFrame.locator('text=Create a Task');
        this.selectInventoryBtn = this.taskFrame.locator("(//div[contains(@id,'inventorylist')])[1]");
        this.createdByMeOption = this.taskFrame.locator("//div[text()='Created by me']");
        this.selectedInventoryCount = this.taskFrame.locator("//button[contains(text(),'Selected')]");
        // this.firstInventoryOption = this.taskFrame.locator("(//div[@class='tippy-content']//div[contains(@class,'link-list')])[1]");
        this.firstInventoryOption = this.taskFrame.locator("//div[contains(@class,'link-list')]//span[text()='MO133510-001'][1]");
        this.clearInventoryBtn = this.taskFrame.locator("//*[@data-pc-section='clearicon']");
        this.searchInventoryBox = this.taskFrame.getByRole("textbox", { name: "Search Inventory" });

        // this.insertedInventory = this.taskFrame.locator("//div[contains(@class,'mat-tooltip-trigger list ng-star-inserted')]");
        this.closeBtn = this.taskFrame.locator('button:has-text("close")');
        this.gOptionBtn = this.taskFrame.locator("//button[@id='grams']");
        this.quantityInput = this.taskFrame.locator("input[placeholder*='Quantity']");
        this.taskNameInput = this.taskFrame.locator("//textarea[@inputid='taskname']");
        this.assignToInput = this.taskFrame.locator("//input[@id='assignedToInput']");
        this.assignToLink = this.taskFrame.locator("//div[@class='direct-link']");
        this.advCtfNumInput = this.taskFrame.locator("//input[@id='ADVCTFNUMINV_4']");
        this.createBtn = this.taskFrame.locator("//button[text()='Create']");
        this.creationMsg = page.locator("//div[contains(@class,'ant-notification') or contains(@class,'ant-message') or contains(@class,'snackbar') or contains(@class,'toast')][contains(.,'been created and sent to the Task Module')]");
        this.creatingTaskMsg = page.locator("div#snackbar.show span.snackbar-message p", { hasText: 'Creating Task...' });
        this.snackbarCreatedMsg = page.locator("div#snackbar.show span.snackbar-message p", { hasText: 'has been created and sent to the Task Module' });

        this.filterBtn = page.getByRole('button', { name: 'Filter' });
        this.createdByFilter = page.getByText('Created By');
        // this.createdByFilterOption = page.getByRole('option', { name: 'Created By' }).getByRole('paragraph');
        this.createdByFilterOption = page.getByRole('option', { name: 'Created By', exact: true });
        this.currentUserOption = page.getByText('Current User');

        // this.taskNameLink = name => page.getByText(name);
        this.taskNameLink = (name) => this.page.getByRole('row', { name: new RegExp(name) }).first();

        this.taskTitleLocator = (taskName) => this.taskFrame.locator(`//div[contains(text(),'${taskName}')]`);

        this.taskPageLoaded = this.taskFrame.locator("//div[@class='taskheadName']//../div[contains(text(),'Task Name')]");
        this.moreIcon = this.taskFrame.locator("//a[@mattooltip='More']//i[contains(@class,'moreiconcolor')]");
        this.witnessTaskOption = this.taskFrame.locator('text=Witness Task');
        this.witnessTaskHeader = this.taskFrame.locator('//div[contains(@class,"header")]//span[text()=" Witness Task "]');
        this.authenticatorCodeText = this.taskFrame.locator('//div[text()="Authenticator Code"]');
        // Authenticator code input, I Agree button, and invalid code message (witness modal context)
        this.authenticatorCodeInput = this.taskFrame.locator("//input[@type='password']");
        this.iAgreeButton = this.taskFrame.locator("//div[text()='I Agree ']");
        this.invalidCodeMsg = this.taskFrame.locator("//span[text()='Invalid code, retry with another code']");
        this.maxSixCharsMsg = this.taskFrame.locator("//span[text()='Maximum 6 characters allowed']");
        this.codeRequiredMsg = this.taskFrame.locator("//span[text()='Authenticator Code is required']");

        this.loadingSpinner = this.taskFrame.locator("//span[contains(@class,'ag-loading-text') and contains(text(),'Loading')]");
    }
}

module.exports = { TasksESignaturePageLocators };
