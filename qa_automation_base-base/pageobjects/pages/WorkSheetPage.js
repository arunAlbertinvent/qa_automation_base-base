import { WorkSheetPageLocators } from '../locators/WorkSheetPageLocators';
import { waitForSmallDelay, waitForTableLoad, waitForProcessCompletion } from '../../utils/wait.util';

class WorkSheetPage {
    constructor(page) {
        this.page = page;
        this.locators = new WorkSheetPageLocators(page);
    }

    async clickAddSheetButton() {
        await this.locators.addSheetButton.click();
    }

    async clickCreateEmptySheetButton() {
        await this.locators.createEmptySheetButton.click();
    }

    async enterSheetName(name) {
        await this.locators.sheetNameBox.fill(name);
    }

    async clickCreateSheetButton() {
        await this.locators.createSheetButton.click();
    }

    async clickAddInProcessDesign() {
        await waitForTableLoad(this.page);
        await this.locators.addProcessDesignIcon.click();
    }

    async clickAddParameterRowButton() {
        await this.locators.addParameterRowButton.click();
    }

    // -----------------------------
    // SEARCH PG – REUSABLE METHOD
    // -----------------------------
    async searchAndSelectParameterGroup(pgName, pgResultLocator) {
        await this.locators.searchParameterGroupSearchBox.fill(pgName);
        await pgResultLocator.click();
    }

    // helper wrappers
    async searchAndSelectParameterGroup1(pgName) {
        await this.searchAndSelectParameterGroup(pgName, this.locators.PG1Result);
    }
    async searchAndSelectParameterGroup2(pgName) {
        await this.searchAndSelectParameterGroup(pgName, this.locators.PG2Result);
    }
    async searchAndSelectParameterGroup3(pgName) {
        await this.searchAndSelectParameterGroup(pgName, this.locators.PG3Result);
    }
    async searchAndSelectParameterGroup4(pgName) {
        await this.searchAndSelectParameterGroup(pgName, this.locators.PG4Result);
    }

    // -----------------------------
    // EXPAND PG – REUSABLE METHOD
    // -----------------------------
    async expandParameterGroup(pgLocator) {
        await pgLocator.click();
    }

    async expandParameterGroup1() { await this.expandParameterGroup(this.locators.expandPG1); }
    async expandParameterGroup2() { await this.expandParameterGroup(this.locators.expandPG2); }
    async expandParameterGroup3() { await this.expandParameterGroup(this.locators.expandPG3); }
    async expandParameterGroup4() { await this.expandParameterGroup(this.locators.expandPG4); }

    // -----------------------------
    // ROW & COLUMN IDENTIFICATION
    // -----------------------------
    async getRowNumberByText(textToMatch) {
        const xpath = `//div[contains(text(),'${textToMatch}')]/ancestor::*[@row-id][1]`;

        const rowIdValue = await this.locators.worksheetFrame.locator(xpath).getAttribute("row-index");
        return rowIdValue ? parseInt(rowIdValue, 10) : null;
    }

    getProjectIdFromUrl() {
        const url = this.page.url();
        const match = url.match(/query=([^/]+)/);
        return match ? match[1] : null;
    }

    async getColIdNumber(columnNumber) {
        const projectId = this.getProjectIdFromUrl();
        const textToMatch = `${projectId}-${columnNumber}`;

        const xpath = `//a[text()='${textToMatch}']/ancestor::*[@col-id][1]`;
        const colIndexAttr = await this.locators.worksheetFrame.locator(xpath).getAttribute("aria-colindex");

        return colIndexAttr ? parseInt(colIndexAttr, 10) : null;
    }

    // -----------------------------
    // DYNAMIC CELL LOCATOR
    // -----------------------------
    async getDynamicCellLocator(rowText, columnNumber) {
        const rowIndex = await this.getRowNumberByText(rowText);
        const colIndex = await this.getColIdNumber(columnNumber);

        if (rowIndex === null)
            throw new Error(`Row Not Found: ${rowText}`);

        if (colIndex === null)
            throw new Error(`Column Not Found for ${columnNumber}`);

        return this.locators.worksheetFrame.locator(
            `//div[@row-index='${rowIndex}']//div[@aria-colindex='${colIndex}']`
        );
    }

