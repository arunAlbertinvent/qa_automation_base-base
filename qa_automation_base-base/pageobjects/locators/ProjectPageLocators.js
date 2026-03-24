class ProjectPageLocators {
  constructor(page) {
    this.page = page;

    // Locators
    this.createDropdown = page.getByText('Create');
    this.projectOption = page.getByRole('link', { name: 'Project' });
    this.worksheetLink = page.getByRole('link', { name: 'Worksheet' });
    this.projectNameInput = page.locator('albert-alproject iframe').contentFrame().locator('#createdescription');
    this.createProjectBtn = page.locator('albert-alproject iframe').contentFrame().getByRole('button', { name: 'Create' });
    this.worksheetLinkIframe = page.locator('albert-alproject iframe').contentFrame().getByRole('link', { name: 'Worksheet' });

    this.createBtn = page.getByRole('button', { name: 'Create' });
    this.projectLink = page.getByRole('link', { name: 'Project' });

    this.projectFrame = page.frameLocator('albert-alproject iframe');
    this.projectNameInputFrame = this.projectFrame.locator('#createdescription');
    this.createProjectBtnFrame = this.projectFrame.locator('p-button');
    this.pglist = this.projectFrame.locator("//div[@class='cdk-drop-list mangage_list']");
    this.pronumberTypetextBox = this.projectFrame.locator('#proNumberType1');
    this.tas1textbox = this.projectFrame.locator("xpath=(//input[contains(@id,'autocompletes_ADV CTF MS TAS_1')])");
    this.tas3textbox = this.projectFrame.locator("xpath=(//input[contains(@id,'autocompletes_ADV CTF MS TAS_3')])");

    // Header / All Project Views / Filter flow
    this.projectMenuIcon = page.locator('#project-menu').getByRole('img');
    this.allProjectViewsLink = page.getByRole('link', { name: 'All Project Views' });
    this.filterButton = page.getByRole('button', { name: 'Filter' });
    this.createdByFilterRow = page.locator('div').filter({ hasText: 'Created By' }).nth(5);
    this.currentUserCheckbox = page.getByRole('checkbox', { name: 'Select Current User' });
  }
}

module.exports = { ProjectPageLocators };
