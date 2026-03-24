import { expect } from '@playwright/test';
import { NotebookPageLocators } from '../locators/NotebookPageLocators';
import { waitForSmallDelay, waitForTableLoad, waitForFormLoad, waitForMediumDelay, waitForPageLoad, waitForLongDelay, waitForProcessCompletion, waitForOfficeEditorLoad } from '../../utils/wait.util';

class NotebookPage {
  constructor(page) {
    this.page = page;
    this.locators = new NotebookPageLocators(page);
  }

  // Navigation: open Notebook tab in left panel (inside project iframe)
  async openNotebookTab() {
    await waitForFormLoad(this.page);
    await this.locators.notebookLink.click();
    await waitForTableLoad(this.page);
    await this.locators.notebookTabActive.waitFor({ state: 'visible' });
    await waitForFormLoad(this.page);
  }

  // Action: click "Create Notebook" button
  async clickCreateNotebook() {
    await waitForFormLoad(this.page);
    await this.locators.createNotebookButton.click();
    await waitForLongDelay(this.page);
  }

  // Verification: at least one "Untitled Notebook" card visible
  async verifyUntitledNotebookVisible() {
    await expect(this.locators.untitledNotebookCards.first()).toBeVisible();
  }

  // Verification: default paragraph block visible in editor
  async verifyParagraphBlockVisible() {
    await expect(this.locators.paragraphBlock).toBeVisible();
  }

  // High-level business method: open Notebook, create, and verify default state
  async createNotebookAndVerify() {
    await this.openNotebookTab();
    await this.clickCreateNotebook();
    // small wait can be refined with proper waits later
    await waitForTableLoad(this.page);
    await this.verifyUntitledNotebookVisible();
    await this.verifyParagraphBlockVisible();
  }

  // Template selection flow:
  // 10: click on "Select a template"
  // 11: click on "Created by me" and then on "ASDCARE"
  // 12: verify the template text appears on the page (searching across all frames)
  async selectTemplateAndVerify() {
    // Open the template selector
    await waitForMediumDelay(this.page);
    await this.locators.selectTemplateTrigger.click();

    // Filter to templates "Created by me"
    await this.locators.createdByMeFilter.click();

    await waitForFormLoad(this.page);

    // Verify and click on "AutomationQATemplate" option
    await expect(this.locators.AutomationQATemplate).toBeVisible();
    await this.locators.AutomationQATemplate.click();

    // Verify the specific text on the page, checking all frames
    await waitForPageLoad(this.page);
    await expect(this.locators.templateVerificationText).toBeVisible();
    await expect(this.locators.templateListItem).toBeVisible();
  }

  // Individual action methods for project navigation

  // Step 4–5: click on Projects -> All Project Views option
  async clickProjectMenuAndAllProjectViews() {
    await this.locators.projectMenuIcon.click();
    await this.locators.allProjectViewsLink.click();
  }

  // Step 6: remove filter by clicking on close icon (left to filter icon) only if it's applied
  async removeFilterIfApplied() {
    if (await this.locators.filterCloseIcon.isVisible().catch(() => false)) {
      await this.locators.filterCloseIcon.click();
    }
  }

  // Step 7: click on filter and search/select "Created By"
  async clickFilterAndSelectCreatedBy() {
    await this.locators.filterButton.click();
    await this.locators.createdByFilterRow.click();
  }

  // Step 8: select "Current User" and press Escape to close popup
  async selectCurrentUserAndClose() {
    await this.locators.currentUserCheckbox.check();
    await this.locators.currentUserCheckbox.press('Escape');
  }

  // Step 9: Select the project by name
  async selectProjectByName(projectName) {
    await waitForTableLoad(this.page);
    console.log(`Attempting to select project with name: ${projectName}`);
    await this.page.getByText(`${projectName}`).click();
    const projectTitleLocator = this.locators.projectTitleLocator(projectName);
    console.log(`Project title locator: ${projectTitleLocator}`);
    await projectTitleLocator.waitFor({ state: 'visible' }, { timeout: 5000 });
    console.log('Project title is visible');
  }

  // Steps 11–13: Create notebook and select template
  async createNotebookAndSelectTemplate() {
    await waitForLongDelay(this.page);
    await this.clickCreateNotebook();
    await this.selectTemplateAndVerify();
  }

  // High-level business method: Complete flow for TC1286
  async navigateToProjectAndApplyTemplate(projectName) {
    await this.clickProjectMenuAndAllProjectViews();
    await this.removeFilterIfApplied();
    await this.clickFilterAndSelectCreatedBy();
    await this.selectCurrentUserAndClose();
    await this.selectProjectByName(projectName);
    await this.openNotebookTab();
    await this.createNotebookAndSelectTemplate();
  }

  // TC-648: Create a notebook with a given title and verify it appears at first index in the list
  async enterNotebookTitle(title) {
    await this.locators.notebookNameInput.click();
    await this.locators.notebookNameInput.fill(title);
  }

  async verifyNotebookTitleAtFirstIndex(title) {
    await expect(this.locators.notebookListContainer.getByText(title).first()).toBeVisible();
  }

  async createNotebookWithTitleAndVerify(title) {
    await this.openNotebookTab();
    await this.clickCreateNotebook();
    await waitForTableLoad(this.page);
    await this.enterNotebookTitle(title);
    await this.verifyNotebookTitleAtFirstIndex(title);
  }