    // -----------------------------
    // FILL VALUE INTO DYNAMIC CELL
    // -----------------------------
    async fillValueInDynamicCell(rowText, value, columnNumber) {
        const cell = await this.getDynamicCellLocator(rowText, columnNumber);
        const input = cell.locator("input, [contenteditable='true']");
        const valueStr = String(value);

        if (await input.count() > 0) {
            await input.dblclick();
            await this.page.keyboard.press('Control+a');
            await input.pressSequentially(valueStr);
        } else {
            await cell.dblclick();
            await this.page.keyboard.press('Control+a');
            await this.page.keyboard.type(valueStr, { delay: 80 });
            await this.page.keyboard.press("Enter");
        }
    }

    // -----------------------------
    // CLICK PROCESS DESIGN BUTTON
    // -----------------------------
    async clickProcessDesignButton() {
        await this.locators.processDesignButton.click();
    }

    // -----------------------------
    // COLUMN HEADER THREE DOTS
    // -----------------------------
    async clickThreeDotsInColumnHeader() {
        const projectId = this.getProjectIdFromUrl();
        const textToMatch = `${projectId}-001`;

        const xpath = `//a[text()='${textToMatch}']/ancestor::div[@class='add-row']//a[@mattooltip='Click to see more actions']`;
        await this.locators.worksheetFrame.locator(xpath).click();
    }

    // -----------------------------
    // FUNCTION TO CHECK IF COLUMN HEADER IS DISPLAYED
    // -----------------------------
    async isColumnHeaderDisplayed(columnNumber) {
        const projectId = this.getProjectIdFromUrl();

        // Ensure 3-digit format: 1 → 001, 2 → 002, 10 → 010
        const paddedNumber = String(columnNumber).padStart(3, '0');
        const textToMatch = `${projectId}-${paddedNumber}`;

        // Check in the actual grid header row, not just anywhere in the DOM
        const xpath = `//div[@class='ag-header-viewport']//a[text()='${textToMatch}']`;
        const columnHeader = this.locators.worksheetFrame.locator(xpath);

        // Check if element exists and is visible
        const count = await columnHeader.count();
        if (count === 0) return false;

        return await columnHeader.isVisible();
    }

    // -----------------------------
    // FUNCTION TO CLICK TOGGLE IN MANAGE COLUMN
    // -----------------------------
    async clickonToggleInManageColoumn() {
        const xpath = "//span[@class='formulaText']/preceding-sibling::span[@class='checkboxSpace']";
        const toggle = this.locators.worksheetFrame.locator(xpath).last();
        await toggle.click();
    }

    async clickCopyToNewOption() {
        await this.locators.copyToNewoption.click();
    }

    async enterNoOfCopies(number) {
        await this.locators.noOfCopiesInputBox.fill(String(number));
    }

    async clickDoneButton() {
        await this.locators.doneButton.click();
    }

    // -----------------------------
    // VERIFY NEW COLUMN VALUE
    // -----------------------------
    async verifyValueInNewColumn(rowText, expectedValue, columnNumber) {
        const projectId = this.getProjectIdFromUrl();
        const textToMatch = `${projectId}-${columnNumber}`;

        const frame = await this.getWorksheetFrame();

        const colXpath = `//a[normalize-space()='${textToMatch}']/ancestor::div[@class='add-row'][1]/ancestor::*[@col-id][1]`;

        await frame.locator(colXpath).waitFor({ state: 'attached' });

        const colId = await frame.locator(colXpath).getAttribute('aria-colindex');
        if (!colId) {
            throw new Error(`Column ID not found for projectId-${columnNumber}`);
        }

        const colIndex = parseInt(colId);
        console.log("Column Index: ", colIndex);
        const rowIndex = await this.getRowNumberByText(rowText);
        console.log("Row Index: ", rowIndex);
        const cellXpath = `//div[@row-index='${rowIndex}']//div[@aria-colindex='${colIndex}']`;
        console.log("Cell Xpath: ", cellXpath);
        const actual = await frame.locator(cellXpath).textContent();
        console.log(actual);
        return actual?.includes(expectedValue);
    }

