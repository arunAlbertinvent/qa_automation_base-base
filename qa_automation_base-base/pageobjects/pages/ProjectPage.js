import { UIHelper } from '../../utils/uiHelper';
import { ProjectPageLocators } from '../locators/ProjectPageLocators';
import { waitForTableLoad, waitForFormLoad, waitForPageLoad } from '../../utils/wait.util';

class ProjectPage {
  constructor(page) {
    this.page = page;
    this.ui = new UIHelper(page);
    this.locators = new ProjectPageLocators(page);
  }

  // Action Methods
  async clickCreateDropdown() {
    await this.locators.createDropdown.click();
  }

  async clickProjectOption() {
    await this.locators.projectOption.click();
  }

  async clickProjectNameInput() {
    await this.locators.projectNameInput.click();
  }

  async enterProjectName(projectName) {
    await this.locators.projectNameInput.fill(projectName);
  }

  async clickCreateProject() {
    await this.locators.createProjectBtn.click();
    await waitForPageLoad(this.page);
  }

  async clickWorksheet() {
    await this.locators.worksheetLinkIframe.click();
  }

  // Verification Methods
  async verifyProjectCreation() {
    // Add verification if needed
  }

  // Business Logic Methods
  async createProjectFromDropdown(projectName) {
    await this.clickCreateDropdown();
    await this.clickProjectOption();
    await this.clickProjectNameInput();
    await this.enterProjectName(projectName);
    await this.fillPronumberType();
    await this.filltas1();
    await this.filltas3();
    await this.clickCreateProject();

  }

  async navigateToWorksheet() {
    await this.clickWorksheet();
  }

  // Open All Project Views, filter by "Created By" = Current User, and open the given project
  async openAllProjectViewsForCurrentUserAndSelectProject(projectName) {
    await waitForFormLoad(this.page);
    await this.locators.projectMenuIcon.click();
    await this.locators.allProjectViewsLink.click();

    await this.locators.filterButton.click();
    await this.locators.createdByFilterRow.click();

    await this.locators.currentUserCheckbox.check();
    await this.locators.currentUserCheckbox.press('Escape');
    console.log(`project name is ${projectName}`);
    await this.page.getByText(projectName).first().click();
  }

  // Alternative project creation method
  async createProject(name) {
    await this.ui.click(this.locators.createBtn);
    await this.ui.click(this.locators.projectLink);

    // Wait for iframe to load and be ready
    await this.page.waitForSelector('albert-alproject iframe', { state: 'attached' });
    await waitForTableLoad(this.page); // Allow iframe content to load

    await this.ui.fill(this.locators.projectNameInputFrame, name);
    await this.ui.click(this.locators.createProjectBtnFrame);
  }
  async filltas1() {
    await this.locators.tas1textbox.click();
    await this.locators.projectFrame.getByText('2', { exact: true }).click();
    await this.locators.tas1textbox.click();
    await this.locators.projectFrame.getByText('11', { exact: true }).click();
  }
  async filltas3() {
    await this.locators.tas3textbox.click();
    await this.locators.projectFrame.getByText('1', { exact: true }).click();
    await this.locators.tas3textbox.click();
    await this.locators.projectFrame.getByText('2', { exact: true }).click();
    await this.locators.tas3textbox.click();
    await this.locators.projectFrame.getByText('3', { exact: true }).click();
    await this.locators.tas3textbox.click();
    await this.locators.projectFrame.getByText('4', { exact: true }).click();
    await this.locators.tas3textbox.click();
    await this.locators.projectFrame.getByText('5', { exact: true }).click();
    await this.locators.tas3textbox.click();
    await this.locators.projectFrame.getByText('67', { exact: true }).click();
  }
  async fillPronumberType() {
    await this.locators.pronumberTypetextBox.click();
    await this.locators.pronumberTypetextBox.fill('18');

  }

  // Navigate directly to a project by projectId
  async navigateToWorksheetByProjectId(projectId) {
    const baseUrl = process.env.BASE_URL;
    const projectUrl = `${baseUrl}#/projects/${projectId}/worksheet`;
    console.log('Navigating to project URL:', projectUrl);
    await this.page.goto(projectUrl);
    console.log('Successfully navigated to project with ID:', projectId);
  }
}

module.exports = { ProjectPage };