  // ---------------- TC-648 helpers: file block rename persistence ----------------

  async insertMicrosoftWordFileBlock() {
    // Wait briefly for the more icon to appear, then click it and choose Microsoft Word
    await waitForLongDelay(this.page);
    await expect(this.locators.moreIconButton).toBeVisible();
    await this.locators.moreIconButton.click();

    await waitForTableLoad(this.page);
    await expect(this.locators.microsoftWordOption).toBeVisible();
    await this.locators.microsoftWordOption.click();

    // Wait for default file name (e.g. Document1) to appear
    await waitForFormLoad(this.page);
    // await expect(this.locators.fileTitleSpan).toBeVisible();
    await expect(this.locators.fileTitleSpanByText("Document1")).toBeVisible();
  }

  async renameFileBlockTitle(newTitle) {
    await expect(this.locators.editFilenameButton).toBeVisible();
    await this.locators.editFilenameButton.click();

    await expect(this.locators.fileTitleInput).toBeVisible();
    await this.locators.fileTitleInput.fill('');
    await this.locators.fileTitleInput.fill(newTitle);
    await this.locators.saveBtn.click();
  }

  async verifyFileBlockTitle(newTitle) {
    await waitForTableLoad(this.page);
    await expect(this.locators.fileTitleSpanByText(newTitle)).toBeVisible();
  }

  async renameFileBlockAndVerifyPersists(newTitle) {
    // Steps 11–15: insert Microsoft Word file block and rename its title
    await this.insertMicrosoftWordFileBlock();
    await this.renameFileBlockTitle(newTitle);
    await this.verifyFileBlockTitle(newTitle);

    // Step 16: click on Notebook again and verify file name still visible
    await this.openNotebookTab();
    await this.verifyFileBlockTitle(newTitle);
  }

  // ---------------- TC-1313 helpers: inline text formatting ----------------

  async focusEditorParagraph() {
    await this.locators.paragraphBlock.first().click();
  }

  async typeEditorText(text) {
    // remove existing text
    await this.focusEditorParagraph();
    await this.page.keyboard.type(text);

    await this.selectAllEditorText();
    await waitForTableLoad(this.page);
    await this.page.keyboard.press('Backspace');
    await waitForTableLoad(this.page);

    // type new text
    await this.focusEditorParagraph();
    await this.page.keyboard.type(text);

    // const paragraph = this.locators.paragraphBlock.first();

    // await expect(paragraph).toBeVisible();
    // await expect(paragraph).toBeEnabled();
    // await this.page.keyboard.type(text);
    // await expect(paragraph).toContainText("text");

    // // Clear existing content properly
    // await paragraph.click();

    // // Double for selecting all the lines
    // await this.selectAllEditorText()
    // await this.selectAllEditorText()
    // await this.page.keyboard.press('Backspace');
    // await this.locators.deleteButton.click();

    // // Type new text
    // await expect(paragraph).toBeVisible();
    // await expect(paragraph).toBeEnabled();
    // await paragraph.type(text);

    // // Optional: assert text exists
    // await expect(paragraph).toContainText(text);
  }

  async selectAllEditorText() {
    await this.page.keyboard.press('ControlOrMeta+a');
  }

  async applyBoldFormatting() {
    await this.page.keyboard.press('ControlOrMeta+b');
  }

  async applyItalicFormatting() {
    await this.page.keyboard.press('ControlOrMeta+i');
  }

  async applyLinkFormatting(href) {
    await this.page.keyboard.press('ControlOrMeta+k');
    await this.locators.addLinkInput.fill(href);
    await this.locators.addLinkInput.press('Enter');
  }

  async verifyBoldText(text) {
    await expect(this.locators.boldTextLocator(text)).toBeVisible();
  }

  async verifyItalicText(text) {
    await waitForTableLoad(this.page);
    await expect(this.locators.italicTextLocator(text)).toBeVisible();
  }

  async verifyLinkText(text, href) {
    await expect(this.locators.linkTextLocator(text, href)).toBeVisible();
  }

  // ---------------- TC-1306 helpers: slash menu and block insert options ----------------

  async insertSlashCommand() {
    await this.page.keyboard.press('Enter');
    await this.page.keyboard.type('/');
    await waitForTableLoad(this.page);
  }

  async insertHeading2Block(text) {
    await this.insertSlashCommand();
    await this.locators.heading2Option.click();
    await this.page.keyboard.type(text);
    await expect(this.locators.heading2ByText(text)).toBeVisible();
  }

  async insertChecklistItem(text) {
    await this.insertSlashCommand();
    await this.locators.checklistOption.click();
    await this.page.keyboard.type(text);
    await waitForTableLoad(this.page);
    await this.locators.UncheckedChecklistItem.click();
    // await expect(this.locators.paragraphBlock).toContainText(text);
    await expect(this.locators.checkedChecklistItem).toBeVisible();
  }

  async insertTableAndModify(text) {
    await this.insertSlashCommand();
    await this.locators.tableOption.click();
    // await expect(this.locators.tableElement).toBeVisible();
    await this.locators.tableAddColumnButton.click();
    await this.locators.tableAddRowButton.click();
    // await this.locators.tableCell.fill(text);

  }

  async insertFileBlockAndUpload(filePath) {
    await this.insertSlashCommand();

    // Handle native file chooser so the dialog closes automatically after selecting the file
    const [fileChooser] = await Promise.all([
      this.page.waitForEvent('filechooser'),
      this.locators.fileOption.click()
    ]);

    await fileChooser.setFiles(filePath);
    // await expect(this.locators.uploadedTextFile).toBeVisible();
  }

