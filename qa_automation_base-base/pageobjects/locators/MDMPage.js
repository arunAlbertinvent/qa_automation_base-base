class MDMPageLocators {
  constructor(page) {
    this.page = page;

    // Locators
    this.dataTemplatesButton = page.getByRole('button', { name: 'Data Templates' });
    this.parameterGroupsButton = page.getByRole('button', { name: 'Parameter Groups' });
    this.templatesButton = page.getByRole('button', { name: 'Templates', exact: true });


  }
}

module.exports = { MDMPageLocators };