class ParameterGroupsPageLocators {
  constructor(page) {
    this.page = page;

    // No iframe - content is directly on the page
    this.parameterGroupsLink = page.getByRole('button', { name: 'Parameter Groups' });
    this.searchInput = page.locator('#input-search');
    this.pg1Option = page.locator('text=PG3035');
    this.pgFrame = this.page.frameLocator(`iframe[src*="parametergroups"]`);
    // this.addParameterBtn = page.getByText('Add Parameter');
    this.templateOption = page.getByText('Template');
    this.doneBtn = page.getByRole('button', { name: 'Done' });
    this.templateHover = page.locator("xpath=//div[@class='pgtable_rows cursor']//span[contains(text(),'Template')]");
    this.pencilIcon = page.locator("xpath=//span[contains(text(),'Template')]//..//*[@mattooltip='Edit Parameter']");
    this.deleteParameterBtn = page.getByRole('button', { name: 'Delete Parameter' });
    this.deleteBtn = page.locator("xpath=//span[text()='Delete']");
    this.successMessage = page.getByText('Parameter Group Updated successfully');
    this.addParameterButton = this.pgFrame.locator(":text-is('Add Parameter')");
    this.searchParameterTextBox = this.pgFrame.locator("//input[contains(@id,'searchtext')]");
    this.donebutton = this.pgFrame.getByText('Done', { exact: true });
    this.manageparameterButton = this.pgFrame.locator(":text-is('Manage Parameters')");
    this.deleteparameterButton = this.pgFrame.locator(":text-is('Delete')");
    this.ManageParamdonebutton = this.pgFrame.locator(":text-is('Done')");
    this.pglist = this.pgFrame.locator("//*[contains(@id, 'cdk-drop-list')]");
  }
}

module.exports = { ParameterGroupsPageLocators };