    // -----------------------------
    // GENERIC METHOD FOR 3-DOTS IN PG
    // -----------------------------
    getMoreActionsSpanLocator(text) {
        return this.locators.worksheetFrame.locator(
            `//div[text()='${text}']/ancestor::div[@class='ag-cell-wrapper']//span[@mattooltip='Click to see more actions']`
        );
    }

    async clickThreeDotsForParameterGroup(pgName) {
        await this.getMoreActionsSpanLocator(pgName).click();
    }

    // -----------------------------
    // EXPAND SUMMARY
    // -----------------------------
    async clickOnExpandSummary() {
        await this.locators.expandSummary.click();
    }

    async clickOnPg1Link() {
        await this.locators.pg1Link.click();
    }

    // -----------------------------
    // ROW NAME CHECK
    // -----------------------------
    async isRowNamePresent(rowText) {
        const locator = this.locators.worksheetFrame.locator(
            `//div[contains(text(),'${rowText}') and @class='row-name']`
        );

        return (await locator.count()) > 0;
    }

    async clickProductDesignSpan() {
        await this.locators.worksheetFrame.locator("//span[text()='Product Design']").click();
    }

    // -----------------------------
    // SELECT VALUE IN DYNAMIC CELL
    // -----------------------------
    async selectValueInDynamicCell(rowText, value, columnNumber) {
        const cell = await this.getDynamicCellLocator(rowText, columnNumber);
        const input = cell.locator("input, [contenteditable='true']");
        const valueStr = String(value);

        if (await input.count() > 0) {
            await input.dblclick();
            await input.fill(valueStr);
        } else {
            await cell.dblclick();
            await this.page.keyboard.type(valueStr);
        }

        // select dropdown option
        await this.locators.worksheetFrame.locator(`//span[contains(text(),"${valueStr}")]`).first().click();
    }

    // -----------------------------
    // VERIFY 3RD NEW COLUMN
    // -----------------------------
    async verifyValueInSecondNewColumn(rowText, expectedValue, columnNumber = '003') {
        const projectId = this.getProjectIdFromUrl();
        const textToMatch = `${projectId}-${columnNumber}`;

        const colXpath = `//a[text()='${textToMatch}']/ancestor::*[@col-id][1]`;
        const colId = await this.locators.worksheetFrame.locator(colXpath).getAttribute("col-id");

        if (!colId) throw new Error(`Column ID not found for projectId-${columnNumber}`);

        const colIndex = parseInt(colId.match(/COL(\d+)/)[1], 10);
        const rowIndex = await this.getRowNumberByText(rowText);

        const cellXpath = `//div[@row-index='${rowIndex}']//div[@aria-colindex='${colIndex}']//span`;
        const actual = await this.locators.worksheetFrame.locator(cellXpath).textContent();

        return actual?.includes(expectedValue);
    }

    // -----------------------------
    // SCROLL HORIZONTAL BAR
    // -----------------------------
    async scrollHorizontalBarToRight() {
        const scrollBar = this.locators.worksheetFrame.locator("//div[@class='ag-body-horizontal-scroll-container']");
        await scrollBar.evaluate(el => { el.scrollLeft = el.scrollWidth; });
    }

    // -----------------------------
    // EXPAND PARAMETER ROW
    // -----------------------------
    async expandRowIfCollapsed(rowText) {
        const row = this.locators.worksheetFrame.locator(
            `//*[text()='${rowText}']/ancestor::div[@role='row']`
        );

        const classValue = await row.getAttribute("class");

        if (classValue?.includes("ag-row-group-contracted")) {
            await this.locators.worksheetFrame.locator(`//*[text()='${rowText}']`).click();
        }
    }

    async expandParameterRowIfCollapsed(rowText) {
        const row = this.locators.worksheetFrame.locator(
            `//*[text()='${rowText}']/ancestor::div[@role='row']`
        );

        const classValue = await row.getAttribute("class");

        if (classValue?.includes("ag-row-group-contracted")) {
            await this.locators.worksheetFrame
                .locator(
                    `//*[text()='${rowText}']/ancestor::div[@class='ag-cell-wrapper']//span[@class='ag-group-contracted']`
                )
                .click();
        }
    }

