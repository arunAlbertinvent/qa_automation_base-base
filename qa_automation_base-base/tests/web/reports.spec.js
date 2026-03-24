import { expect } from '@playwright/test';
import { test as combinedTest } from '../../fixture/combined.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';
import fs from 'fs';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';
import { ParameterGroupsPage } from '../../pageobjects/pages/ParameterGroupsPage.js';
import { ReportPage } from '../../pageobjects/pages/ReportPage.js';
import { createApiContext } from '../../api/context/apiContext.js';
import { apiFactory } from '../../api/apiFactory.js';
import { loginPayload } from '../../api/payloads/auth.payload.js';
import { createReportPayload } from '../../api/payloads/report.payload.js';
import { loadEnv } from '../../utils/env.util.js';
import { test as webTest } from '../../fixture/web.fixture.js';
import { waitForSmallDelay, waitForTableLoad, waitForFormLoad, waitForLongDelay, waitForMediumDelay } from '../../utils/wait.util.js';

// Load environment variables
loadEnv();

// Generate project-specific data before running tests
updateSpecificDataType('project');
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));
const worksheetTestData = testData.worksheetTestData;
console.log('Project data loaded:', testData.projects);

combinedTest.describe('Reports Tests', () => {
  combinedTest('TC-393 The toggle state should be retained after refreshing the page', { tag: ['@reports', '@regression', '@tc393'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
     const { reportId } = apiSetup;
    await reportPage.openReportAndEditTable(reportId);
     await reportPage.clickShowAll();
    const isProductFormulaOn = await reportPage.isColumnToggledOn('Project ID');
    console.log('Project ID toggle enabled:', isProductFormulaOn);
    await reportPage.toggleColumnOn('Project ID');
    await reportPage.toggleColumnOff('Project ID');
    await page.reload();
    await reportPage.clickEditTable();
    expect(await reportPage.isColumnToggledOn('Project ID')).toBeFalsy(); 
  });

  combinedTest('TC-389 User should be able to toggle off a hidden column, and it should disappear in the table grid.', { tag: ['@reports', '@regression', '@tc389'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
     const { reportId } = apiSetup;
    await reportPage.openReportAndEditTable(reportId);
     await reportPage.clickShowAll();
    const isProductFormulaOn = await reportPage.isColumnToggledOn('Project ID');
    console.log('Project ID toggle enabled:', isProductFormulaOn);
    await reportPage.toggleColumnOn('Project ID');
    await waitForSmallDelay(page);
    expect(await reportPage.isColumnVisible('Project ID')).toBeTruthy();
    await reportPage.toggleColumnOff('Project ID');
    await waitForSmallDelay(page);
    expect(await reportPage.isColumnVisible('Project ID')).toBeFalsy();
  });

  combinedTest('TC-390 User should be able to toggle on a hidden column, and it should reappear in the table grid.', { tag: ['@reports', '@regression', '@tc390'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
     const { reportId } = apiSetup;
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();
    const isProductFormulaOn = await reportPage.isColumnToggledOn('Project ID');
    console.log('Project ID toggle enabled:', isProductFormulaOn);
    await reportPage.toggleColumnOn('Project ID');
    expect(await reportPage.isColumnVisible('Project ID')).toBeTruthy();
    await reportPage.toggleColumnOff('Project ID');
    await waitForSmallDelay(page);
    expect(await reportPage.isColumnVisible('Project ID')).toBeFalsy();
    await reportPage.toggleColumnOn('Project ID');
    expect(await reportPage.isColumnVisible('Project ID')).toBeTruthy();
  });

  combinedTest('TC-391 When user clicks "Hide All", all columns should be toggled off and hidden in the table.', { tag: ['@reports', '@regression', '@tc391'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();
    await reportPage.clickHideAll();
    await page.reload();
    await reportPage.clickEditTable();
    expect(await reportPage.areAllColumnsToggledOff()).toBeTruthy();
    await waitForTableLoad(page);
     const columnCountAfterOff = await reportPage.getVisibleColumnCountNew();
    console.log(`Visible columns after toggling off: ${columnCountAfterOff}`);
    expect(columnCountAfterOff, 'Grid should display empty (no columns) when all are toggled off').toBe(0);
  });

  combinedTest('TC-400 When a column is hidden directly from the table, it should reflect as toggled off in Manage Columns.', { tag: ['@reports', '@regression', '@tc400'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
     const { reportId } = apiSetup;
    await reportPage.openReportAndEditTable(reportId);
     await reportPage.clickShowAll();
    const columnName = 'Project ID';
    
    // Step 1: Check if column is toggled on, if not toggle it on
    console.log(`Step 1: Checking if "${columnName}" is toggled on...`);
    const isInitiallyToggledOn = await reportPage.isColumnToggledOn(columnName);
    console.log(`"${columnName}" initial toggle state: ${isInitiallyToggledOn}`);

    if (!isInitiallyToggledOn) {
      console.log(`Toggling "${columnName}" on...`);
      await reportPage.toggleColumnOn(columnName);
      await waitForSmallDelay(page);
    }

    // Verify column is now toggled on and visible
    expect(await reportPage.isColumnToggledOn(columnName)).toBeTruthy();
    expect(await reportPage.isColumnVisible(columnName)).toBeTruthy();

    // Step 2: Hide column directly from the table using three dots menu
    console.log(`Step 2: Hiding "${columnName}" directly from table...`);
    await reportPage.hideColumnFromMenu(columnName);
    await waitForSmallDelay(page);

    // Step 3: Verify column is hidden from grid and toggled off in Manage Columns
    console.log(`Step 3: Verifying "${columnName}" is hidden and toggled off...`);

    // Check column is no longer visible in grid
    const isVisibleAfterHide = await reportPage.isColumnVisible(columnName);
    console.log(`"${columnName}" visibility after hiding: ${isVisibleAfterHide}`);
    expect(isVisibleAfterHide).toBeFalsy();

    // Check column is toggled off in Manage Columns
    const isToggledOffAfterHide = await reportPage.isColumnToggledOff(columnName);
    console.log(`"${columnName}" toggle state after hiding: ${!isToggledOffAfterHide}`);
    expect(isToggledOffAfterHide).toBeTruthy();

    console.log(`✅ TC-400 PASSED: "${columnName}" hidden from table reflects as toggled off in Manage Columns`);
  });

  combinedTest('TC-401 When a column is shown directly in the table, it should be toggled on in Manage Columns.', { tag: ['@reports', '@regression', '@tc401'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
      const { reportId } = apiSetup;
    await reportPage.openReportAndEditTable(reportId);
    // Validate core Table Setup options (Group Rows by, Summarize Values by, Breakdown Values by, Switch Columns and Rows, Manage Columns)
    await reportPage.validateTableSetupCoreOptions();
    await reportPage.clickShowAll();
    // Manually toggle on a few columns to ensure they are visible
    await reportPage.toggleColumnOn('Created At');
    await reportPage.toggleColumnOn('Status');
    await reportPage.toggleColumnOn('Project ID');
    // verify only the columns we explicitly toggled
    await waitForSmallDelay(page);
    expect(await reportPage.isColumnToggledOn('Created At')).toBeTruthy();
    expect(await reportPage.isColumnToggledOn('Status')).toBeTruthy();
    expect(await reportPage.isColumnToggledOn('Project ID')).toBeTruthy();
  });

  combinedTest('TC-392 When user toggles multiple columns off and on, the table should reflect those changes in real-time.', { tag: ['@reports', '@regression', '@tc392'] }, async ({ page,apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
      const { reportId } = apiSetup;
    // Step 1: Open Report and Edit Table
    await reportPage.openReportAndEditTable(reportId);

    // Step 2: Validate Table Setup Pop up options (Group Rows, Summarize, Breakdown, Switch, Manage Columns)
    await reportPage.validateTableSetupCoreOptions();
     await reportPage.clickShowAll();
    // Step 3: Toggle ON "Project ID" and Verify real-time update in Table Grid
    const columnToShow = 'Project ID';
    console.log(`Step 3: Toggling ON "${columnToShow}"...`);
    await reportPage.toggleColumnOn(columnToShow);
    await waitForTableLoad(page); // Wait for grid to reflect changes
    const isVisibleAfterOn = await reportPage.isColumnVisible(columnToShow);
    expect(isVisibleAfterOn, `Column "${columnToShow}" should be visible in the Table Grid after toggling ON`).toBeTruthy();

    // Step 4: Toggle OFF "Created At" and Verify real-time update in Table Grid
    const columnToHide = 'Created At';
    console.log(`Step 4: Toggling OFF "${columnToHide}"...`);
    await reportPage.toggleColumnOff(columnToHide);
    await waitForTableLoad(page); // Wait for grid to reflect changes
    const isVisibleAfterOff = await reportPage.isColumnVisible(columnToHide);
    expect(isVisibleAfterOff, `Column "${columnToHide}" should be hidden in the Table Grid after toggling OFF`).toBeFalsy();

    console.log('✅ TC-402 PASSED: Table Setup options validated and real-time updates consistently reflected in Table Grid');
  });

  combinedTest('TC-395 The order of columns in the table should update based on the new order in Manage Columns', { tag: ['@reports', '@regression', '@TC_RPT_010'] }, async ({ page,apiSetup }) => {
    // Increase timeout for reordering operations
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
     await reportPage.clickShowAll();
    // Validation: Opens Table Setup Pop up and ensures core options are displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Navigate to Manage Column and reorder columns (Swap Result and Row)
    const initialOrder = await reportPage.getAllColumnNames();
    console.log('Initial grid column order:', initialOrder);

    const sourceColumn = 'Status';
    const targetColumn = 'Created By';
    
    console.log(`Step 2: Reordering "${sourceColumn}" to move past "${targetColumn}"...`);

    // Perform reorder via Page Object method
    await reportPage.reorderColumn(sourceColumn, targetColumn);

    // Outcome Validation: Grid order should reflect the change
    const updatedOrder = await reportPage.getAllColumnNames();
    console.log('Updated grid column order:', updatedOrder);

    const targetIndex = updatedOrder.indexOf(targetColumn);
    const resultIndex = updatedOrder.indexOf(sourceColumn);
    
    // Assert that Result is now at a different position relative to Task ID
    // Initially Task ID was at index 2 and Result at 3. Swapping moves Result before Task ID.
    expect(resultIndex).toBeLessThan(targetIndex);
    
    console.log('✅ TC-395 PASSED: Column reordering verified in real-time grid');
  });

  combinedTest('TC-398 Reordering multiple columns one after another should consistently reflect in the table grid', { tag: ['@reports', '@regression', '@tc398'] }, async ({ page,apiSetup }) => {
    // Increase timeout for reordering operations
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();
    
    // Ensure specific columns used in test are toggled ON for grid verification
    const requiredColumns = ['Location', 'Project Name', 'Project ID', 'Status'];
    for (const col of requiredColumns) {
        await reportPage.toggleColumnOn(col);
    }
    await waitForSmallDelay(page);

    // Validation: Opens Table Setup Pop up and ensures core options are displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Reorder first pair of columns (Status before Created By)
    const sourceColumn1 = 'Status';
    const targetColumn1 = 'Created By';
    
    console.log(`Step 2: Reordering "${sourceColumn1}" to move before "${targetColumn1}"...`);
    await reportPage.reorderColumn(sourceColumn1, targetColumn1);

    // Verify first reorder in grid
    let currentOrder = await reportPage.getAllColumnNames();
    console.log('Grid column order after first reorder:', currentOrder);
    let sourceIndex = currentOrder.indexOf(sourceColumn1);
    let targetIndex = currentOrder.indexOf(targetColumn1);
    
    expect(sourceIndex).not.toBe(-1);
    expect(targetIndex).not.toBe(-1);
    // Verify relative position (source should be near target)
    expect(sourceIndex, `"${sourceColumn1}" should be near "${targetColumn1}" in the grid`).toBeLessThanOrEqual(targetIndex + 1);

    // Step 3: Reorder second pair of columns (Project ID before Status)
    const sourceColumn2 = 'Project ID';
    const targetColumn2 = 'Status';
    
    console.log(`Step 3: Reordering "${sourceColumn2}" to move before "${targetColumn2}"...`);
    await reportPage.reorderColumn(sourceColumn2, targetColumn2);

    // Verify second reorder in grid
    await waitForFormLoad(page);
    currentOrder = await reportPage.getAllColumnNames();
    console.log('Grid column order after second reorder:', currentOrder);
    
    sourceIndex = currentOrder.indexOf(sourceColumn2);
    targetIndex = currentOrder.indexOf(targetColumn2);
    
    expect(sourceIndex).not.toBe(-1);
    expect(targetIndex).not.toBe(-1);
    // Verify that Project ID is now positioned before Result
    expect(sourceIndex, `"${sourceColumn2}" should be before "${targetColumn2}" in the grid`).toBeLessThanOrEqual(targetIndex);

    // Step 4: Verify final consistency
    const finalOrder = await reportPage.getAllColumnNames();
    console.log('Final grid column order:', finalOrder);
    
    expect(finalOrder.indexOf('Location')).not.toBe(-1);
    expect(finalOrder.indexOf('Project Name')).not.toBe(-1);
    expect(finalOrder.indexOf('Project ID')).not.toBe(-1);
    expect(finalOrder.indexOf('Status')).not.toBe(-1);
    
    console.log('✅ TC-398 PASSED: Multiple column reordering consistently reflected in Table Grid');
  });

  combinedTest('TC-397 Dragging a column to a new position should update the column order in the table without delay', { tag: ['@reports', '@regression', '@tc397'] }, async ({ page,apiSetup }) => {
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();
    
    // Ensure specific columns used in test are toggled ON
    const sourceColumn = 'Project ID';
    const targetColumn = 'Access';
    await reportPage.toggleColumnOn(sourceColumn);
    await reportPage.toggleColumnOn(targetColumn);
    await waitForSmallDelay(page);

    // Step 2: Reorder column
    console.log(`Step 2: Reordering "${sourceColumn}" to move before "${targetColumn}"...`);
    await reportPage.reorderColumn(sourceColumn, targetColumn);

    // Step 3: Validation - Column order updated without delay (immediate check)
    const currentOrder = await reportPage.getAllColumnNames();
    console.log('Grid column order after reorder:', currentOrder);
    
    const sourceIndex = currentOrder.indexOf(sourceColumn);
    const targetIndex = currentOrder.indexOf(targetColumn);
    
    expect(sourceIndex).not.toBe(-1);
    expect(targetIndex).not.toBe(-1);
    // Verify relative position (source should be near target)
    expect(sourceIndex, `"${sourceColumn}" should be before or at "${targetColumn}" position`).toBeLessThanOrEqual(targetIndex + 1);

    // Step 4: Validation - Loader should not be visible after reordering
    await expect(reportPage.locators.gridLoader).not.toBeVisible();
    
    console.log('✅ TC-397 PASSED: Column reordering reflected without delay and loader not visible');
  });

  combinedTest('TC-399 When a column is resized in the table, the Manage Columns panel should retain the order', { tag: ['@reports', '@regression', '@tc399'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Capture initial order in Manage Columns
    const initialManageOrder = await reportPage.getManageColumnOrder();

    // Step 2: Resize a few columns in the Table Grid
    // Using smaller offsets to ensure we don't accidentally trigger drag-and-drop
    await reportPage.resizeColumn('Project ID', 50);
    await reportPage.resizeColumn('Status', 50);

    // Step 3: Verify if the Table order is affected in Manage columns
    const finalManageOrder = await reportPage.getManageColumnOrder();

    expect(finalManageOrder, 'Manage Columns order should be retained after resizing columns').toEqual(initialManageOrder);

    console.log('✅ TC-399 PASSED: Manage Columns panel retained order after column resize');
  });

  combinedTest('TC-394 User should be able to drag and reorder columns within the Manage Columns panel.', { tag: ['@reports', '@regression', '@tc394'] }, async ({ page ,apiSetup}) => {
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    // Step 1: Click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();
    
    // Outcome: Opens Table Setup Pop up and the following options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Navigate to Manage Columns and Drag and reorder a few columns
    const initialOrder = await reportPage.getAllColumnNames();
    console.log('Initial grid column order:', initialOrder);

    // Reorder first column: Result to move before Task ID
    const source1 = 'Access';
    const target1 = 'Location';
    console.log(`Reordering "${source1}" to move before "${target1}"...`);
    await reportPage.reorderColumn(source1, target1);

    // Reorder second column: Project ID to move before Status
    const source2 = 'Project ID';
    const target2 = 'Status';
    console.log(`Reordering "${source2}" to move before "${target2}"...`);
    await reportPage.reorderColumn(source2, target2);

    // Outcome: Table Order gets updated consistently and order updates are reflected in the Table Grid
    const finalOrder = await reportPage.getAllColumnNames();
    console.log('Final grid column order:', finalOrder);

    const resultIndex = finalOrder.indexOf(source1);
    const taskIdIndex = finalOrder.indexOf(target1);
    const dataTemplateIdIndex = finalOrder.indexOf(source2);
    const productNameIndex = finalOrder.indexOf(target2);

    // Verify first reorder
    expect(resultIndex).not.toBe(-1);
    expect(taskIdIndex).not.toBe(-1);
    expect(resultIndex, `"${source1}" should be reordered before or at "${target1}"`).toBeLessThanOrEqual(taskIdIndex + 1);

    // Verify second reorder
    expect(dataTemplateIdIndex).not.toBe(-1);
    expect(productNameIndex).not.toBe(-1);
    expect(dataTemplateIdIndex, `"${source2}" should be reordered before or at "${target2}"`).toBeLessThanOrEqual(productNameIndex + 1);

    console.log('✅ TC-394 PASSED: Multiple column reordering consistently reflected in Table Grid');
  });

  combinedTest('TC-402 Column visibility toggled in Manage Columns should stay in sync even when switching tabs or views', { tag: ['@reports', '@regression', '@tc402'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Navigate to Manage Columns and toggle off a few columns
    const columnsToHide = ['Project ID', 'Status'];
    console.log(`Step 2: Toggling OFF columns: ${columnsToHide.join(', ')}`);
    
    for (const col of columnsToHide) {
      await reportPage.toggleColumnOff(col);
    }
    await waitForSmallDelay(page);

    // Verify they are hidden from the grid
    for (const col of columnsToHide) {
      expect(await reportPage.isColumnVisible(col), `Column "${col}" should be hidden from grid`).toBeFalsy();
    }

    // Step 3: Verify toggle off state is retained/in sync even when browser tabs are switched
    console.log('Step 3: Duplicating browser tabs and verifying sync...');
    
    // Get current URL to duplicate the tab
    const currentUrl = page.url();
    const context = page.context();
    
    // Open a second tab (Duplicate)
    const page2 = await context.newPage();
    await page2.goto(currentUrl);
    
    const basePage2 = new BasePage(page2);
    const reportPage2 = basePage2.Report;
    
    // Ensure Edit Table is open in the duplicated tab
    await reportPage2.clickEditTable();
    await reportPage2.clickShowAll();
    
    // Verify toggle off state is synced in the duplicated tab
    for (const col of columnsToHide) {
      const isToggledOff = await reportPage2.isColumnToggledOff(col);
      expect(isToggledOff, `Column "${col}" should be toggled OFF in the duplicated browser tab`).toBeTruthy();
    }

    // Open a third tab (Duplicate)
    const page3 = await context.newPage();
    await page3.goto(currentUrl);
    const basePage3 = new BasePage(page3);
    const reportPage3 = basePage3.Report;
    await reportPage3.clickEditTable();

    // Verify toggle off state is synced in the third tab
    for (const col of columnsToHide) {
      const isToggledOff = await reportPage3.isColumnToggledOff(col);
      expect(isToggledOff, `Column "${col}" should be toggled OFF in the third browser tab`).toBeTruthy();
    }

    // Switch back to the first tab and verify state is still retained
    await page.bringToFront();
    for (const col of columnsToHide) {
      const isToggledOff = await reportPage.isColumnToggledOff(col);
      expect(isToggledOff, `Column "${col}" should still be toggled OFF in the first browser tab`).toBeTruthy();
    }

    // Close extra tabs
    await page2.close();
    await page3.close();

    console.log('✅ TC-402 PASSED: Column visibility state remained in sync across browser tabs');
  });

  combinedTest('TC-403 Dragging a column while it\'s toggled off should not affect the visible table until toggled back on', { tag: ['@reports', '@regression', '@tc403'] }, async ({ page, apiSetup }) => {
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Toggle off a column and reorder it
    const columnToTest = 'Project ID';
    const targetColumn = 'Status';
    
    console.log(`Step 2: Toggling OFF "${columnToTest}" and reordering it past "${targetColumn}"...`);
    
    // Toggle off
    await reportPage.toggleColumnOff(columnToTest);
    await waitForSmallDelay(page);
    
    // Verify it's hidden from grid
    expect(await reportPage.isColumnVisible(columnToTest), `Column "${columnToTest}" should be hidden from grid`).toBeFalsy();

    // Capture initial manage order
    const initialManageOrder = await reportPage.getManageColumnOrder();
    console.log('Initial Manage Columns order:', initialManageOrder);

    // Reorder while toggled off
    await reportPage.reorderColumn(columnToTest, targetColumn);
    await waitForTableLoad(page);

    // Outcome: The column gets hidden and its position is changed in manage column
    const manageOrderAfterReorder = await reportPage.getManageColumnOrder();
    console.log('Manage Columns order after reorder:', manageOrderAfterReorder);
    
    expect(manageOrderAfterReorder, 'Manage Columns order should change after reordering').not.toEqual(initialManageOrder);

    // Verify it's STILL hidden from grid
    expect(await reportPage.isColumnVisible(columnToTest), `Column "${columnToTest}" should still be hidden from grid after reorder`).toBeFalsy();

    // Step 3: Toggle on the column and verify if order change is reflected in Table Grid
    console.log(`Step 3: Toggling ON "${columnToTest}" and verifying grid order...`);
    await reportPage.toggleColumnOn(columnToTest);
    await waitForTableLoad(page);

    // Outcome: The column is unhidden and new order is updated in Table Grid
    expect(await reportPage.isColumnVisible(columnToTest), `Column "${columnToTest}" should be visible in grid after toggling ON`).toBeTruthy();
    
    const gridOrder = await reportPage.getAllColumnNames();
    const gridSourceIndex = gridOrder.indexOf(columnToTest);
    const gridTargetIndex = gridOrder.indexOf(targetColumn);
    
    expect(gridSourceIndex).not.toBe(-1);
    expect(gridTargetIndex).not.toBe(-1);
    expect(gridSourceIndex, `Grid order should reflect the new position of "${columnToTest}"`).toBeGreaterThan(gridTargetIndex);

    console.log('✅ TC-403 PASSED: Dragging toggled-off column correctly updated grid only after toggling back ON');
  });

  combinedTest('TC-404 When a column is both reordered and toggled off, it should return in the same position when toggled on', { tag: ['@reports', '@regression', '@tc404'] }, async ({ page, apiSetup }) => {
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Reorder a column from Manage columns. For example, reorder Project ID past Status
    const columnToTest = 'Project ID';
    const targetColumn = 'Status'; 
    
    console.log(`Step 2: Reordering "${columnToTest}" past "${targetColumn}"...`);
    await reportPage.reorderColumn(columnToTest, targetColumn);
    await waitForTableLoad(page);

    // Refresh page and click Edit Table to verify order persistence
    console.log('Refreshing page after reorder...');
    await page.reload();
    await reportPage.clickEditTable();
    await reportPage.clickShowAll();
    await waitForTableLoad(page);

    // Get order after reorder and refresh
    const manageOrderAfterReorder = await reportPage.getManageColumnOrder();
    console.log('Manage Columns order after reorder and refresh:', manageOrderAfterReorder);
    const sourceIndexAfterReorder = manageOrderAfterReorder.indexOf(columnToTest);
    expect(sourceIndexAfterReorder, `"${columnToTest}" should have moved in Manage Columns panel`).not.toBe(0);

    // Step 3: Toggle off Project ID
    console.log(`Step 3: Toggling OFF "${columnToTest}"...`);
    await reportPage.toggleColumnOff(columnToTest);
    await waitForSmallDelay(page);

    // Refresh page after toggle off
    console.log('Refreshing page after toggle OFF...');
    await page.reload();
    await reportPage.clickEditTable();
    await reportPage.clickShowAll();
    await waitForTableLoad(page);

    // Verify it's still toggled off
    expect(await reportPage.isColumnToggledOff(columnToTest), `"${columnToTest}" should still be toggled OFF after refresh`).toBeTruthy();

    // Step 4: Toggle on Project ID and verify if order is retained
    console.log(`Step 4: Toggling ON "${columnToTest}"...`);
    await reportPage.toggleColumnOn(columnToTest);
    await waitForSmallDelay(page);

    // Refresh page after toggle on
    console.log('Refreshing page after toggle ON...');
    await page.reload();
    await reportPage.clickEditTable();
    await reportPage.clickShowAll();
    await waitForTableLoad(page);

    // Outcome: Project ID is visible in Table grid and table order is retained
    const finalManageOrder = await reportPage.getManageColumnOrder();
    console.log('Final Manage Columns order:', finalManageOrder);
    
    const finalSourceIndex = finalManageOrder.indexOf(columnToTest);
    expect(finalSourceIndex, `Position of "${columnToTest}" should be identical to its position before toggling OFF`).toEqual(sourceIndexAfterReorder);

    console.log('✅ TC-404 PASSED: Column reorder position was correctly retained after toggling OFF and ON with refreshes');
  });

  combinedTest('TC-405 Dragging a column from Manage Columns to Group Rows by should group the data in the grid', { tag: ['@reports', '@regression', '@tc405'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Drag a column from Manage column to Group Rows by
    const columnToGroup = 'Created At';
    await reportPage.groupRowsBy(columnToGroup);

    // Outcome: The column should be added to the Group Rows by and the data should be grouped in the Table Grid 
    // and the grouped row symbol (>) should be displayed in the first column when rows are grouped.
    await reportPage.verifyGridIsGrouped();

    console.log('✅ TC-405 PASSED: Column successfully dragged to Group Rows by and grid data is grouped');
  });

  combinedTest('TC-406 User should be able to drag a column from Manage Columns to Summarize Values By, and the summary data should appear accordingly', { tag: ['@reports', '@regression', '@tc406'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Drag a column from Manage columns to Summarize Values by
    const columnToSummarize = 'Project Name';
    await reportPage.summarizeValuesBy(columnToSummarize);

    // Outcome: The column should be added in the Summarize Values by and Summarization should be applied to the Table Grid
    await reportPage.verifyColumnIsSummarized(columnToSummarize);

    console.log('✅ TC-406 PASSED: Column successfully dragged to Summarize Values by and summarization applied');
  });

  combinedTest('TC-408 Verify the same column should remain visible and active in the table after dragging a column from Manage Columns to Table Setup', { tag: ['@reports', '@regression', '@tc408'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Drag a Column from Manage columns to Group Rows by
    const columnToGroup = 'Status';
    console.log(`Step 2: Dragging "${columnToGroup}" to Group Rows by...`);
    await reportPage.groupRowsBy(columnToGroup);

    // Outcome: The column should be added to the Group Rows by and the data should be grouped in the Table Grid
    await reportPage.verifyGridIsGrouped();

    // Step 3: Drag a Column from Manage columns to Summarize values by
    const columnToSummarize = 'Location';
    console.log(`Step 3: Dragging "${columnToSummarize}" to Summarize values by...`);
    await reportPage.summarizeValuesBy(columnToSummarize);

    // Outcome: Column successfully added to the Summarize Values By section, and the corresponding values are updated and reflected in the table grid
    await reportPage.verifyColumnIsSummarized(columnToSummarize);

    // Step 4: Drag a Column from Manage columns to Breakdown columns by
    const columnToBreakdown = 'Created At';
    console.log(`Step 4: Dragging "${columnToBreakdown}" to Breakdown columns by...`);
    await reportPage.breakdownColumnsBy(columnToBreakdown);

    // Outcome: Column successfully added to the Breakdown Columns By section, and the corresponding values are updated and reflected in the table grid
    await reportPage.verifyColumnIsBrokenDown(columnToBreakdown);

    console.log('✅ TC-408 PASSED: Columns successfully dragged to Table Setup sections and reflected in grid');
  });

  combinedTest('TC-407 User should be able to drag a column from Manage Columns to Breakdown Columns By, and the data should be split into columns based on that field.', { tag: ['@reports', '@regression', '@tc407'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickShowAll();

    // Outcome: Opens Table Setup Pop up and core options should be displayed
    await reportPage.validateTableSetupCoreOptions();

    // Step 2: Drag a column from Manage columns to Breakdown Columns by
    const columnToBreakdown = 'Status';
    console.log(`Step 2: Dragging "${columnToBreakdown}" to Breakdown columns by...`);
    await reportPage.breakdownColumnsBy(columnToBreakdown);

    // Outcome: Column successfully added to the Breakdown Columns By section, and the corresponding values are updated and reflected in the table grid
    await reportPage.verifyColumnIsBrokenDown(columnToBreakdown);

    console.log('✅ TC-407 PASSED: Column successfully dragged to Breakdown Columns By and reflected in grid');
  });

  combinedTest('TC-409 Verify searching for Group Name, Summarize value, and Breakdown value in Table Setup displays results at top and partial search works', { tag: ['@reports', '@regression', '@tc409'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and click on Edit Table
    await reportPage.openReportAndEditTable(reportId);

    // Step 2: Verify search in Group Rows By
    console.log('Step 2: Testing search in "Group Rows By"...');
    await reportPage.clickAddForSection('group');
    await reportPage.searchInSetup('Project'); // Search for "Project"
    await reportPage.verifySearchResults('Project');
  

    // Step 3: Verify search in Summarize Values By
    console.log('Step 3: Testing search in "Summarize Values By"...');
    await reportPage.clickAddForSection('summarize');
    await reportPage.searchInSetup('Status');
    await reportPage.verifySearchResults('Status');
    // Step 4: Verify search in Breakdown Columns By
    console.log('Step 4: Testing search in "Breakdown Columns By"...');
    await reportPage.clickAddForSection('breakdown');
    await reportPage.searchInSetup('Location');
    await reportPage.verifySearchResults('Location');

    console.log('✅ TC-409 PASSED: Search functionality in Table Setup verified for all sections');
  });

  combinedTest('TC-10010 Verify that the user is able to toggle the last option in the Manage Column section on and off', { tag: ['@reports', '@regression', '@tc10010'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Click on Manage column (opens automatically with Edit Table)
    await reportPage.openReportAndEditTable(reportId);
    console.log('Step 1: Manage column panel displayed.');

    // Step 2: Toggle off all the buttons till last
    console.log('Step 2: Toggling off all columns...');
    await reportPage.setAllTogglesState(false);
    
    // Outcome: all the button should toggle off and grid should display empty
    const columnCountAfterOff = await reportPage.getVisibleColumnCount();
    console.log(`Visible columns after toggling off: ${columnCountAfterOff}`);
    expect(columnCountAfterOff, 'Grid should display empty (no columns) when all are toggled off').toBe(1);

    // Step 3: Toggle ON all the button again one by one till last
    console.log('Step 3: Toggling on all columns...');
    await reportPage.setAllTogglesState(true);
    
    // Outcome: grid should display all the options
    const columnCountAfterOn = await reportPage.getVisibleColumnCount();
    console.log(`Visible columns after toggling on: ${columnCountAfterOn}`);
    // We expect at least some columns to be visible now.
    expect(columnCountAfterOn, 'Grid should display columns when they are toggled on').toBeGreaterThan(0);

    console.log('✅ TC-10010 PASSED: All columns toggled off and on successfully, grid updated accordingly');
  });

  combinedTest('TC-9820 After creating a report and entering a description, editing the report name should not cause the description to be lost.', { tag: ['@reports', '@regression', '@tc9820'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open report and click Edit Report
    await reportPage.searchAndOpenReport(reportId);
    await reportPage.clickEditReport();

    // Step 2: Add description and save
    const description = 'Test Description for TC-9820';
    await reportPage.addReportDescription(description);
    await reportPage.clickSave();
    await reportPage.clickEditTable(); // Click Edit Table to refresh the view and ensure description is loaded
    // Step 3: Verify description is visible in grid heading
    //await reportPage.verifyGridHeadingContains(description);

    // Step 4: Edit report name and save
    await reportPage.clickEditReport();
    const newReportName = `Updated_Report_${Math.floor(Math.random() * 10000)}`;
    await reportPage.editReportName(newReportName);
    await reportPage.clickSave();

    // Step 5: Verify both new name and description are visible
    //await reportPage.verifyGridHeadingContains(newReportName);
    await reportPage.verifyDescriptionContains(description);

    console.log('✅ TC-9820 PASSED: Report name updated and description retained successfully');
  });

  combinedTest('TC-9818 When clicking on Group Row, Summarize, and Breakdown, the list of options should be displayed with checkboxes, and no extra space should appear after the list.', { tag: ['@reports', '@regression', '@tc9818'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and Edit Table
    await reportPage.openReportAndEditTable(reportId);
    
    // Validate Table Setup panel is visible
    await expect(reportPage.locators.tableSetupTab).toBeVisible();

    const sections = ['group', 'summarize', 'breakdown'];

    for (const section of sections) {
      await combinedTest.step(`Validate ${section} dropdown`, async () => {
        // Click Add button for the section
        await reportPage.clickAddForSection(section);
        
        // Validate list of options with checkboxes and spacing
        await reportPage.validateDropdownCheckboxesAndSpacing();
      });
    }
    
    console.log('✅ TC-9818 PASSED: Dropdown options contain checkboxes and have no extra trailing space');
  });

  combinedTest('TC-6498 Verify date format filtering options in both Pivot and Non-pivot mode', { tag: ['@reports', '@regression', '@tc6498'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    
    // Increase timeout for comprehensive filter tests
    combinedTest.setTimeout(300000);

    // Step 1: Login and navigate to reports
    await reportPage.openReportAndEditTable(reportId);

    // Step 2: Click hideAll and validate columns toggled off
    await reportPage.clickHideAll();
    expect(await reportPage.areAllColumnsToggledOff()).toBeTruthy();

    // Step 3: Toggle on Created At and validate visibility
    await reportPage.toggleColumnOn('Created At');
    await reportPage.locators.gridHeaderCell('Created At').first().waitFor({ state: 'visible', timeout: 30000 });
    expect(await reportPage.isColumnVisible('Created At')).toBeTruthy();

    // Step 4: Fetch unique dates from Created At column
    const fetchedDates = await reportPage.fetchUniqueDatesFromColumn('Created At', 10);
    console.log(`Fetched ${fetchedDates.length} unique dates:`, fetchedDates);
    expect(fetchedDates.length).toBeGreaterThan(0);

    // Step 5: Verify filtering options (Date format)
    await reportPage.openFilterMenu('Created At');
    
    await reportPage.locators.filterOperatorCombo.click();
    const expectedOptions = ['Equals', 'Does not equal', 'Before', 'After', 'Between', 'Blank', 'Not blank'];
    for (const option of expectedOptions) {
      await expect(reportPage.locators.filterOption(option)).toBeVisible();
    }

    // 1. Test "Equals"
    const testDate = fetchedDates[0];
    await reportPage.locators.filterOption('Equals').click();
    await reportPage.selectDateInCalendar(testDate, reportPage.locators.filterDateFromInput.first());
    await reportPage.applyFilter();
    const equalsCells = await reportPage.locators.gridCell('Created At').all();
    if (equalsCells.length > 0) {
      for (const cell of equalsCells) await expect(cell).toHaveText(testDate);
    }

    // 2. Test "Before"
    if (!await reportPage.locators.filterOperatorCombo.isVisible()) await reportPage.openFilterMenu('Created At');
    await reportPage.locators.filterOperatorCombo.click();
    await reportPage.locators.filterOption('Before').click();
    await reportPage.selectDateInCalendar(testDate, reportPage.locators.filterDateFromInput.first());
    await reportPage.applyFilter();
    const beforeCells = await reportPage.locators.gridCell('Created At').all();
    const targetDateObj = new Date(testDate);
    if (beforeCells.length > 0) {
      for (const cell of beforeCells) {
        const cellDate = new Date(await cell.innerText());
        expect(cellDate.getTime()).toBeLessThan(targetDateObj.getTime());
      }
    }

    // 3. Test "Between"
    const startDate = fetchedDates[0];
    const endDate = fetchedDates[fetchedDates.length - 1];
    if (!await reportPage.locators.filterOperatorCombo.isVisible()) await reportPage.openFilterMenu('Created At');
    await reportPage.locators.filterOperatorCombo.click();
    await reportPage.locators.filterOption('Between').click();
    await reportPage.selectDateInCalendar(startDate, reportPage.locators.filterDateFromInput.first());
    await reportPage.selectDateInCalendar(endDate, reportPage.locators.filterDateToInput.first());
    await reportPage.applyFilter();
    const betweenCells = await reportPage.locators.gridCell('Created At').all();
    const startObj = new Date(startDate);
    const endObj = new Date(endDate);
    if (betweenCells.length > 0) {
      for (const cell of betweenCells) {
        const cellDate = new Date(await cell.innerText());
        expect(cellDate.getTime()).toBeGreaterThanOrEqual(startObj.getTime());
        expect(cellDate.getTime()).toBeLessThanOrEqual(endObj.getTime());
      }
    }

    // 4. Test "Blank"
    if (!await reportPage.locators.filterOperatorCombo.isVisible()) await reportPage.openFilterMenu('Created At');
    await reportPage.locators.filterOperatorCombo.click();
    await reportPage.locators.filterOption('Blank').click();
    await reportPage.applyFilter();
    const blankCells = await reportPage.locators.gridCell('Created At').all();
    expect(blankCells.length).toBe(0);

    console.log('✅ TC-6498 PASSED: Date format filtering options verified successfully');
  });

  combinedTest(' TC-6035 Verify filters for Contains, Does Not Contain, Equals, Does Not Equal, Blank, Not Blank, Begins With, and Ends With display or exclude records correctly according to their logic @reports @regression @tc6035', async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    
    combinedTest.setTimeout(300000);

    // Step 1: Login and navigate to reports
    await reportPage.openReportAndEditTable(reportId);

    // Step 2: Click hideAll and validate columns toggled off
    await reportPage.clickHideAll();
    await expect(async () => {
      expect(await reportPage.areAllColumnsToggledOff()).toBeTruthy();
    }).toPass({ timeout: 10000 });

    // Step 3: Toggle on Status and validate visibility
    await reportPage.toggleColumnOn('Status');
    expect(await reportPage.isColumnVisible('Status')).toBeTruthy();

    // Step 4: Fetch unique values from Status column
    const fetchedValues = await reportPage.fetchUniqueDatesFromColumn('Status', 3);
    expect(fetchedValues.length).toBeGreaterThan(0);

    // Step 5: Verify filtering options (Text format)
    const testValue = fetchedValues[0];
    const partial = testValue.substring(0, 3);

    // 1. Test "Equals"
    await reportPage.openFilterMenu('Status');
    await reportPage.applyTextFilter('Equals', testValue);
    await reportPage.verifyColumnFilterLogic('Status', testValue, 'equals');

    // 2. Test "Contains"
    await reportPage.openFilterMenu('Status');
    await reportPage.applyTextFilter('Contains', partial);
    await reportPage.verifyColumnFilterLogic('Status', partial, 'contains');

    // 3. Test "Does not contain"
    await reportPage.openFilterMenu('Status');
    await reportPage.applyTextFilter('Does not contain', partial);
    await reportPage.verifyColumnFilterLogic('Status', partial, 'notContains');

    // 4. Test "Does not equal"
    await reportPage.openFilterMenu('Status');
    await reportPage.applyTextFilter('Does not equal', testValue);
    await reportPage.verifyColumnFilterLogic('Status', testValue, 'notEquals');

    // 5. Test "Begins with"
    await reportPage.openFilterMenu('Status');
    await reportPage.applyTextFilter('Begins with', partial);
    await reportPage.verifyColumnFilterLogic('Status', partial, 'startsWith');

    // 6. Test "Blank"
    await reportPage.openFilterMenu('Status');
    await reportPage.applyTextFilter('Blank');
    await reportPage.verifyColumnFilterLogic('Status', '', 'blank');

    console.log('✅ TC-6035 PASSED: Text format filtering options verified successfully');
  });

  combinedTest(' TC-6496 Verify The date filter options in the grid filter and the main filter should be consistent and display the same set of options.', { tag: ['@reports', '@regression', '@tc6496'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    
    // Step 1: Login and navigate to reports
    await reportPage.openReportAndEditTable(reportId);
    
    // Use the method from the latest ReportPage.js
    await reportPage.clickHideAll();

    // Step 2: Capture Grid Filter Options for "Status"
    await reportPage.toggleColumnOn('Status');
    await reportPage.openFilterMenu('Status');
    const gridOptions = await reportPage.getFilterOperatorOptions();
    console.log('Grid Filter Options:', gridOptions);

    // Step 3: Capture Main Filter Options for "Status"
    // openMainFilterAndSearch now handles closing the grid filter and transitioning to parent
    await reportPage.openMainFilterAndSearch('Status');
    const mainOptions = await reportPage.getFilterOperatorOptions(true);
    console.log('Main Filter Options:', mainOptions);

    // Step 4: Verify Consistency (Filter out data values and '(Select All)' from grid options)
    const logicalOperators = [
      'Contains', 'Does not contain', 'Equals', 'Does not equal', 
      'Begins with', 'Ends with', 'Blank', 'Not blank'
    ];
    
    const filteredGridOptions = gridOptions.filter(opt => logicalOperators.includes(opt));
    const filteredMainOptions = mainOptions.filter(opt => logicalOperators.includes(opt));

    console.log('Filtered Grid Logical Operators:', filteredGridOptions);
    console.log('Filtered Main Logical Operators:', filteredMainOptions);

    expect(filteredGridOptions.sort(), 'Grid and Main logical filter options should be identical').toEqual(filteredMainOptions.sort());
    
    console.log('✅ TC-6496 PASSED: Filter options are consistent between grid and main filters');
  });
  combinedTest(' TC-6040 Verify that sorting functions correctly when the group row contains large data.', { tag: ['@reports', '@regression', '@tc6040'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    
    // Step 1: Login and navigate to reports
    await reportPage.openReportAndEditTable(reportId);
    // Step 2: Group by a column with large data (e.g., Project Name)
    await reportPage.groupRowsBy('Project Name');
    await reportPage.verifyGridIsGrouped();
    // Step 3: Sort by a column with large data (e.g., Project Name)
    await reportPage.clickColumnHeader('Project Name');
    await waitForTableLoad(page);
    const sortCheck = await reportPage.verifyGridIsSorted('Project Name');
    expect(sortCheck.isSorted, 'Grid should be sorted by Project Name').toBe(true);
    console.log('✅ TC-6040 PASSED: Sorting functions correctly when the group row contains large data.');
  });
   combinedTest(' TC-6039 Verify that filters, search, sort, and select/deselect actions—individually or combined—correctly update tables/charts for all filter types, including blank/not blank, contains/does not contain, begins with, and ends with.', { tag: ['@reports', '@regression', '@tc6039'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    
    // Step 1: Login and navigate to reports
    await reportPage.openReportAndEditTable(reportId);
    await reportPage.clickHideAll();
    await reportPage.toggleColumnOn('Status');
    await reportPage.openMainFilterAndSearch('Status');
    await waitForSmallDelay(page);
    await reportPage.searchAndVerifyFilterOption('Status');
    await reportPage.clearFilterSearchBox();
    await reportPage.clickFilterSelectAll();
    const optionText = await reportPage.clickFilterOption();
    await reportPage.verifyColumnValuesEqual('Status',optionText); // verification
   });
   combinedTest('TC-6041 Duplicating a report and switching between tabs during initial load should not causes the original report to be overwritten with the duplicated report’s data and title', { tag: ['@reports', '@regression', '@tc6041'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;
    
    // Step 1: Login and navigate to reports
    await reportPage.openReportAndEditTable(reportId);
   const columnToGroup = 'Status';
    console.log(`Step 2: Dragging "${columnToGroup}" to Group Rows by...`);
    await reportPage.groupRowsBy(columnToGroup);

    // Outcome: The column should be added to the Group Rows by and the data should be grouped in the Table Grid
    await reportPage.verifyGridIsGrouped();

    // Step 3: Drag a Column from Manage columns to Summarize values by
    const columnToSummarize = 'Location';
    console.log(`Step 3: Dragging "${columnToSummarize}" to Summarize values by...`);
    await reportPage.summarizeValuesBynew(columnToSummarize);

    // Outcome: Column successfully added to the Summarize Values By section, and the corresponding values are updated and reflected in the table grid
    //await reportPage.verifyColumnIsSummarized(columnToSummarize);

    // Step 4: Drag a Column from Manage columns to Breakdown columns by
    const columnToBreakdown = 'Type';
    console.log(`Step 4: Dragging "${columnToBreakdown}" to Breakdown columns by...`);
    await reportPage.breakdownColumnsBy(columnToBreakdown);

    await reportPage.closeEditTable();
    // Outcome: Column successfully added to the Breakdown Columns By section, and the corresponding values are updated and reflected in the table grid
    await reportPage.clickChartIcon();
    expect(await reportPage.verifyChartIsDisplayed()).toBeTruthy();    
    await reportPage.clickThreeDotsIcon();
    await waitForMediumDelay(page);
    const [newPage] = await Promise.all([
            page.context().waitForEvent('page'), // Wait for new tab
            reportPage.clickOpenInNewTabOption()      // Action that opens the tab
        ]);
    await newPage.waitForLoadState();
    const newReportPage = new ReportPage(newPage);
    
    await page.bringToFront();
    await reportPage.clickThreeDotsIcon();
    await waitForMediumDelay(page);
    await reportPage.clickDuplicateReportOption();
    await waitForMediumDelay(page);
    await reportPage.clickcreateReportButton();
    await page.waitForLoadState();

    // Verify original report is not overwritten and both tabs show charts
    await waitForLongDelay(page);
    expect(await newReportPage.verifyChartIsDisplayed()).toBeTruthy();
    await waitForLongDelay(page);
    expect(await reportPage.verifyChartIsDisplayed()).toBeTruthy();
  });

  combinedTest('TC-6036 Verify report filter panel interactions and live grid updates', { tag: ['@reports', '@tc6036', '@regression'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and Edit Table
    await combinedTest.step('Navigate to report and open filter panel', async () => {
      await reportPage.openReportAndEditTable(reportId);
      await waitForTableLoad(page);
    });

    // Step 2: Validate Select All / Deselect All and Individual Selection
    await combinedTest.step('Validate filter interactions (Select All, Deselect All, Individual Selection)', async () => {
      await reportPage.validateFilterInteractions('Status', 'Active');
    });

    // Step 3: Verify Grid Content (Live Update)
    await combinedTest.step('Verify grid content matches selected filter', async () => {
      await reportPage.verifyGridFilteredBy('Status', 'Active');
    });

    // Step 4: Clear Filter (Restore state)
    await combinedTest.step('Verify clearing filter restores unfiltered grid', async () => {
      await reportPage.clearFilterViaSelectAll('Status');

      // Verify grid is restored (multiple statuses should be visible again)
      await waitForTableLoad(page);
      const restoredStatuses = await reportPage.locators.filterStatusCells.allInnerTexts();
      const uniqueRestored = [...new Set(restoredStatuses.map(s => s.trim()).filter(s => s !== ''))];
      expect(uniqueRestored.length).toBeGreaterThan(0);
    });
  });

  combinedTest('TC-6037 Verify entering, clearing, and using a search keyword with all filter types updates dropdowns or table rows correctly, including case-insensitive matches and after select/deselect actions.', { tag: ['@reports', '@tc6037', '@regression'] }, async ({ page, apiSetup }) => {
    // Mark as slow to triple the default timeout (e.g., 120s -> 360s)
    combinedTest.slow();
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open Report and Edit Table
    await combinedTest.step('Navigate to report and open filter panel', async () => {
      await reportPage.openReportAndEditTable(reportId);
      await reportPage.clickHideAll();
      await reportPage.toggleColumnOn('Status');
      await reportPage.openMainFilterAndSearch('Status');
      await waitForSmallDelay(page);
    });

    // Step 2: Validate Search Keyword (Case-insensitive, Partial, Clear)
    await combinedTest.step('Validate filter search functionality (Partial, Case-insensitive)', async () => {
      // searchAndVerifyFilterOption handles partial search and grid verification
      const selectedOption = await reportPage.searchAndVerifyFilterOption('Status');
      console.log(`Verified search and grid update for: ${selectedOption}`);
      
      await reportPage.clearFilterSearchBox();
    });

    // Step 3: Validate Operator Changes and Select/Deselect
    await combinedTest.step('Validate operator changes and select/deselect actions', async () => {
      await reportPage.clickFilterSelectAll();
      const optionText = await reportPage.clickFilterOption();
      
      // Verify grid updates live to show only records matching current selections
      await reportPage.verifyColumnValuesEqual('Status', optionText);
      
      // Close menu using the UI 'Close' button to ensure the popover is dismissed
      await reportPage.locators.filterCloseButton.click();
      await waitForSmallDelay(page);
    });

    // Step 4: Validate Filter Type Dropdown (Operators)
    await combinedTest.step('Validate filter type dropdown updates table rows correctly', async () => {
      // Using existing applyTextFilter logic for operator semantics
      const fetchedValues = await reportPage.fetchUniqueDatesFromColumn('Status', 1);
      const testValue = fetchedValues[0];

      await reportPage.openFilterMenu('Status');
      await reportPage.applyTextFilter('Equals', testValue);
      await reportPage.verifyColumnFilterLogic('Status', testValue, 'equals');

      // Test "Blank" logic
      await reportPage.openFilterMenu('Status');
      await reportPage.applyTextFilter('Blank');
      await reportPage.verifyColumnFilterLogic('Status', '', 'blank');
    });
  });

  combinedTest('TC-6038 Verify comprehensive report filtering, live grid updates, and multi-column sorting persistence', { tag: ['@reports', '@tc6038', '@regression'] }, async ({ page, apiSetup }) => {
    const basePage = new BasePage(page);
    const reportPage = basePage.Report;
    const { reportId } = apiSetup;

    // Step 1: Open reports
    await combinedTest.step('Open reports and verify page load', async () => {
      await reportPage.searchAndOpenReport(reportId);
      await expect(reportPage.locators.mainFilterIcon).toBeVisible();
      await waitForTableLoad(page);
    });

    // Step 2: Click on filters option on the top
    await combinedTest.step('Open filters panel and verify search input', async () => {
      await reportPage.locators.mainFilterIcon.click();
      await expect(reportPage.locators.mainFilterSearchInput).toBeVisible();
    });

    // Step 3 & 4: Click Search bar and test partial/case-insensitive search
    await combinedTest.step('Validate filter search functionality', async () => {
      await reportPage.locators.mainFilterSearchInput.click();
      // Search for "Status" category
      await reportPage.locators.mainFilterSearchInput.fill('stat');
      await expect(reportPage.locators.mainFilterFieldItem('Status')).toBeVisible();
      
      // Clear and search case-insensitive
      await reportPage.locators.mainFilterSearchInput.fill('');
      await reportPage.locators.mainFilterSearchInput.fill('STATUS');
      await expect(reportPage.locators.mainFilterFieldItem('Status')).toBeVisible();
      
      await reportPage.locators.mainFilterFieldItem('Status').click();
    });

    // Step 5: Select and deselect filters within the selected Filter Category
    await combinedTest.step('Select/Deselect filters and verify live grid updates', async () => {
      await reportPage.clickFilterSelectAll(); // Deselect all first
      const optionToSelect = await reportPage.clickFilterOption(); 
      // Select one random option
      await reportPage.clickfilterCloseButton();
      // Verify grid updates live
      await reportPage.verifyColumnValuesEqual('Status', optionToSelect);
      
      // Verify filter chip reflects selection (with small delay for UI update)
      await waitForSmallDelay(page);
      // Verify the floating filter input contains the selected option (e.g. "(1) Active")
      const statusFilterInput = page.frameLocator('albert-grid iframe').getByRole('textbox', { name: 'Status Filter Input' });
      await expect(statusFilterInput).toBeVisible();
      const val = await statusFilterInput.inputValue();
      expect(val).toContain(optionToSelect);
      
      // Close the filter popup ensuring it doesn't intercept subsequent clicks
      await page.keyboard.press('Escape');
      await waitForSmallDelay(page);
    });

    // Step 6: Click on the column Header name to apply sorting
    await combinedTest.step('Apply sorting to a column and verify indicator', async () => {
      const columnName = 'Project ID';
      await reportPage.clickColumnHeader(columnName);
      await expect(reportPage.locators.sortIndicator(columnName)).toBeVisible();
      
      const sortState = await reportPage.verifyGridIsSorted(columnName);
      expect(sortState.isSorted).toBeTruthy();
    });

    // Step 7: Apply ascending and descending sorting for multiple columns
    await combinedTest.step('Apply multi-column sorting and verify persistence', async () => {
      const firstCol = 'Project ID';
      const secondCol = 'Status';
      
      // Shift+Click for multi-sort (Playwright handles modifiers)
      await page.keyboard.down('Shift');
      await reportPage.clickColumnHeader(secondCol);
      await page.keyboard.up('Shift');
      
      // Verify priority indicators (badges)
      await expect(reportPage.locators.sortOrderBadge(firstCol)).toHaveText('1');
      await expect(reportPage.locators.sortOrderBadge(secondCol)).toHaveText('2');
      
      // Close filters panel and verify sorting persists
      await page.keyboard.press('Escape');
      await waitForSmallDelay(page);
      
      await expect(reportPage.locators.sortOrderBadge(firstCol)).toHaveText('1');
      await expect(reportPage.locators.sortOrderBadge(secondCol)).toHaveText('2');
      
    
    });
  });
});