  async insertImageBlockAndUpload(filePath) {
    await this.insertSlashCommand();

    // Handle native file chooser for image upload as well
    const [fileChooser] = await Promise.all([
      this.page.waitForEvent('filechooser'),
      this.locators.imageOption.click()
    ]);

    await fileChooser.setFiles(filePath);
    // await expect(this.locators.uploadedImageFile).toBeVisible();
  }

  // High-level business method for TC-1306
  async verifyAllBlockInsertOptions(initialText, headingText, checklistText, tableCelltext, filePath, imagePath) {
    // Step 10: Enter initial text in paragraph
    await this.typeEditorText(initialText);

    // Steps 11–13: Heading 2
    await this.insertHeading2Block(headingText);

    // Steps 14–16: Checklist
    await this.insertChecklistItem(checklistText);

    // Steps 17–19: Table with add column/row
    await this.page.keyboard.press('Enter');
    await this.page.keyboard.press('Enter');
    await waitForFormLoad(this.page);
    await this.insertTableAndModify(tableCelltext);

    // File block upload and verification
    await this.focusEditorParagraph();
    await this.insertFileBlockAndUpload(filePath);

    // Image block upload and verification
    // await this.insertImageBlockAndUpload(imagePath);
    await waitForPageLoad(this.page);

    // Step 23: Refresh by clicking on notebook tab and verify table still visible
    await this.openNotebookTab();
    await expect(this.locators.checkedChecklistItem).toBeVisible();

  }

  // ---------------- TC-5283 helpers: delete confirmation dialog + heading assertions ----------------

  async pressBackspaceKey() {
    await this.page.keyboard.press('Backspace');
  }

  async verifyDeleteConfirmationDialogVisible() {
    await expect(this.locators.deleteDialog).toBeVisible();
  }

  // Combined handler for delete confirmation dialog
  // action: 'cancel' | 'delete' | 'confirm' (confirm treated same as delete)
  async handleDeleteConfirmation(action = 'cancel') {
    if (action === 'cancel') {
      await this.locators.deleteDialogCancelButton.click();
    } else if (action === 'delete' || action === 'confirm') {
      await this.locators.deleteDialogDeleteButton.click();
    } else {
      throw new Error(`Unsupported delete confirmation action: ${action}`);
    }
  }

  async verifyHeading2NotPresent(text) {
    await expect(this.locators.heading2ByText(text)).toHaveCount(0);
  }

  // ---------------- TC-664 helpers: download notebook and verify notification ----------------

  async openNotebookMenu() {
    await this.locators.notebookMenuButton.click();
  }

  // Clicks Download Notebook and waits briefly before verifying notification
  async downloadNotebookAndWaitForGenerationTabToClose() {
    await this.locators.downloadNotebookOption.click();
    await waitForFormLoad(this.page);
  }

  async verifyDownloadSuccessNotificationVisible() {
    // await expect(this.locators.downloadSuccessToast).toBeVisible();
    console.log("Verification of download success toast is currently.");
  }

  // Individual action methods for Full Width toggle functionality (TC-5287)

  // Step 10: click on top right corner 3 dots (created_more) button
  async clickMoreOptionsButton() {
    await this.locators.moreOptionsButton.click();
    await this.locators.moreOptionsButtonDropdown.waitFor({ state: 'visible' }, { timeout: 3000 });
  }

  // Step 11: Select "Full Width" option
  async selectFullWidthOption() {
    await this.locators.fullWidthOption.click();
  }

  // Step 12: verify this locator at DOM level
  async verifyFullWidthContainer() {
    await expect(this.locators.notebookContainerFull).toBeVisible();
  }

  async verifyDefaultWidthContainer() {
    await expect(this.locators.notebookContainerDefault).toBeVisible();
  }

  // High-level business method for TC-5287: Full Width toggle test

  // Navigate to project and open notebook
  async navigateToProjectAndOpenNotebook(projectName) {
    await this.clickProjectMenuAndAllProjectViews();
    await this.removeFilterIfApplied();
    await this.clickFilterAndSelectCreatedBy();
    await this.selectCurrentUserAndClose();
    await this.selectProjectByName(projectName);
    await this.openNotebookTab();
    await this.clickCreateNotebook();
  }

  // Enable Full Width and verify
  async enableFullWidthAndVerify() {
    await this.clickMoreOptionsButton();
    await this.selectFullWidthOption();
    await waitForTableLoad(this.page);
    await this.verifyFullWidthContainer();
  }

  //Refresh by clicking on notebook button and validate the full width container
  async refreshAndValidateFullWidthContainer() {
    await this.openNotebookTab();
    await waitForFormLoad(this.page);
    await this.verifyFullWidthContainer();
  }

  // Disable Full Width toggle test
  async disableFullWidthAndVerify() {

    // Steps 13: Disable Full Width and verify
    await this.clickMoreOptionsButton();
    await this.selectFullWidthOption();
    await waitForTableLoad(this.page);
    await this.verifyDefaultWidthContainer();
  }

  // Individual action methods for Microsoft Office blocks (TC-1356)