    // -----------------------------
    // SHEET 3-DOTS
    // -----------------------------
    async clickThreeDotsForSheet(sheetName) {
        const sheetDiv = this.locators.worksheetFrame.locator("div.nt-sheet-name", {
            hasText: sheetName.trim(),
        });

        await sheetDiv.hover();
        await waitForSmallDelay(this.page);

        const dots = sheetDiv.locator("xpath=following-sibling::span[contains(@class,'dropdown-icon')]");

        if (await dots.first().isVisible()) {
            await dots.first().click({ force: true });
            return;
        }

        // fallback
        const allDots = this.locators.worksheetFrame.locator("span.dropdown-icon");
        await allDots.first().click({ force: true });
    }

    async clickDuplicateSheetOption() {
        await this.locators.duplicateSheetOption.click();
    }

    async clickCopyUnpinnedColumnAccordion() {
        await this.locators.copyunpinnedcoloumnAccordion.click();
    }

    async selectProduct1Checkbox() {
        await this.locators.product1Checkbox.check();
    }

    async clickBackToFlowButton() {
        await this.locators.backToFlowButton.click();
    }

    async clickCopyParameterGroupAccordion() {
        await this.locators.copyParameterGroupAccordion.click();
    }

    async uncheckPg1CheckBox() {
        await this.locators.pg1CheckBox.uncheck();
    }

    // -----------------------------
    // CHECK PARAMETER GROUP PRESENCE
    // -----------------------------
    async isParameterGroupPresent(pgName) {
        const frame = await this.getWorksheetFrame();
        const pgLocator = frame.locator(`//div[@class='row-name' and text()='${pgName}']`);
        return await pgLocator.isVisible();
    }

    // -----------------------------
    // ADD BLANK ROW
    // -----------------------------
    async addBlankRow(rowName) {
        const frame = await this.getWorksheetFrame();
        await frame.locator('#add_product_design').click();
        await frame.getByText('Add a Blank Row').click();
        await frame.getByRole('textbox', { name: 'Input Editor' }).fill(rowName);
    }

    // -----------------------------
    // CLICK ON SHEET
    // -----------------------------
    async clickOnSheet(sheetName) {
        const frame = await this.getWorksheetFrame();
        const sheetLocator = frame.locator(`:text("${sheetName}")`);
        await sheetLocator.click();
    }

    // Navigate directly to a specific worksheet in a project
    async navigateToWorksheetByName(projectId) {
        const baseUrl = process.env.BASE_URL;
        const worksheetUrl = `${baseUrl}#/projects/${projectId}/worksheet`;
        console.log('Navigating to worksheet URL:', worksheetUrl);
        await this.page.goto(worksheetUrl);

        // Wait for worksheet to load
        console.log(`Successfully navigated to worksheet:  in project: ${projectId}`);
    }

    // -----------------------------
    // SNACKBAR VALIDATIONS
    // -----------------------------
    async verifyWorksheetCreationSuccessMessage() {
        const snackbar = this.page.locator('#snackbar');
        const text = await snackbar.textContent();
        return text?.includes('Sheet created successfully.') || false;
    }

    // -----------------------------
    // DISMISS POPUP
    // -----------------------------
    async dismissPopup() {
        await this.page.keyboard.press('Escape');
    }

    // -----------------------------
    // VALIDATIONS
    // -----------------------------
    async isLinkedPRGRowsValidAndTrue() {
        const locator = this.locators.worksheetFrame.locator('#linkedPRGRows');
        const classAttr = await locator.getAttribute('class');
        const valueAttr = await locator.getAttribute('value');
        return classAttr === 'ng-untouched ng-pristine ng-valid' && valueAttr === 'true';
    }

    async isNoDataMessageCorrect() {
        const expected =
            " Click + to add a Parameter Group and define process instructions. These will carry over when you create batch tasks. ";

        const actual = (await this.locators.noDataMessageInWorksheet.textContent())?.trim();

        return actual === expected.trim();
    }

