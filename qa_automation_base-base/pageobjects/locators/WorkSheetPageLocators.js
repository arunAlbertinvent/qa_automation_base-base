class WorkSheetPageLocators {

    constructor(page) {

        this.page = page;

        // Locators
        this.addSheetButton = this.page.locator('[matTooltip*="Click to add sheet"]');
        this.worksheetFrame = this.page.frameLocator('iframe[src*="project-management-wc"]');
        this.createEmptySheetButton = this.worksheetFrame.getByText('Create an empty sheet', { exact: true });
        this.sheetNameBox = this.worksheetFrame.locator('input[type="text"]');
        this.createSheetButton = this.worksheetFrame.getByRole('button', { name: 'Create' });
        this.addProcessDesignIcon = this.worksheetFrame.locator("//span[@id='add_process_design']//*[name()='svg']");
        this.addParameterRowButton = this.worksheetFrame.getByText('Add Parameter Group Row', { exact: true });
        this.searchParameterGroupSearchBox = this.worksheetFrame.getByRole('textbox', { name: 'Search Parameter Groups' });
        this.PG1Result = this.worksheetFrame.getByText('PG1', { exact: true });
        this.PG2Result = this.worksheetFrame.getByText('PG2', { exact: true });
        this.PG3Result = this.worksheetFrame.getByText('PG3', { exact: true });
        this.PG4Result = this.worksheetFrame.getByText('PG4', { exact: true });
        this.expandPG1 = this.worksheetFrame.locator(`//div[contains(text(),'PG1')]/ancestor::div[@class='ag-cell-wrapper']//span[@class='ag-group-contracted']`);
        this.expandPG2 = this.worksheetFrame.locator(`//div[contains(text(),'PG2')]/ancestor::div[@class='ag-cell-wrapper']//span[@class='ag-group-contracted']`);
        this.expandPG3 = this.worksheetFrame.locator(`//div[contains(text(),'PG3')]/ancestor::div[@class='ag-cell-wrapper']//span[@class='ag-group-contracted']`);
        this.expandPG4 = this.worksheetFrame.locator(`//div[contains(text(),'PG4')]/ancestor::div[@class='ag-cell-wrapper']//span[@class='ag-group-contracted']`);
        this.processDesignButton = this.worksheetFrame.getByText('Process Design', { exact: true });

        this.processDesignGridText = this.worksheetFrame.locator("xpath=//div[text()='Process Design Grid']/../following-sibling::div/following::div[text()='This grid is empty']");
        this.productDesigntext = this.worksheetFrame.getByText('Product Design', { exact: true });
        this.lockproductoption = this.worksheetFrame.getByText('Lock Product / Formula', { exact: true });
        this.copyToNewoption = this.worksheetFrame.getByRole('link', { name: 'Copy To New' });
        this.noOfCopiesInputBox = this.worksheetFrame.getByRole('textbox', { name: 'Enter no. of copies (1-20)' });
        this.doneButton = this.worksheetFrame.getByRole('button', { name: 'Done' });
        this.expandSummary = this.worksheetFrame.getByText('Expand Summary', { exact: true });

        this.pg1Link = this.worksheetFrame.locator('#view-details')
        this.duplicateSheetOption = this.worksheetFrame.getByText('Duplicate sheet');
        this.copyunpinnedcoloumnAccordion = this.worksheetFrame.locator("//div[contains(text(),' Copy unpinned columns')]/ancestor::div[@class='panel-list columns cursor']//div[@class='panel-action']");
        this.product1Checkbox = this.worksheetFrame.locator("//span[contains(text(),'-001 |')]/ancestor::div[@class='panel-list cursor']//input[@type='checkbox']");
        this.backToFlowButton = this.worksheetFrame.getByRole('button', { name: 'Back To Creation Flow' });
        this.copyParameterGroupAccordion = this.worksheetFrame.locator("//div[contains(text(),' Copy Parameter Groups used in selected product columns')]/ancestor::div[@class='panel-list columns cursor']//div[@class='panel-action']");
        this.pg1CheckBox = this.worksheetFrame.locator("//div[contains(text(),'PG1')]/ancestor::div[@class='panel-list cursor']//input[@type='checkbox']");
        this.noDataMessageInWorksheet = this.worksheetFrame.locator("//div[contains(@class,'nodata-message')]");

        this.worsheetIcon = this.page.frameLocator('[src*="tasks"]').getByRole('link', { name: 'Worksheet' });
        this.addproductFormulaColoumn = this.worksheetFrame.getByText('Add a Product / Formula Column', { exact: true });
        this.hideColoumnOption = this.worksheetFrame.getByText('Hide Column', { exact: true });
        this.coloumnNameInputBox = this.worksheetFrame.locator("xpath=//div[@class='add-row']//input");
        this.copyFromExistingOption = this.worksheetFrame.getByText('Copy From Existing', { exact: true });
        this.addProductFormulaColoumnButton = this.worksheetFrame.getByRole('button', { name: 'Add' });
        this.selectProductTocopyTextBox = this.worksheetFrame.getByRole('combobox', { name: 'Select Product to copy' });
        this.plusIcon = this.worksheetFrame.locator("#menu");
        this.manageColoumnIcon = this.worksheetFrame.locator("xpath=//*[@matTooltip='Manage Columns']");

        this.addProductDesignButton = this.worksheetFrame.locator('#add_product_design');
        this.addBlankRowOption = this.worksheetFrame.getByText('Add a Blank Row');
        this.inputEditorTextBox = this.worksheetFrame.getByRole('textbox', { name: 'Input Editor' });
        this.removeRowOption = this.worksheetFrame.getByText('Remove Row', { exact: true });
        this.confirmbuttonForRemoveRow = this.worksheetFrame.getByText('Confirm', { exact: true });

    }

}

module.exports = { WorkSheetPageLocators };