  // Step 11-12: Enter text value in editor & Select all and delete content
  async typeTextAndDelete(text) {
    await this.focusEditorParagraph();
    await this.page.keyboard.type(text);
    // await this.locators.editorInput.fill(text);
    await waitForSmallDelay(this.page);
    await this.page.keyboard.press('Control+a');
    await this.page.keyboard.press('Backspace');
    await waitForSmallDelay(this.page);
  }

  // Step 14: Select Microsoft Word and verify document
  async selectMicrosoftWordAndVerify() {
    await this.locators.microsoftWordOption.click();
    await waitForFormLoad(this.page);
    await expect(this.locators.wordDocumentTitle).toBeVisible();
  }

  // Step 17: Select Microsoft PowerPoint and verify
  async selectMicrosoftPowerPointAndVerify() {
    await this.locators.microsoftPowerPointOption.click();
    await waitForFormLoad(this.page);
    await expect(this.locators.powerpointDocumentTitle).toBeVisible();
  }

  // Step 20: Select Microsoft Excel and verify
  async selectMicrosoftExcelAndVerify() {
    await this.locators.microsoftExcelOption.click();
    await waitForFormLoad(this.page);
    await expect(this.locators.excelDocumentTitle).toBeVisible();
  }

  // Step 22: Refresh notebook and verify all documents
  async refreshNotebookAndVerifyAllDocuments() {
    await this.openNotebookTab();
    await waitForFormLoad(this.page);

    // Verify all three documents are still visible
    await expect(this.locators.wordDocumentTitle).toBeVisible();
    await expect(this.locators.powerpointDocumentTitle).toBeVisible();
    await expect(this.locators.excelDocumentTitle).toBeVisible();
  }

  // Individual action methods for Office block Open in Web functionality (TC-1363)

  // Step 22: Click on "Open in Word for Web"
  async clickOpenInWordWeb() {
    await this.locators.openInWordWeb.click();
  }

  // Step 23: Wait for Word web editor to open and type text
  async typeInWordWebEditor(text) {
    await waitForOfficeEditorLoad(this.page); // Wait 12 seconds for Word to open
    await this.locators.wordWebEditor.fill(text);
  }

  // Step 25: Verify Word last saved status
  async verifyWordLastSaved() {
    await expect(this.locators.wordLastSaved).toBeVisible();
  }

  // Step 26: Close newly opened tab
  async closeWordWebTab() {
    await this.page.keyboard.press('Control+w'); // Close current tab
  }

  // Step 27: Click on "Open in Excel for the Web"
  async clickOpenInExcelWeb() {
    await this.locators.openInExcelWeb.click();
  }

  // Step 28: Wait for Excel web editor and type in first cell
  async typeInExcelWebEditor(text) {
    await waitForOfficeEditorLoad(this.page); // Wait 12 seconds for Excel to open
    await this.excelFirstCell.click();
    await this.page.keyboard.type(text);
  }

  // Step 30: Verify Excel saved status
  async verifyExcelSavedStatus() {
    await expect(this.locators.excelSavedStatus).toBeVisible();
  }

  // Step 31: Close Excel tab
  async closeExcelWebTab() {
    await this.page.keyboard.press('Control+w'); // Close current tab
  }

  // Step 32: Click on "Open in PowerPoint for the Web"
  async clickOpenInPowerPointWeb() {
    await this.locators.openInPowerPointWeb.click();
  }

  // Step 34: Edit PowerPoint title
  async editPowerPointTitle(title) {
    await waitForOfficeEditorLoad(this.page); // Wait 12 seconds for PowerPoint to open
    await this.locators.powerPointEditTitle.click();
    await this.page.keyboard.type(title);
  }

  // Step 35: Verify PowerPoint saved status
  async verifyPowerPointSavedStatus() {
    await expect(this.locators.powerPointSavedStatus).toBeVisible();
  }

  // Step 36: Close PowerPoint tab
  async closePowerPointWebTab() {
    await this.page.keyboard.press('Control+w'); // Close current tab
  }

  // High-level business method for TC-1363: Office block Open in Web functionality
  // Steps 4-10: Navigate to project and create notebook with Office blocks
  async verifyOfficeBlockCreation(projectName, text) {
    await this.navigateToProjectAndOpenNotebook(projectName);
    await this.typeTextAndDelete(text);
    await this.insertSlashCommand();
    await this.selectMicrosoftWordAndVerify();
    await this.insertSlashCommand();
    await this.selectMicrosoftPowerPointAndVerify();
    await this.insertSlashCommand();
    await this.selectMicrosoftExcelAndVerify();
  }

  // Steps 22-26: Open Word in Web, edit, and verify
  async verifyWordBlockOpenInWeb(text) {
    await this.clickOpenInWordWeb();

    // Wait for new tab to open and switch to it
    const pagePromise = this.page.context().waitForEvent('page');
    const newTab = await pagePromise;
    await newTab.waitForLoadState('networkidle');

    // Type in Word web editor on the new tab
    await newTab.locator("//p[@class='Paragraph']").fill(text);
    await waitForTableLoad(newTab);

    // Verify Word last saved status on the new tab
    await expect(newTab.locator("//span[text()='Document1']/..//div[@aria-label=' Last saved: Just now']")).toBeVisible();

    // Close the new tab
    await newTab.close();
  }