    async isProcessDesignGridEmpty() {
        const text = await this.locators.processDesignGridText.textContent();
        return text?.includes("This grid is empty");
    }
    async clickWorkSheetIcon() {
        await waitForProcessCompletion(this.page);
        await this.locators.worsheetIcon.click();
    }
    async clickThreeDotsInColoumnHeader() {
        const projectId = this.getProjectIdFromUrl();
        const textToMatch = `${projectId}-001`;
        const headerXpath = `//a[text()='${textToMatch}']/ancestor::div[@class='add-row']//a[@mattooltip='Click to see more actions']`;
        const threeDotsLocator = this.locators.worksheetFrame.locator(headerXpath);
        await threeDotsLocator.click();
    }

    async clickonFocusViewForAColoumn(columnNumber) {
        const projectId = this.getProjectIdFromUrl();
        const textToMatch = `${projectId}-${columnNumber}`;
        const headerXpath = `//a[text()='${textToMatch}']/ancestor::div[@class='add-row']//a[@mattooltip='Click to focus view']`;
        const focusViewLocator = this.locators.worksheetFrame.locator(headerXpath);
        await focusViewLocator.click();
    }
    async clickProductDesignText() {
        await this.locators.productDesigntext.click();
    }

    // -----------------------------
    // REUSABLE FUNCTION TO GET TEXT FROM DYNAMIC LOCATOR
    // -----------------------------
    async getCountForASection(textToMatch) {
        const locator = this.locators.worksheetFrame.locator(`//div[contains(text(),'${textToMatch}')]`);
        const text = await locator.textContent();
        return text?.trim() || '';
    }

    // -----------------------------
    // REUSABLE FUNCTION TO VALIDATE SELECTION COUNT
    // -----------------------------
    async validateSelectionCount(sectionText, expectedCountPattern) {
        const fullText = await this.getCountForASection(sectionText);
        const pattern = new RegExp(`\\d+ of \\d+ selected`);
        const match = fullText.match(pattern);
        if (!match) {
            return false;
        }
        return match[0] === expectedCountPattern;
    }

    // -----------------------------
    // REUSABLE FUNCTION TO CHECK IF CHECKBOX IS CHECKED
    // -----------------------------
    async isCheckboxChecked(dynamicText) {
        const locator = this.locators.worksheetFrame.locator(`//div[contains(text(),'${dynamicText}')]/ancestor::div[@class='panel-list cursor']//input[@type='checkbox']`);
        const value = await locator.getAttribute('value');
        return value === 'true';
    }

    // -----------------------------
    // FUNCTION TO HOVER OVER CELL AND CHECK LOCK ICON
    // -----------------------------
    async hoverAndCheckLockIcon(rowText, columnNumber) {
        const cell = await this.getDynamicCellLocator(rowText, columnNumber);
        await cell.hover();
        const lockIcon = cell.locator("svg.lock-icon");
        return await lockIcon.isVisible();
    }

    // -----------------------------
    // FUNCTION TO DOUBLE CLICK ON CELL
    // -----------------------------
    async doubleClickCell(rowText, columnNumber) {
        const cell = await this.getDynamicCellLocator(rowText, columnNumber);
        await cell.dblclick();
    }

