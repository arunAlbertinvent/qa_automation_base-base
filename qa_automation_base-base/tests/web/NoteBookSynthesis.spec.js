import { expect } from '@playwright/test';
import { test as combinedTest } from '../../fixture/combined.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';
import fs from 'fs';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';
import { ParameterGroupsPage } from '../../pageobjects/pages/ParameterGroupsPage.js';
import { ReportPage } from '../../pageobjects/pages/ReportPage.js';
import { loadEnv } from '../../utils/env.util.js';
import { test as webTest } from '../../fixture/web.fixture.js';
import { waitForSmallDelay, waitForTableLoad, waitForFormLoad, waitForLongDelay, waitForMediumDelay } from '../../utils/wait.util.js';
loadEnv();
updateSpecificDataType('project');
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));
const worksheetTestData = testData.worksheetTestData;
console.log('Project data loaded:', testData.projects);
combinedTest.describe('NoteBook Synthesis Tests', () => {
  combinedTest('TC-7706 Verify Create Table generates Reaction/Product tables and auto-creates formula with chip', { tag: ['@notebooksynthesis', '@regression', '@tc7706'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const notebookPage = basePage.Notebook;
    const { projectId } = apiSetup;
    await notebookPage.navigateToNotebookByName(projectId);
    //await notebookPage.createNotebookWithTitleAndVerify('Automation title');
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.navigateToChemicalDrawing();
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.clickAddChemicalDrawingOption();
    await notebookPage.addReactant();
    await notebookPage.addplusbutton();
    await notebookPage.addSecondReactant();
    await notebookPage.scrollDownArrowButton();
    await notebookPage.clickPlusButton();
    await notebookPage.addarrow();
    await notebookPage.addproduct();
    await notebookPage.clickcreateReactionTableOption();
    const reactionTable = await notebookPage.verifyReactionTableColumns();
    expect(reactionTable.success).toBe(true);
    const productTable = await notebookPage.verifyProductTableColumns();
    expect(productTable.success).toBe(true);
    expect(await notebookPage.verifyIdIsCreated(projectId)).toBe(true);
  });
  combinedTest('TC-7704 Verify Similar Structures and Molecular Attributes section appears and updates', { tag: ['@notebooksynthesis', '@regression', '@tc7704'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const notebookPage = basePage.Notebook;
    const { projectId } = apiSetup;
    await notebookPage.navigateToNotebookByName(projectId);
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.navigateToChemicalDrawing();
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.clickAddChemicalDrawingOption();
    await notebookPage.addReactant();
    await notebookPage.addplusbutton();
    await notebookPage.addSecondReactant();
    await notebookPage.scrollDownArrowButton();
    await notebookPage.clickPlusButton();
    await notebookPage.addarrow();
    await notebookPage.addproduct();
    await notebookPage.clickcreateReactionTableOption();
    const dropdownResult = await notebookPage.selectDropdownOptionAndVerifyGrid();
    expect(dropdownResult.success).toBe(true);
    
  });

  combinedTest('TC-7694 Verify renaming of Chemical Draw block from pencil icon', { tag: ['@notebooksynthesis', '@regression', '@tc7694'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const notebookPage = basePage.Notebook;
    const { projectId } = apiSetup;
    
    // Step 1: Navigate to notebook and setup chemical drawing
    await notebookPage.navigateToNotebookByName(projectId);
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.navigateToChemicalDrawing();
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.clickAddChemicalDrawingOption();
    
    // Step 2: Verify Chemical Draw Block is visible
    await expect(page.getByText('Chemical Draw Block')).toBeVisible();
    
    // Step 3: Rename the Chemical Draw block
    const newName = 'Test 1';
    const renameResult = await notebookPage.renameChemicalDrawBlock(newName);
    
    // Step 4: Verify renaming was successful
    expect(renameResult.success).toBeTruthy();
    expect(renameResult.newName).toBe(newName);
    expect(renameResult.isNameVisible).toBeTruthy();
    
    // Step 5: Verify the new name is visible on the page
    await expect(page.getByText(newName)).toBeVisible();
    
    console.log('✅ TC-7694 PASSED: Chemical Draw block renamed successfully');
  });
combinedTest('TC-7705 Verify closing and reopening the editor preserves the drawing and tables', { tag: ['@notebooksynthesis', '@regression', '@tc7705'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const notebookPage = basePage.Notebook;
    const { projectId } = apiSetup;
    await notebookPage.navigateToNotebookByName(projectId);
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.navigateToChemicalDrawing();
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.clickAddChemicalDrawingOption();
    await notebookPage.addReactant();
    await notebookPage.addplusbutton();
    await notebookPage.addSecondReactant();
    await notebookPage.scrollDownArrowButton();
    await notebookPage.clickPlusButton();
    await notebookPage.addarrow();
    await notebookPage.addproduct();
     await notebookPage.clickcreateReactionTableOption();
     await notebookPage.closeChemicalDraw();
     await notebookPage.verifyReactionPreviewIsDisplayed();
     await notebookPage.clickWorksheetDropdown();
     await notebookPage.verifycontentIsDisplayed();
     await notebookPage.expandNotebook();
     await waitForLongDelay(page);
     const canvasresult = await notebookPage.isCanvasDisplayed();
    expect(canvasresult.displayed).toBe(true);

   });
combinedTest('TC-7693 Verify Chemical Draw block can be inserted and opened from multiple entry points', { tag: ['@notebooksynthesis', '@regression', '@tc7693'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const notebookPage = basePage.Notebook;
    const { projectId } = apiSetup;
    await notebookPage.navigateToNotebookByName(projectId);
    //await notebookPage.createNotebookWithTitleAndVerify('Automation title');
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.navigateToChemicalDrawing();
    await page.reload();
    await waitForSmallDelay(page);
    await notebookPage.clickAddChemicalDrawingOption();
    await notebookPage.addReactant();
    const canvasresult = await notebookPage.isCanvasDisplayed();
    expect(canvasresult.displayed).toBe(true);
    const isLeftToolbarDisplayed = await notebookPage.isLeftToolbarDisplayed();
    expect(isLeftToolbarDisplayed.displayed).toBe(true);
    const isRightToolbarDisplayed = await notebookPage.isRightToolbarDisplayed();
    expect(isRightToolbarDisplayed.displayed).toBe(true);
    const isBottomToolbarDisplayed = await notebookPage.isBottomToolbarDisplayed();
    expect(isBottomToolbarDisplayed.displayed).toBe(true);
    await notebookPage.closeChemicalDraw();
    await waitForSmallDelay(page);
    await notebookPage.clickCreateNotebookNew();
   
  });
  
});