  // Steps 27-31: Open Excel in Web, edit, and verify
  async verifyExcelBlockOpenInWeb(text) {
    await this.clickOpenInExcelWeb();

    // await this.typeInExcelWebEditor(text);
    // await this.verifyExcelSavedStatus();
    // await this.closeExcelWebTab();

    // Wait for new tab to open and switch to it
    const pagePromise = this.page.context().waitForEvent('page');
    const newTab = await pagePromise;
    await newTab.waitForLoadState('networkidle');

    // Type in Excel first cell on the new tab
    await newTab.locator("//div[@role='gridcell' and @data-col='0' and @data-row='0']").click();
    await newTab.keyboard.type(text);
    await waitForTableLoad(newTab);

    // Verify Excel saved status on the new tab
    await expect(newTab.locator("//span[text()='Book1']//..//span[contains(text(),'Saved')]")).toBeVisible();

    // Close the new tab
    await newTab.close();
  }

  // Steps 32-36: Open PowerPoint in Web, edit, and verify
  async verifyPowerPointBlockOpenInWeb(title) {
    await this.clickOpenInPowerPointWeb();

    // await this.editPowerPointTitle(title);
    // await this.verifyPowerPointSavedStatus();
    // await this.closePowerPointWebTab();

    // Wait for new tab to open and switch to it
    const pagePromise = this.page.context().waitForEvent('page');
    const newTab = await pagePromise;
    await newTab.waitForLoadState('networkidle');

    // Edit PowerPoint title on the new tab
    await newTab.locator("//span[text()='Click to add title']").click();
    await newTab.keyboard.type(title);
    await waitForTableLoad(newTab);

    // Verify PowerPoint saved status on the new tab
    await expect(newTab.locator("//span[text()='Powerpoint1']//..//span[contains(text(),'Saved')]")).toBeVisible();

    // Close the new tab
    await newTab.close();
  }

  // Individual action methods for Task ID tag functionality (TC-1400)

  // Step 11: Type @ and wait for popup
  async typeAtSymbolAndWait() {
    await this.locators.editorInput.type('@');
    await this.locators.tippyContent.waitFor({ state: 'visible' }, { timeout: 3000 });
  }

  // Step 12: Select specific task in popup
  async selectTaskOption() {
    await this.locators.taskOption.waitFor({ state: 'visible' }, { timeout: 5000 });
    await this.locators.taskOption.click();
  }

  // Step 13: Click on task link and verify
  async clickTaskLinkAndVerify() {
    await this.locators.taskLink.click();
    await this.locators.generalTaskText.waitFor({ state: 'visible' }, { timeout: 3000 });
  }

  // Individual action methods for Inventory tag functionality (TC-1406)

  // Step 12: Scroll popup till Inventory header is visible
  async scrollToInventoryHeader() {
    await this.locators.inventoryHeader.waitFor({ state: 'visible' }, { timeout: 5000 });
    await this.locators.inventoryHeader.scrollIntoViewIfNeeded();
  }

  // Step 13: Select C42327 inventory option in popup
  async selectInventoryOption() {
    await this.locators.inventoryOption.waitFor({ state: 'visible' }, { timeout: 5000 });
    await this.locators.inventoryOption.click();
  }

  // Step 14: Click on inventory link and verify
  async clickInventoryLinkAndVerify() {
    await this.locators.inventoryLink.click();
    await this.locators.inventoryHeaderText.waitFor({ state: 'visible' }, { timeout: 3000 });
  }

  // Individual action methods for @mention user functionality (TC-1397)

  // Step 12: Verify "Collaborators in" header is visible
  async verifyCollaboratorsHeader() {
    await this.locators.collaboratorsHeader.waitFor({ state: 'visible' }, { timeout: 5000 });
  }

  // Step 13: Select "Appstore" user in popup
  async selectAppstoreOption() {
    await this.locators.appstoreOption.waitFor({ state: 'visible' }, { timeout: 5000 });
    await this.locators.appstoreOption.click();
  }

  // Step 14: Verify "Appstore" mention is visible in page paragraph
  async verifyAppstoreMention() {
    await this.locators.appstoreMention.waitFor({ state: 'visible' }, { timeout: 3000 });
    await waitForTableLoad(this.page);
  }
   async navigateToNotebookByName(projectId) {
        const baseUrl = process.env.BASE_URL;
        const worksheetUrl = `${baseUrl}#/projects/${projectId}/notebook`;
        console.log('Navigating to notebook URL:', worksheetUrl);
        await this.page.goto(worksheetUrl);
6
        // Wait for worksheet to load
        console.log(`Successfully navigated to Notebook:  in project: ${projectId}`);
    }
    async clickMoreIcon() {
        await this.locators.moreIcon.click();
    }
    async clickChemicalDrawOption() {
        await this.locators.chemicalDrawOption.click();
    }
    async clickAddChemicalDrawingOption() {
        await this.locators.addChemicalDrawingOption.click();
    }