    // -----------------------------
    // FUNCTION TO DRAG PG1 TO PG4
    // -----------------------------
    async dragPG1ToPG4() {
        const frame = this.locators.worksheetFrame;

        // Click on PG1 first
        await frame.getByText('PG1').click();

        // Get the drag handle for PG1
        const sourceHandle = frame.locator("//div[@class='ag-drag-handle ag-row-drag']").nth(1);

        // Get bounding boxes
        const sourceBox = await sourceHandle.boundingBox();
        const targetLocator = frame.getByText('PG4');
        const targetBox = await targetLocator.boundingBox();

        if (!sourceBox || !targetBox) {
            throw new Error("Could not get bounding boxes — element not visible/attached?");
        }

        // Low-level drag simulation
        await this.page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
        await this.page.mouse.down();

        // Small pause to help grid detect drag start
        await waitForSmallDelay(this.page);

        // Move to target row center
        await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 10 });

        await waitForSmallDelay(this.page);   // give grid time to show drop zone / highlight

        await this.page.mouse.up();
    }

    // -----------------------------
    // FUNCTION TO CHECK IF ROW IS VISIBLE
    // -----------------------------
    async isRowVisible(rowText) {
        const row = this.locators.worksheetFrame.locator(
            `//*[text()='${rowText}']/ancestor::div[@role='row']`
        );
        return await row.isVisible();
    }

    // -----------------------------
    // FUNCTION TO GET TEXT FROM ALL ROWS
    // -----------------------------
    async getAllRowsText() {
        const frame = this.locators.worksheetFrame;
        const rows = frame.locator('.ag-row');

        const rowTexts = await rows.evaluateAll(rows =>
            rows.map(row => row.innerText.trim())
                .filter(text => text.length > 0) // remove empty ghost rows if any
        );

        return rowTexts;
    }

    // -----------------------------
    // FUNCTION TO GET PG INDICES
    // -----------------------------
    async getPGIndices(expectedOrder) {
        const rows = await this.getAllRowsText();
        console.log("All rows:", rows);
        const pgIndices = {};

        // Find indices for each PG
        for (const pg of expectedOrder) {
            pgIndices[pg] = rows.findIndex(row => row.includes(pg));
        }

        console.log("PG indices:", pgIndices);
        return pgIndices;
    }

    // -----------------------------
    // FUNCTION TO EXTRACT PROJECT NUMBER FROM URL
    // -----------------------------
    extractProjectNumberFromUrl(columnSuffix = '001') {
        const url = this.page.url();

        // Case 1: /projects/P232551/worksheet
        let match = url.match(/\/projects\/((?:P|MO|PO)\d+)/);

        // Case 2: ?query=P232551/worksheet/...
        if (!match) {
            match = url.match(/query=((?:P|MO|PO)\d+)\//);
        }

        if (!match) {
            throw new Error(`Project number not found in URL: ${url}`);
        }

        // Remove leading dash from columnSuffix if present
        const cleanSuffix = columnSuffix.startsWith('-') ? columnSuffix.substring(1) : columnSuffix;

        return `${match[1]}-${cleanSuffix}`;
    }



    // -----------------------------
    // FUNCTION TO CHECK IF COLUMN LOCKED MESSAGE IS DISPLAYED
    // -----------------------------
    async isColumnLockedMessageDisplayed(rowText, columnNumber) {
        const cell = await this.getDynamicCellLocator(rowText, columnNumber);
        await cell.hover();

        const messageLocator = this.locators.worksheetFrame.locator(
            ".tippy-content .dropdown-confirm-popover .text-dark"
        );

        return await messageLocator.isVisible();
    }
    async clickLockProductOption() {
        await this.locators.lockproductoption.click();
    }

    async clickAddProductFormulaColumn() {
        await this.locators.addproductFormulaColoumn.click();
    }

    async enterColoumnName(coloumnName) {
        await this.locators.coloumnNameInputBox.fill(coloumnName);
        await this.locators.coloumnNameInputBox.press('Enter');
    }


    async clickThreeDotsForColoumnHeader(sequenceNumber) {
        const projectId = this.getProjectIdFromUrl();

        // Ensure 3-digit format: 1 → 001, 2 → 002, 10 → 010
        const paddedNumber = String(sequenceNumber).padStart(3, '0');

        const textToMatch = `${projectId}-${paddedNumber}`;

        const headerXpath = `//a[text()='${textToMatch}']/ancestor::div[@class='add-row']//a[@mattooltip='Click to see more actions']`;

        const threeDotsLocator = this.locators.worksheetFrame.locator(
            `xpath=${headerXpath}`
        );

        await threeDotsLocator.click();
    }

    async clickCopyFromExistingOption() {
        await this.locators.copyFromExistingOption.click();
    }
    async searchAndSelectProductToCopy(productName) {
        await this.locators.selectProductTocopyTextBox.fill(productName);
        await this.locators.worksheetFrame.getByRole('option', { name: productName }).click();
        await this.locators.worksheetFrame.getByRole('button', { name: 'Done' }).click();
    }
    async createaSheet(SheetName) {
        await this.locators.plusIcon.click();
        await this.clickCreateEmptySheetButton();
        await this.locators.worksheetFrame.locator("xpath=//div[text()='Sheet Name*']/following::input").fill(SheetName);
        await this.clickCreateSheetButton();
    }
    async clickHideColoumnOption() {
        await this.locators.hideColoumnOption.click();
    }
    async clickManageColoumnIcon() {
        await this.locators.manageColoumnIcon.click();
    }
    async getWorksheetFrame() {
        const frameLocator = this.page
            .locator('iframe[src*="project-management-wc"]');

        await frameLocator.waitFor({ state: 'visible' });

        const frame = await frameLocator.contentFrame();
        if (!frame) {
            throw new Error('Worksheet iframe not available');
        }

        return frame;
    }
    async isRowCollapsed(rowText) {
        const row = this.locators.worksheetFrame.locator(
            `//*[normalize-space()='${rowText}']/ancestor::div[@role='row']`
        );

        // Wait until the row exists in DOM (avoid race conditions)
        await row.waitFor({ state: 'attached' });

        const classValue = await row.getAttribute('class');

        return classValue?.includes('ag-row-group-contracted') ?? false;
    }
    async addMultipleBlankRows(count) {
        const frame = await this.getWorksheetFrame();

        // Open add blank row mode only once
        await frame.locator('#add_product_design').click();
        await frame.getByText('Add a Blank Row').click();

        for (let i = 1; i <= count; i++) {

            // Convert 1 → 01, 2 → 02 ... 10 → 10
            const paddedNumber = String(i).padStart(2, '0');
            const rowName = `Blank Row ${paddedNumber}`;

            const inputBox = frame.getByRole('textbox', { name: 'Input Editor' });

            await inputBox.fill(rowName);
            await inputBox.press('Enter');

            // Wait for UI to render next editable row
            await waitForTableLoad(this.page);
        }
    }

    async fillThreeColumnValuesForaRow(rowText, value1, value2, value3) {
        await this.fillValueInDynamicCell(rowText, value1, '004');
        await this.fillValueInDynamicCell(rowText, value2, '003');
        await this.fillValueInDynamicCell(rowText, value3, '002');
    }
    async dragFillHandle(rowText, startColumnNumber, endRowText) {
        const frame = this.locators.worksheetFrame;

        // Source cell
        const sourceCell = await this.getDynamicCellLocator(rowText, startColumnNumber);
        await sourceCell.click();

        // Fill handle inside the cell
        const fillHandle = sourceCell.locator('.ag-fill-handle');
        await fillHandle.waitFor({ state: 'visible' });

        // Target cell (same column, different row)
        const targetCell = await this.getDynamicCellLocator(endRowText, startColumnNumber);

        const sourceBox = await fillHandle.boundingBox();
        const targetBox = await targetCell.boundingBox();

        if (!sourceBox || !targetBox) {
            throw new Error("Could not calculate bounding box for drag operation");
        }

        // Perform drag
        await this.page.mouse.move(
            sourceBox.x + sourceBox.width / 2,
            sourceBox.y + sourceBox.height / 2
        );

        await this.page.mouse.down();

        await this.page.mouse.move(
            targetBox.x + targetBox.width / 2,
            targetBox.y + targetBox.height / 2,
            { steps: 10 }
        );

        await this.page.mouse.up();
    }
    async fillTwoColumnValuesForaRow(rowText, value1, value2) {
        await this.fillValueInDynamicCell(rowText, value1, '003');
        await this.fillValueInDynamicCell(rowText, value2, '002');
    }
    async fillColumnValuesForRow(rowText, valuesArray, startingColumnNumber) {
        let columnNumber = parseInt(startingColumnNumber);

        for (let i = 0; i < valuesArray.length; i++) {
            const formattedColumn = columnNumber.toString().padStart(3, '0');

            await this.fillValueInDynamicCell(
                rowText,
                valuesArray[i],
                formattedColumn
            );

            columnNumber--; // if columns go backward (004 → 003 → 002)
        }
    }
    async dragFillHandleNew(rowText, columnNumber, endRowText) {
        const sourceCell = await this.getDynamicCellLocator(rowText, columnNumber);
        await sourceCell.scrollIntoViewIfNeeded();
        await sourceCell.click();

        const fillHandle = sourceCell.locator('.ag-fill-handle');
        await fillHandle.waitFor({ state: 'visible' });

        const targetCell = await this.getDynamicCellLocator(endRowText, columnNumber);
        await targetCell.scrollIntoViewIfNeeded();

        await fillHandle.dragTo(targetCell, {
            force: true,
            targetPosition: { x: 5, y: 5 }
        });
    }
    async removeRow() {
        await this.locators.removeRowOption.click();
        await this.locators.confirmbuttonForRemoveRow.click();
    }

    async resizeAllColumnsInWKS(projectId, jwtToken, updatedColSize) {
        try {
            // Use hardcoded base URL since process.env.BASE_URL is undefined
            const baseUrl = 'staging';
            
            // GET columns
            const getResponse = await this.page.request.get(
                `https://${baseUrl}.albertinventdev.com/api/v3/worksheet/project/PRO${projectId}/columns`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            const status = getResponse.status();
            const bodyText = await getResponse.text();
 
            console.log(`GET /columns status: ${status}`);
            console.log(`GET /columns raw body: ${bodyText}`);
            let columnsInWKS;
            try {
                columnsInWKS = JSON.parse(bodyText);
            } catch (e) {
                throw new Error('Failed to parse GET columns JSON: ' + e.message);
            }
 
            if (!columnsInWKS || !Array.isArray(columnsInWKS.Columns)) {
                throw new Error('GET /columns response is missing or does not contain a valid "Columns" array');
            }
            // const columnsInWKS = await getResponse.json();
            // console.log('GET columns response:', columnsInWKS);
            const allColIds = columnsInWKS.Columns.map(col => col.colId);
            const columnNames = columnsInWKS.Columns.map(col => col.name);
 
            // Skip Name column (COL2 in your API)
            const colIdsToResize = allColIds.filter(colId => colId !== 'COL2');
 
            console.log(`Column IDs to be resized: ${colIdsToResize}`);
            console.log(`Column names: ${columnNames}`);
 
            const resizeBodyTemplate = {
                data: [
                    {
                        operation: 'update',
                        attribute: 'columnWidth',
                        newValue: String(updatedColSize)
                    }
                ]
            };
 
            // Split colIds into chunks of 10
            const chunks = [];
            for (let i = 0; i < colIdsToResize.length; i += 10) {
                chunks.push(colIdsToResize.slice(i, i + 10));
            }
 
            // PATCH each chunk
            for (const chunk of chunks) {
                const resizeBody = { ...resizeBodyTemplate };
                resizeBody.data[0].colIds = chunk;
 
                console.log(`Resizing columns: chunk = [${chunk.join(', ')}], size = ${updatedColSize}`);
 
                const patchResponse = await this.page.request.patch(
                    `https://${baseUrl}.albertinventdev.com/api/v3/worksheet/project/PRO${projectId}/columns`,
                    {
                        headers: {
                            Authorization: `Bearer ${jwtToken}`,
                            'Content-Type': 'application/json'
                        },
                        data: resizeBody
                    }
                );
                if (![200, 204].includes(patchResponse.status())) {
                    const errorBody = await patchResponse.text();
                    console.error('PATCH error response:', errorBody);
                    throw new Error(`PATCH failed with status ${patchResponse.status()}`);
                }
 
                // Small wait between batches
                await this.page.waitForTimeout(2000);
                // this.worksheet.verifyUserIsOnWorksheetPage();
                console.log(`Resized columns: [${chunk.join(', ')}] to ${updatedColSize}px`);
            }
            await this.page.reload();
            await this.page.waitForLoadState('domcontentloaded');
            //await this.verifyUserIsOnWorksheetPage();
            console.log(`Finished resizing all columns (except Name) to ${updatedColSize}px`);
 
        } catch (error) {
            console.error('ERROR: An error occurred while resizing columns:', error.message);
            throw error;
        }
    }

}
module.exports = { WorkSheetPage };
