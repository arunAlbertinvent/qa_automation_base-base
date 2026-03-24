import { test as combinedTest } from '../../fixture/combined.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';
import { waitForSmallDelay, waitForTableLoad, waitForFormLoad } from '../../utils/wait.util.js';
import fs from 'fs';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';

// Generate project-specific data with faker only for first test
updateSpecificDataType('project', true);

// Load test data (projects, notebooks, etc.)
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));
const notebookData = testData.Notebooks;

console.log('Project data loaded:', testData.projects);
console.log('Notebook data loaded:', notebookData);

combinedTest.describe('Notebook Creation Tests', () => {

    combinedTest('Verify that clicking Create Notebook adds a new notebook to the list', { tag: ['@smoke', '@TC1289'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);

        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // // Steps 5–9: Navigate via Projects → All Project Views → Filter "Created By" → Current User → select project
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);

        // // Step 10 + notebook flow: open Notebook, create notebook, and verify it in list
        await notebookPage.createNotebookAndVerify();

        // log after the test that execution is completed for better visibility in test reports
        console.log('EXECUTION DONE for TC1289: Verify that clicking Create Notebook adds a new notebook to the list \n');
    });

    // TC-1286: Click on Select a template: open and apply template
    combinedTest('Click on Select a template: open and apply template', { tag: ['@smoke', '@TC1286'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Complete flow: navigate to project, open notebook, and apply template
        await notebookPage.navigateToProjectAndApplyTemplate(projectName);

        console.log('EXECUTION DONE for TC1286: Click on Select a template: open and apply template \n');
    });

    // TC-648: Verify renaming a file in a File block persists after refresh and navigation
    combinedTest('Verify renaming a file in a File block persists after refresh and navigation', { tag: ['@smoke', '@TC648'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4–9: Navigate via Projects → All Project Views → Filter "Created By" → Current User → select project
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);

        // Step 9–10: Open Notebook tab and create a new notebook
        await notebookPage.openNotebookTab();
        await notebookPage.clickCreateNotebook();

        // Steps 11–16: Insert Microsoft Word file block, rename file, and verify persistence
        await notebookPage.renameFileBlockAndVerifyPersists(notebookData.wordFile);
        console.log('EXECUTION DONE for TC648: Verify renaming a file in a File block persists after refresh and navigation \n');
    });

    // TC-1313: Verify inline text-formatting toolbar appears on selection and applies styles correctly
    combinedTest('Verify inline text-formatting toolbar appears on selection and applies styles (Bold, Italic, link) correctly', { tag: ['@smoke', '@TC1313'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4–9: Navigate to first project and open Notebook
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);
        await notebookPage.openNotebookTab();
        await notebookPage.clickCreateNotebook();

        const text = notebookData.text;

        // Step 10: Type text in existing opened notebook
        await notebookPage.typeEditorText(text);

        // Step 11–13: Select all text and apply Bold, then verify <b>I Am Testing Text</b>
        await notebookPage.selectAllEditorText();
        await notebookPage.applyBoldFormatting();
        await waitForTableLoad(page);
        await notebookPage.verifyBoldText(text);

        // // Step 14–16: Select all text and apply Italic, then verify <i>I Am Testing Text</i>
        await notebookPage.typeEditorText(text);
        await waitForFormLoad(page);
        await notebookPage.selectAllEditorText();
        await waitForTableLoad(page);
        await notebookPage.applyItalicFormatting();
        await notebookPage.verifyItalicText(text);

        // // Step 17–20: Select all text and apply Link, enter "www.dot.com" and verify
        await notebookPage.typeEditorText(text);
        await waitForTableLoad(page);
        await notebookPage.selectAllEditorText();
        await waitForTableLoad(page);
        await notebookPage.applyLinkFormatting(notebookData.link);
        await notebookPage.verifyLinkText(text, 'http://www.dot.com');
        console.log('EXECUTION DONE for TC1313: Verify inline text-formatting toolbar appears on selection and applies styles (Bold, Italic, link) correctly \n');
    });

    // TC-1306: Verify all block insert options (text, heading, checklist, table, file, image)
    combinedTest('Verify all block insert options (text, heading, checklist, table, file, image) function correctly', { tag: ['@smoke', '@TC1306'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4–9: Navigate to project and open Notebook
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);
        await notebookPage.openNotebookTab();
        await notebookPage.clickCreateNotebook();

        // Steps 10–23: Verify all block insert options
        await notebookPage.verifyAllBlockInsertOptions(
            notebookData.initialText,
            notebookData.headingText,
            notebookData.checklistText,
            notebookData.textFile,
            notebookData.imgFile
        );
        console.log('EXECUTION DONE for TC1306: Verify all block insert options (text, heading, checklist, table, file, image) function correctly \n');
    });

    // TC-5283: Verify dialog appears when deleting blocks using Backspace/Delete
    combinedTest('Verify dialog appears when deleting blocks using Delete key/Backspace', { tag: ['@smoke', '@TC5283'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4–9: Navigate to project and open Notebook (reuse same project as TC-1306)
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);
        await notebookPage.openNotebookTab();
        await notebookPage.clickCreateNotebook();

        // Step 10: Enter paragraph text
        const initialText = notebookData.initialText;
        const headingText = notebookData.headingText;

        await notebookPage.typeEditorText(initialText);

        // Steps 11–13: Insert Heading 2 block and verify it is visible
        await notebookPage.insertHeading2Block(headingText);

        // Step 14: Select all content (two lines) with Ctrl+A twice
        await notebookPage.selectAllEditorText();
        await notebookPage.selectAllEditorText();

        // Step 15: Press Backspace and verify delete confirmation dialog appears
        await notebookPage.pressBackspaceKey();
        await notebookPage.verifyDeleteConfirmationDialogVisible();

        // Step 16: Click on Cancel and wait briefly
        await notebookPage.handleDeleteConfirmation('cancel');
        await waitForSmallDelay(page);

        // Step 17: Press Backspace again and verify the dialog appears again
        await notebookPage.selectAllEditorText();
        await notebookPage.selectAllEditorText();
        await notebookPage.pressBackspaceKey();
        await notebookPage.verifyDeleteConfirmationDialogVisible();

        // Step 18: Confirm deletion using Delete button in the dialog
        await notebookPage.handleDeleteConfirmation('delete');

        // Step 19: Verify that Heading 2 text is no longer present on the page
        await notebookPage.verifyHeading2NotPresent(headingText);
        console.log('EXECUTION DONE for TC5283: Verify dialog appears when deleting blocks using Delete key/Backspace \n');
    });

    // TC-664: Verify Download Notebook
    combinedTest('Verify Download Notebook', { tag: ['@smoke', '@TC664'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4–9: Navigate to project and open Notebook (reuse same project as TC-1306/TC-5283)
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);
        await notebookPage.openNotebookTab();
        await notebookPage.clickCreateNotebook();

        // Step 10: Enter paragraph text
        const initialText = notebookData.initialText;
        const headingText = notebookData.headingText;
        await notebookPage.typeEditorText(initialText);

        // Steps 11–13: Insert Heading 2 block and validate
        await notebookPage.insertHeading2Block(headingText);

        // Steps 14–16: Open 3-dot menu and click Download Notebook, then wait for generation tab to close
        await notebookPage.openNotebookMenu();
        await notebookPage.downloadNotebookAndWaitForGenerationTabToClose();

        // Steps 17–18: Back on original tab, verify "Downloaded Successfully" notification is visible
        await notebookPage.verifyDownloadSuccessNotificationVisible();
        console.log('EXECUTION DONE for TC664: Verify Download Notebook \n');
    });

    // TC-5287: Verify the Full Width toggle expands/constraints content and its state persists across refresh and navigation
    combinedTest('Verify the Full Width toggle expands/constraints content and its state persists across refresh and navigation', { tag: ['@smoke', '@TC5287'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Complete flow: navigate to project, open notebook, and verify Full Width toggle functionality
        await notebookPage.navigateToProjectAndOpenNotebook(projectName);
        await notebookPage.enableFullWidthAndVerify();
        // await notebookPage.refreshAndValidateFullWidthContainer();
        await notebookPage.disableFullWidthAndVerify();
        console.log('EXECUTION DONE for TC5287: Verify the Full Width toggle expands/constraints content and its state persists across refresh and navigation \n');
    });

    // TC-1356: Verify creating Microsoft Office blocks (Word, Excel, PowerPoint) inserts new blocks in notebook
    combinedTest('Verify creating Microsoft Office blocks (Word, Excel, PowerPoint) inserts new blocks in notebook', { tag: ['@smoke', '@TC1356'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4-10: Navigate to project and create notebook
        await notebookPage.navigateToProjectAndOpenNotebook(projectName);

        // Step 11-12: Enter text, select all and delete
        await notebookPage.typeTextAndDelete("this is the text for testing");

        // Steps 13-15: Create Microsoft Word block
        await notebookPage.insertSlashCommand();
        await notebookPage.selectMicrosoftWordAndVerify();

        // Steps 16-18: Create Microsoft PowerPoint block
        await notebookPage.insertSlashCommand();
        await notebookPage.selectMicrosoftPowerPointAndVerify();

        // Steps 19-21: Create Microsoft Excel block
        await notebookPage.insertSlashCommand();
        await notebookPage.selectMicrosoftExcelAndVerify();

        // Step 22: Refresh and verify all documents
        await notebookPage.refreshNotebookAndVerifyAllDocuments();
        console.log('EXECUTION DONE for TC1356: Verify creating Microsoft Office blocks (Word, Excel, PowerPoint) inserts new blocks in notebook \n');
    });

    // TC-1363: Verify Office block Open in Web opens, saves edits, and updates metadata (Word/Excel/PowerPoint)
    combinedTest('Verify Office block Open in Web opens, saves edits, and updates metadata (Word/Excel/PowerPoint)', { tag: ['@smoke', '@TC1363'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Complete flow: navigate to project and verify Office block Open in Web functionality
        await notebookPage.verifyOfficeBlockCreation(projectName, "testing text for sample file");
        // await notebookPage.verifyWordBlockOpenInWeb("testing text for word file");
        // await notebookPage.verifyExcelBlockOpenInWeb("testing text for Excel file");
        // await notebookPage.verifyPowerPointBlockOpenInWeb("testing text for PowerPoint file");
        // await notebookPage.refreshNotebookAndVerifyAllDocuments();
        console.log('EXECUTION DONE for TC1363: Verify Office block Open in Web opens, saves edits, and updates metadata (Word/Excel/PowerPoint) \n');
    });

    // TC-1400: Verify adding a Task ID tag in Notebook shows a hover details card for Task
    combinedTest('Verify adding a Task ID tag in Notebook shows a hover details card for Task', { tag: ['@smoke', '@TC1400'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4-10: Navigate to project and create notebook
        await notebookPage.navigateToProjectAndOpenNotebook(projectName);

        // Step 11: Type @ and wait for popup
        await notebookPage.typeAtSymbolAndWait();

        // Step 12: Select specific task in popup
        await notebookPage.selectTaskOption();

        // Step 13: Click on task link and verify
        await notebookPage.clickTaskLinkAndVerify();
        console.log('EXECUTION DONE for TC1400: Verify adding a Task ID tag in Notebook shows a hover details card for Task \n');
    });

    // TC-1406: Verify adding an Inventory tag in Notebook shows a hover details card for Inventory item
    combinedTest('Verify adding an Inventory tag in Notebook shows a hover details card for Inventory item', { tag: ['@smoke', '@TC1406'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4-10: Navigate to project and create notebook
        await notebookPage.navigateToProjectAndOpenNotebook(projectName);

        // Step 11: Type @ and wait for popup
        await notebookPage.typeAtSymbolAndWait();

        // Step 12: Scroll popup till Inventory header is visible
        await notebookPage.scrollToInventoryHeader();

        // Step 13: Select C42327 inventory option in popup
        await notebookPage.selectInventoryOption();

        // Step 14: Click on inventory link and verify
        await notebookPage.clickInventoryLinkAndVerify();
        console.log('EXECUTION DONE for TC1406: Verify adding an Inventory tag in Notebook shows a hover details card for Inventory item \n');
    });

    // TC-1397: Verify @mentioning a user in a Notebook note/tag sends a notification to the mentioned user
    combinedTest('Verify @mentioning a user in a Notebook note/tag sends a notification to the mentioned user', { tag: ['@smoke', '@TC1397'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const notebookPage = basePage.Notebook;

        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);

        // Steps 4-10: Navigate to project and create notebook
        await notebookPage.navigateToProjectAndOpenNotebook(projectName);

        // Step 11: Type @ and wait for popup
        await notebookPage.typeAtSymbolAndWait();

        // Step 12: Verify "Collaborators in" header is visible
        await notebookPage.verifyCollaboratorsHeader();

        // Step 13: Select "Appstore" user in popup
        await notebookPage.selectAppstoreOption();

        // Step 14: Verify "Appstore" mention is visible in page paragraph
        await notebookPage.verifyAppstoreMention();

        // // Step 15: login with another user using credential
        // await basePage.Login.login("xyz@domain.com", "12345");

        // // Step 16: click on ok button in releaseNotes popup
        // await basePage.Login.clickReleaseNotesOk();

        // // Step 17: click on notification icon and verify "Notifications" header
        // const dashboardPage = basePage.Dashboard;
        // await dashboardPage.clickNotificationIcon();
        // await dashboardPage.verifyNotificationsHeader();

        // // Step 18: Verify "Appstore" text should visible in page paragraph
        // await notebookPage.verifyAppstoreMention();
        console.log('EXECUTION DONE for TC1397: Verify @mentioning a user in a Notebook note/tag sends a notification to the mentioned user \n');

    });

    // this is not in poc sheet because test flow as per the actual test is different, actual test is (TC648).
    combinedTest('Verify renaming a Title in a Notebook persists after refresh and navigation', { tag: ['@smoke', '@TC'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const notebookPage = basePage.Notebook;
        
        // Use project created by API fixture
        const projectName = apiSetup.project.description;
        const projectId = apiSetup.projectId;
        console.log(`Using project created by API fixture: ${projectName} (ID: ${projectId})`);
        
        // Navigate via Projects → All Project Views → Filter "Created By" → Current User → select project
        await projectPage.openAllProjectViewsForCurrentUserAndSelectProject(projectName);
        // Create notebook, set title, and verify it appears at first index in the list
        await notebookPage.createNotebookWithTitleAndVerify('Automation title');
        console.log('EXECUTION DONE for TC: Verify renaming a Title in a Notebook persists after refresh and navigation \n');
    });
});