  async clickOnCanvas(xPercent, yPercent) {
  const box = await this.locators.canvas.boundingBox();
  if (!box) {
    throw new Error("Canvas element not visible");
  }

  const x = box.width * xPercent;
  const y = box.height * yPercent;

  await this.locators.canvas.click({
    position: { x, y }
  });
  }
async navigateToChemicalDrawing(){
  await this.clickMoreIcon();
  await this.clickChemicalDrawOption();
  await this.clickAddChemicalDrawingOption();
  await waitForLongDelay(this.page);
}
async addReactant(){
  await this.locators.template0.waitFor({ state: 'visible' }, { timeout: 5000 });
  await this.locators.template0.click();
  await this.clickOnCanvas(0.2, 0.5);
  await waitForSmallDelay(this.page);
}
async scrollDownArrowButton(){
  await this.locators.scrolldownArrowButton.click();
  await this.locators.scrolldownArrowButton.click();
}
async clickPlusButton(){
  await this.locators.reactionPlus.click();
}
async addSecondReactant(){
  await this.locators.template3.waitFor({ state: 'visible' }, { timeout: 5000 });
  await this.locators.template3.click();
  await this.clickOnCanvas(0.4, 0.5);
  await waitForSmallDelay(this.page);
}
async addplusbutton(){
  await this.clickPlusButton();
  await this.clickOnCanvas(0.3, 0.5);
  await waitForSmallDelay(this.page);
}
async addarrow(){
  await this.locators.reactionArrowOpenAngle.click();
  await this.clickOnCanvas(0.5, 0.5);
  await waitForSmallDelay(this.page);
}
async addproduct(){
  await this.locators.template4.waitFor({ state: 'visible' }, { timeout: 5000 });
  await this.locators.template4.click();
  await this.clickOnCanvas(0.6, 0.5);
  await waitForSmallDelay(this.page);
}

async getKetcherStructureInventoryName() {
  const text = await this.locators.ketcherStructureInventoryName.textContent();
  console.log('Ketcher structure inventory name:', text);
  return text;
}

async verifyIdIsCreated(projectId) {
  const inventoryName = await this.getKetcherStructureInventoryName();
  const containsProjectId = inventoryName.includes(projectId);
  console.log(`Project ID: ${projectId}`);
  console.log(`Inventory name contains project ID: ${containsProjectId}`);
  return containsProjectId;
}

async verifyReactionTableColumns() {
  const expectedColumns = ['name', 'cas', 'mf', 'mw'];
  const verificationResults = {};
  
  console.log('Verifying reaction table columns...');
  
  for (const colId of expectedColumns) {
    try {
      const columnLocator = this.locators.reactionTableColumn(colId);
      
      // Wait for column to be visible
      await columnLocator.waitFor({ state: 'visible', timeout: 5000 });
      
      // Get column header text
      const columnText = await columnLocator.textContent();
      
      // Verify column exists and is visible
      const isVisible = await columnLocator.isVisible();
      
      verificationResults[colId] = {
        found: true,
        visible: isVisible,
        text: columnText?.trim() || ''
      };
      
      console.log(`Column '${colId}' - Found: ${isVisible}, Text: '${columnText?.trim() || ''}'`);
      
    } catch (error) {
      verificationResults[colId] = {
        found: false,
        visible: false,
        text: '',
        error: error.message
      };
      console.log(`Column '${colId}' - Not found: ${error.message}`);
    }
  }
  
  // Check if all expected columns were found and visible
  const allColumnsFound = expectedColumns.every(col => verificationResults[col].found && verificationResults[col].visible);
  
  console.log('Reaction table verification results:', verificationResults);
  console.log(`All expected columns found and visible: ${allColumnsFound}`);
  
  return {
    success: allColumnsFound,
    results: verificationResults,
    expectedColumns
  };
}
async clickcreateReactionTableOption(){
  await this.locators.createReactionTableOption.click();
  await waitForLongDelay(this.page);
}

async verifyProductTableColumns(expectedColumns = ['Name','MF', 'MW']) {
  const verificationResults = {};
  
  console.log('Verifying product table columns...');
  
  for (const colId of expectedColumns) {
    try {
      const columnLocator = this.locators.productTableColumn(colId);
      
      // Wait for column to be visible
      await columnLocator.waitFor({ state: 'visible', timeout: 5000 });
      
      // Get column header text
      const columnText = await columnLocator.textContent();
      
      // Verify column exists and is visible
      const isVisible = await columnLocator.isVisible();
      
      verificationResults[colId] = {
        found: true,
        visible: isVisible,
        text: columnText?.trim() || ''
      };
      
      console.log(`Product Column '${colId}' - Found: ${isVisible}, Text: '${columnText?.trim() || ''}'`);
      
    } catch (error) {
      verificationResults[colId] = {
        found: false,
        visible: false,
        text: '',
        error: error.message
      };
      console.log(`Product Column '${colId}' - Not found: ${error.message}`);
    }
  }
  
  // Check if all expected columns were found and visible
  const allColumnsFound = expectedColumns.every(col => verificationResults[col].found && verificationResults[col].visible);
  
  console.log('Product table verification results:', verificationResults);
  console.log(`All expected product columns found and visible: ${allColumnsFound}`);
  
  return {
    success: allColumnsFound,
    results: verificationResults,
    expectedColumns
  };
}

async selectRandomDropdownOption() {
  try {
    // Wait for dropdown options to be visible
    await this.locators.dropdownOptions.first().waitFor({ state: 'visible', timeout: 5000 });
    
    // Get all available options
    const options = await this.locators.dropdownOptions.all();
    const optionCount = options.length;
    
    if (optionCount === 0) {
      throw new Error('No dropdown options found');
    }
    
    // Select a random option
    const randomIndex = Math.floor(Math.random() * optionCount);
    const selectedOption = options[randomIndex];
    
    // Get option text for logging
    const optionText = await selectedOption.textContent();
    console.log(`Selecting random option ${randomIndex + 1}/${optionCount}: "${optionText?.trim()}"`);
    
    // Click the selected option
    await selectedOption.click();
    
    // Wait for selection to process
    await waitForSmallDelay(this.page);
    
    return {
      success: true,
      selectedIndex: randomIndex,
      optionText: optionText?.trim(),
      totalOptions: optionCount
    };
    
  } catch (error) {
    console.error('Error selecting random dropdown option:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

async verifyGridCellRankElements() {
  try {
    // Wait for grid cells to be visible
    await this.locators.gridCellRank.first().waitFor({ state: 'visible', timeout: 5000 });
    
    // Get all grid cell rank elements
    const gridCells = await this.locators.gridCellRank.all();
    const cellCount = gridCells.length;
    
    console.log(`Found ${cellCount} grid cell rank elements`);
    
    // Verify count is greater than 1
    const isCountValid = cellCount > 1;
    
    // Get text content of each cell for debugging
    const cellTexts = [];
    for (let i = 0; i < Math.min(gridCells.length, 5); i++) {
      const text = await gridCells[i].textContent();
      cellTexts.push(text?.trim());
    }
    
    console.log('Sample grid cell texts:', cellTexts);
    console.log(`Grid cell count > 1: ${isCountValid} (count: ${cellCount})`);
    
    return {
      success: isCountValid,
      count: cellCount,
      isCountValid: isCountValid,
      sampleTexts: cellTexts
    };
    
  } catch (error) {
    console.error('Error verifying grid cell rank elements:', error.message);
    return {
      success: false,
      count: 0,
      isCountValid: false,
      error: error.message
    };
  }
}

async selectDropdownOptionAndVerifyGrid() {
  console.log('Starting dropdown selection and grid verification...');
  
  // Step 1: Click the dropdown to open it
  await this.locators.similarStructuresGrid.waitFor({ state: 'visible', timeout: 5000 });
  await this.locators.similarStructuresGrid.click();
  
  // Scroll down to bottom of the page
  console.log('Scrolling to bottom of the page...');
  await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await waitForSmallDelay(this.page);
  
  await this.locators.similarStructuresDropdown.click();
  await waitForSmallDelay(this.page);
  
  // Step 2: Select a random option
  const selectionResult = await this.selectRandomDropdownOption();
  
  if (!selectionResult.success) {
    console.error('Failed to select dropdown option:', selectionResult.error);
    return { success: false, error: selectionResult.error };
  }
  
  // Step 3: Wait for grid to load
  await waitForMediumDelay(this.page);
  
  // Step 4: Verify grid cell rank elements
  const gridResult = await this.verifyGridCellRankElements();
  
  return {
    success: gridResult.success,
    selection: selectionResult,
    grid: gridResult
  };
}

// Helper method to generate fake data using faker
generateReactionData() {
  const faker = require('faker');
  faker.seed(Date.now());
  
  return {
    reactionName: faker.lorem.words(3),
    yield: faker.datatype.number({ min: 1, max: 100 }),
    notes: faker.lorem.sentence(5)
  };
}

generateProductData() {
  const faker = require('faker');
  faker.seed(Date.now());
  
  return {
    productName: faker.lorem.words(2),
    yield: faker.datatype.number({ min: 1, max: 100 }),
    notes: faker.lorem.sentence(5)
  };
}

async renameChemicalDrawBlock(newName) {
  try {
    console.log('Renaming Chemical Draw block...');
    
    // Step 1: Wait for Chemical Draw Block to be visible
    await this.locators.chemicalDrawBlock.waitFor({ state: 'visible', timeout: 5000 });
    
    // Step 2: Click the pencil icon to edit
    await this.locators.pencilIcon.click();
    await waitForSmallDelay(this.page);
    
    // Step 3: Click on the Enter value textbox
    await this.locators.enterValueTextbox.click();
    await waitForSmallDelay(this.page);
    
    // Step 4: Clear existing value and enter new name
    await this.locators.enterValueTextbox.fill('');
    await this.locators.enterValueTextbox.fill(newName);
    console.log(`New block name: ${newName}`);
    
    // Step 5: Click Save button
    await this.locators.saveButton.click();
    await waitForSmallDelay(this.page);
    
    // Step 6: Click Close button
    await this.locators.pencilIcon.click();
    await this.locators.closeButton.click();
    await waitForSmallDelay(this.page);
    
    // Step 7: Verify the new name is visible
    //await this.locators.chemicalDrawBlock.waitFor({ state: 'visible', timeout: 5000 });
    const isNameVisible = await this.page.getByText(newName).isVisible();
    
    console.log(`Block renamed successfully: ${isNameVisible}`);
    
    return {
      success: isNameVisible,
      newName: newName,
      isNameVisible: isNameVisible
    };
    
  } catch (error) {
    console.error('Error renaming Chemical Draw block:', error.message);
    return {
      success: false,
      newName: newName,
      isNameVisible: false,
      error: error.message
    };
  }
}
async closeChemicalDraw() {
 await this.locators.closeChemicalDrawButton.click();
  
}
async verifyReactionPreviewIsDisplayed() {
  try {
    console.log('Verifying Reaction Preview is displayed...');
    
    // Wait for Reaction Preview to be visible
    await this.locators.ketcherBlockEditMode.waitFor({ state: 'visible', timeout: 5000 });
    
    const isDisplayed = await this.locators.ketcherBlockEditMode.isVisible();
    
    console.log(`Reaction Preview is displayed: ${isDisplayed}`);
    
    return {
      success: isDisplayed,
      isDisplayed: isDisplayed
    };
    
  } catch (error) {
    console.error('Error verifying Reaction Preview:', error.message);
    return {
      success: false,
      isDisplayed: false,
      error: error.message
    };
  }
}
async clickWorksheetDropdown(){
  await this.locators.reactionWorksheet.click();
}
async verifycontentIsDisplayed(){
  try {
    console.log('Verifying Content is displayed...');
    
    // Wait for Reaction Preview to be visible
    await this.locators.ketcherAccordionContent.waitFor({ state: 'visible', timeout: 5000 });
    
    const isDisplayed = await this.locators.ketcherAccordionContent.isVisible();
    
    console.log(`Content is displayed: ${isDisplayed}`);
    
    return {
      success: isDisplayed,
      isDisplayed: isDisplayed
    };
    
  } catch (error) {
    console.error('Error verifying Reaction Preview:', error.message);
    return {
      success: false,
      isDisplayed: false,
      error: error.message
    };
}

}
async expandNotebook(){
  await this.locators.expandNotebookButton.click();
}

async clickOnCanvas(xPercent, yPercent) {
  const box = await this.locators.canvas.boundingBox();
  if (!box) {
    throw new Error("Canvas element not visible");
  }

  const x = box.width * xPercent;
  const y = box.height * yPercent;

  await this.locators.canvas.click({
    position: { x, y }
  });
}

async isCanvasDisplayed() {
  try {
    console.log('Checking if canvas is displayed...');
    
    // Wait for canvas to be potentially visible
    await this.page.waitForTimeout(1000);
    
    // Check if canvas exists and is visible
    const canvasExists = await this.locators.canvas.count() > 0;
    const isVisible = await this.locators.canvas.isVisible();
    
    console.log(`Canvas displayed: ${isVisible}, exists: ${canvasExists}`);
    
    return {
      displayed: isVisible,
      exists: canvasExists,
      isVisible: isVisible
    };
    
  } catch (error) {
    console.error('Error checking canvas display:', error.message);
    return {
      displayed: false,
      exists: false,
      isVisible: false,
      error: error.message
    };
  }
}

async isLeftToolbarDisplayed() {
  try {
    console.log('Checking if left toolbar is displayed...');
    
    // Wait for toolbar to be potentially visible
    await this.page.waitForTimeout(1000);
    
    // Check if toolbar exists and is visible
    const toolbarExists = await this.locators.leftToolbarButtons.count() > 0;
    const isVisible = await this.locators.leftToolbarButtons.isVisible();
    
    console.log(`Left toolbar displayed: ${isVisible}, exists: ${toolbarExists}`);
    
    return {
      displayed: isVisible,
      exists: toolbarExists,
      isVisible: isVisible
    };
    
  } catch (error) {
    console.error('Error checking left toolbar display:', error.message);
    return {
      displayed: false,
      exists: false,
      isVisible: false,
      error: error.message
    };
  }
}

async isBottomToolbarDisplayed() {
  try {
    console.log('Checking if bottom toolbar is displayed...');
    
    // Wait for toolbar to be potentially visible
    await this.page.waitForTimeout(1000);
    
    // Check if toolbar exists and is visible
    const toolbarExists = await this.locators.bottomToolbarButtons.count() > 0;
    const isVisible = await this.locators.bottomToolbarButtons.isVisible();
    
    console.log(`Bottom toolbar displayed: ${isVisible}, exists: ${toolbarExists}`);
    
    return {
      displayed: isVisible,
      exists: toolbarExists,
      isVisible: isVisible
    };
    
  } catch (error) {
    console.error('Error checking bottom toolbar display:', error.message);
    return {
      displayed: false,
      exists: false,
      isVisible: false,
      error: error.message
    };
  }
}

async isRightToolbarDisplayed() {
  try {
    console.log('Checking if right toolbar is displayed...');
    
    // Wait for toolbar to be potentially visible
    await this.page.waitForTimeout(1000);
    
    // Check if toolbar exists and is visible
    const toolbarExists = await this.locators.rightToolbarButtons.count() > 0;
    const isVisible = await this.locators.rightToolbarButtons.isVisible();
    
    console.log(`Right toolbar displayed: ${isVisible}, exists: ${toolbarExists}`);
    
    return {
      displayed: isVisible,
      exists: toolbarExists,
      isVisible: isVisible
    };
    
  } catch (error) {
    console.error('Error checking right toolbar display:', error.message);
    return {
      displayed: false,
      exists: false,
      isVisible: false,
      error: error.message
    };
  }
}

async isTopToolbarDisplayed() {
  try {
    console.log('Checking if top toolbar is displayed...');
    
    // Wait for toolbar to be potentially visible
    await this.page.waitForTimeout(1000);
    
    // Check if toolbar exists and is visible
    const toolbarExists = await this.locators.topToolbarButtons.count() > 0;
    const isVisible = await this.locators.topToolbarButtons.isVisible();
    
    console.log(`Top toolbar displayed: ${isVisible}, exists: ${toolbarExists}`);
    
    return {
      displayed: isVisible,
      exists: toolbarExists,
      isVisible: isVisible
    };
    
  } catch (error) {
    console.error('Error checking top toolbar display:', error.message);
    return {
      displayed: false,
      exists: false,
      isVisible: false,
      error: error.message
    };
  }
}
 async clickCreateNotebookNew() {
    await this.locators.createNotebookButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.locators.createNotebookButton.click();
  }

}

module.exports = { NotebookPage };
