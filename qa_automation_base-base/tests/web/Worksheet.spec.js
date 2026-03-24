import { expect } from '@playwright/test';
import { webTest } from '../../fixture/web.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';
import fs from 'fs';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';
import { ParameterGroupsPage } from '../../pageobjects/pages/ParameterGroupsPage.js';
import { test as combinedTest } from '../../fixture/combined.fixture.js';
import { waitForTableLoad, waitForFormLoad, waitForPageLoad } from '../../utils/wait.util.js';

// Generate project-specific data before running tests
updateSpecificDataType('project');
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));
const worksheetTestData = testData.worksheetTestData;
console.log('Project data loaded:', testData.projects);

combinedTest.describe('Worksheet Management', () => {
    combinedTest('Tc-714-Copy to new should copy values in new column including new parameters and deleted parameters value', { tag: ['@worksheet', '@regression', '@tc714'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("1");
        await workSheetPage.clickDoneButton();
        await waitForPageLoad(page);
        const isValueCorrect = await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, "25", "002");
        expect(isValueCorrect).toBeTruthy();
        const strainValueCorrect = await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, "30", "002");
        expect(strainValueCorrect).toBeTruthy();
        await workSheetPage.clickThreeDotsForParameterGroup("PG1");
        await workSheetPage.clickOnExpandSummary();
        const [newPage] = await Promise.all([
            page.context().waitForEvent('page'), // Wait for new tab
            workSheetPage.clickOnPg1Link()       // Action that opens the tab
        ]);
        await newPage.waitForLoadState();
        const parameterGroupsPage = new ParameterGroupsPage(newPage);
        await parameterGroupsPage.clickAddParameterButton();
        await parameterGroupsPage.enterParameterName(worksheetTestData.parameters.equipment.name);
        await parameterGroupsPage.selectParameterFromSearchResults(worksheetTestData.parameters.equipment.name);
        await parameterGroupsPage.clickDoneButton();
        await waitForFormLoad(newPage);
        const isEquipmentPresent = await parameterGroupsPage.isParameterPresent(worksheetTestData.parameters.equipment.name);
        expect(isEquipmentPresent).toBeTruthy();
        await parameterGroupsPage.clickManageParameterButton();
        await parameterGroupsPage.clickDeleteParameterButton(worksheetTestData.parameters.temperature.name);
        await parameterGroupsPage.clickConfirmDeleteInPopUp();
        await waitForFormLoad(newPage);
        await parameterGroupsPage.clickDoneButtonInManageParameter();
        await waitForFormLoad(newPage);
        const isTemperatureDeleted = await parameterGroupsPage.isParameterPresent(worksheetTestData.parameters.temperature.name);
        expect(isTemperatureDeleted).toBeFalsy();
        await page.bringToFront();
        await page.reload();
        await page.waitForLoadState();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        const isRowPresent = await workSheetPage.isRowNamePresent(worksheetTestData.parameters.equipment.name);
        expect(isRowPresent).toBeTruthy();
        const isDeletedRowPresent = await workSheetPage.isRowNamePresent(worksheetTestData.parameters.temperature.name);
        expect(isDeletedRowPresent).toBeTruthy();
        await workSheetPage.selectValueInDynamicCell(worksheetTestData.parameters.equipment.name, worksheetTestData.parameters.equipment.value, '001');
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("1");
        await workSheetPage.clickDoneButton();
        await waitForPageLoad(page);
        await workSheetPage.scrollHorizontalBarToRight();
        const isEquipmentValueCorrect = await workSheetPage.verifyValueInSecondNewColumn(worksheetTestData.parameters.equipment.name, worksheetTestData.parameters.equipment.value);
        expect(isEquipmentValueCorrect).toBeTruthy();
        await workSheetPage.expandRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        const isStrainValueCorrectInSecondColumn = await workSheetPage.verifyValueInSecondNewColumn(worksheetTestData.parameters.strain.name, "30");
        expect(isStrainValueCorrectInSecondColumn).toBeTruthy();
        const isDeletedTempValueCorrectInSecondColumn = await workSheetPage.verifyValueInSecondNewColumn(worksheetTestData.parameters.temperature.name, "25");
        expect(isDeletedTempValueCorrectInSecondColumn).toBeTruthy();
    });
    combinedTest('Tc-737 Verify duplicate sheet pop up for partial PG selection', { tag: ['@Worksheet', '@regression', '@tc737'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("1");
        await workSheetPage.clickDoneButton();
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.weight.name, "5000", '002');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.ice.name, 30, '002');
        await workSheetPage.clickThreeDotsForSheet(worksheetTestData.sheet.name);
        await workSheetPage.clickDuplicateSheetOption();
        await workSheetPage.clickCopyUnpinnedColumnAccordion();
        await workSheetPage.selectProduct1Checkbox();
        await workSheetPage.clickBackToFlowButton();
        await workSheetPage.clickCopyParameterGroupAccordion();
        await workSheetPage.uncheckPg1CheckBox();
        await workSheetPage.clickBackToFlowButton();
        const isLinkedPRGValid = await workSheetPage.isLinkedPRGRowsValidAndTrue();
        expect(isLinkedPRGValid).toBeTruthy();

    });
    combinedTest('Tc-738 Duplicate sheet pop up with no PG added to process grid', { tag: ['@Worksheet', '@regression', '@tc738'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName("Main_Sheet");
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignText();
        await workSheetPage.expandRowIfCollapsed("Process Design");
        const isNoDataMessageCorrect = await workSheetPage.isNoDataMessageCorrect();
        expect(isNoDataMessageCorrect).toBeTruthy();
        await workSheetPage.clickThreeDotsForSheet("Main_Sheet");
        await workSheetPage.clickDuplicateSheetOption();
        const isProcessDesignGridEmpty = await workSheetPage.isProcessDesignGridEmpty();
        expect(isProcessDesignGridEmpty).toBeTruthy();
    });
    combinedTest('Tc-735 When Copy Parameter group from select column is checked in then count of Parameter group should update accordingly', { tag: ['@Worksheet', '@regression', '@tc735'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("1");
        await workSheetPage.clickDoneButton();
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.weight.name, "5000", '002');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.ice.name, 30, '002');
        await workSheetPage.clickThreeDotsForSheet(worksheetTestData.sheet.name);
        await workSheetPage.clickDuplicateSheetOption();
        await workSheetPage.validateSelectionCount("Copy other Parameter Groups", "0 of 4 selected");
        await workSheetPage.validateSelectionCount("Copy Parameter Groups used in selected product columns", "0 of 0 selected");
        await workSheetPage.clickCopyUnpinnedColumnAccordion();
        await workSheetPage.selectProduct1Checkbox();
        await workSheetPage.clickBackToFlowButton();
        await workSheetPage.validateSelectionCount("Copy Parameter Groups used in selected product columns", "2 of 2 selected");
        await workSheetPage.clickCopyParameterGroupAccordion();
        await workSheetPage.clickBackToFlowButton();
        await workSheetPage.validateSelectionCount("Copy other Parameter Groups", "0 of 2 selected");
        await workSheetPage.clickCopyParameterGroupAccordion();
        const isPg1Checked = await workSheetPage.isCheckboxChecked(worksheetTestData.parameterGroups.pg1.name);
        expect(isPg1Checked).toBeTruthy();
        const isPg2Checked = await workSheetPage.isCheckboxChecked(worksheetTestData.parameterGroups.pg2.name);
        expect(isPg2Checked).toBeTruthy();
        const isPg3Checked = await workSheetPage.isCheckboxChecked(worksheetTestData.parameterGroups.pg3.name);
        expect(isPg3Checked).toBeFalsy();
        const isPg4Checked = await workSheetPage.isCheckboxChecked(worksheetTestData.parameterGroups.pg4.name);
        expect(isPg4Checked).toBeFalsy();


    });
    combinedTest('Tc-720 Locked columns should not allow values updates in process grid', { tag: ['@Worksheet', '@regression', '@tc720'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickLockProductOption();
        const hasLockIcon = await workSheetPage.hoverAndCheckLockIcon("Temperature", "001");
        expect(hasLockIcon).toBe(true);
        await workSheetPage.doubleClickCell("Temperature", "001");
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        const isColumnLockedMessageDisplayed = await workSheetPage.isColumnLockedMessageDisplayed("Temperature", "001");
        expect(isColumnLockedMessageDisplayed).toBe(true);
        expect(await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, "25", "001")).toBeTruthy();
        await waitForPageLoad(page);
    });


    combinedTest('Tc-715 Verify copy from existing should copy values in same sheet', { tag: ['@Worksheet', '@regression', '@tc715'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.clickThreeDotsInColoumnHeader();
        await workSheetPage.clickAddProductFormulaColumn();
        await workSheetPage.enterColoumnName("Second Coloumn");
        await page.waitForLoadState();
        await waitForTableLoad(page);
        const formula = await workSheetPage.extractProjectNumberFromUrl("-001");
        console.log("Formula:", formula);
        await workSheetPage.clickThreeDotsForColoumnHeader("2");
        await workSheetPage.clickCopyFromExistingOption();
        await workSheetPage.searchAndSelectProductToCopy(formula);
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, 25, "002");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, 30, "002");
    });


    combinedTest('Tc-717 Copy from existing should not pull PG rows without value in different sheet', { tag: ['@Worksheet', '@regression', '@tc717', '@fails'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await waitForTableLoad(page);
        await workSheetPage.createaSheet("Sheet_002");
        const formula = await workSheetPage.extractProjectNumberFromUrl("-001");
        console.log("Formula:", formula);
        await workSheetPage.clickThreeDotsForColoumnHeader("2");
        await workSheetPage.clickCopyFromExistingOption();
        await workSheetPage.searchAndSelectProductToCopy(formula);
        await workSheetPage.expandParameterGroup1();
        await workSheetPage.expandParameterGroup2();
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, 25, "002");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, 30, "002");
        const isPg3Visible = await workSheetPage.isRowVisible(worksheetTestData.parameterGroups.pg3.name);
        expect(isPg3Visible).toBeFalsy();
        const isPg4Visible = await workSheetPage.isRowVisible(worksheetTestData.parameterGroups.pg4.name);
        expect(isPg4Visible).toBeFalsy();
    });


    combinedTest('Tc-716 Verify copy from existing should copy values in different sheet', { tag: ['@Worksheet', '@regression', '@tc716'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await waitForTableLoad(page);
        await workSheetPage.createaSheet("Sheet_002");
        const formula = await workSheetPage.extractProjectNumberFromUrl("-001");
        console.log("Formula:", formula);
        await workSheetPage.clickThreeDotsForColoumnHeader("2");
        await workSheetPage.clickCopyFromExistingOption();
        await workSheetPage.searchAndSelectProductToCopy(formula);
        await workSheetPage.expandParameterGroup1();
        await workSheetPage.expandParameterGroup2();
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, 25, "002");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, 30, "002");
        await workSheetPage.verifyValueInNewColumn("Viscosity", null, "002");
        await workSheetPage.verifyValueInNewColumn("Raw Materials", null, "002");
        await waitForPageLoad(page);
    });


    combinedTest('Tc-6490 Verify PG row reorder functionality in process grid', { tag: ['@Worksheet', '@regression', '@tc6490'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);

        // Get rows before dragging
        const rowsBefore = await workSheetPage.getAllRowsText();
        console.log("Before drag:", rowsBefore);
        await workSheetPage.dragPG1ToPG4();
        await waitForFormLoad(page);
        await page.reload();
        await waitForFormLoad(page);
        await workSheetPage.clickProductDesignSpan()
        await workSheetPage.expandRowIfCollapsed("Process Design");
        const rowsAfter = await workSheetPage.getAllRowsText();
        console.log("After drag:", rowsAfter);
        expect(rowsBefore).not.toEqual(rowsAfter);

    });


    combinedTest('Tc-718 Verify the sequence of PG rows in process grid when PG rows are pulled via copy from existing', { tag: ['@Worksheet', '@regression', '@tc718'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan()
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.createaSheet("Sheet_002");
        await workSheetPage.clickProductDesignSpan()
        await waitForFormLoad(page);
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.weight.name, "5000", '002');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.ice.name, 30, '002');
        await waitForTableLoad(page);
        const formula = await workSheetPage.extractProjectNumberFromUrl("-001");
        console.log("Formula:", formula);
        await workSheetPage.clickThreeDotsForColoumnHeader("2");
        await workSheetPage.clickCopyFromExistingOption();
        await workSheetPage.searchAndSelectProductToCopy(formula);
        await workSheetPage.clickProductDesignSpan()
        // Validate PG order: PG3, PG4, PG1, PG2 should be in sequence
        const pgIndices = await workSheetPage.getPGIndices(['PG3', 'PG4', 'PG1', 'PG2']);

        // Validate the order
        expect(pgIndices['PG3']).toBeLessThan(pgIndices['PG4'], "PG3 should come before PG4");
        expect(pgIndices['PG4']).toBeLessThan(pgIndices['PG1'], "PG4 should come before PG1");
        expect(pgIndices['PG1']).toBeLessThan(pgIndices['PG2'], "PG1 should come before PG2");

    });


    combinedTest('Tc-725 Hide/Unhide should retain values provided in parameters', { tag: ['@Worksheet', '@regression', '@tc725'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.weight.name, "5000", '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.ice.name, 30, '001');
        await workSheetPage.clickThreeDotsForColoumnHeader("1");
        await workSheetPage.clickHideColoumnOption();
        await waitForFormLoad(page);
        // Validate column header is displayed
        const isColumnDisplayed = await workSheetPage.isColumnHeaderDisplayed(1);
        expect(isColumnDisplayed).toBe(false, "Column header 1 should not be displayed");
        await workSheetPage.clickManageColoumnIcon();
        await workSheetPage.clickonToggleInManageColoumn();
        await waitForTableLoad(page);
        const isColumnDisplayedAfterToggling = await workSheetPage.isColumnHeaderDisplayed(1);
        expect(isColumnDisplayedAfterToggling).toBe(true, "Column header 1 should not be displayed");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, "25", "001");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, "30", "001");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.weight.name, "5000", "001");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.ice.name, "30", "001");

    });


    combinedTest('Tc-6474 Verify user is able to add PG from + button and 3 dot against PG rows in process grid', { tag: ['@Worksheet', '@regression', '@tc6474'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);

        await workSheetPage.dismissPopup();
        await waitForFormLoad(page);

        // Verify parameter groups are present
        const isPG1Present = await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg1.name);
        const isPG2Present = await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg2.name);
        expect(isPG1Present).toBeTruthy();
        expect(isPG2Present).toBeTruthy();
        await workSheetPage.clickThreeDotsForParameterGroup("PG1");
        await workSheetPage.clickAddParameterRowButton();
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.dismissPopup();
        const isPG3Present = await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg3.name);
        await waitForTableLoad(page);
        const isPG4Present = await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg4.name);
        expect(isPG3Present).toBeTruthy();
        expect(isPG4Present).toBeTruthy();

    });


    combinedTest('Tc-6476 User should be able to add PG when process grid is collapsed and should automatically expand the grid then', { tag: ['@Worksheet', '@regression', '@tc6476'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        expect(await workSheetPage.isRowCollapsed('Process Design')).toBeTruthy();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.dismissPopup();
        expect(await workSheetPage.isRowCollapsed('Process Design')).toBeFalsy();
    });


    combinedTest('Tc-6491 Verify user is able to create a new sheet', { tag: ['@Worksheet', '@regression', '@tc6491'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await waitForFormLoad(page);
        const isSuccess = await workSheetPage.verifyWorksheetCreationSuccessMessage();
        expect(isSuccess).toBeTruthy();
    });

    combinedTest('Tc-719 Verify pulling duplicate PG rows from other sheet via copy from existing (Performing CFE multiple times with same PG but different values)', { tag: ['@Worksheet', '@regression', '@tc719'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await waitForTableLoad(page);
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);

        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);

        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await waitForTableLoad(page);
        await workSheetPage.createaSheet("Sheet_002");
        const formula = await workSheetPage.extractProjectNumberFromUrl("-001");
        console.log("Formula:", formula);
        await workSheetPage.clickThreeDotsForColoumnHeader("2");
        await workSheetPage.clickCopyFromExistingOption();
        await workSheetPage.searchAndSelectProductToCopy(formula);
        await workSheetPage.expandParameterGroup1();
        await workSheetPage.expandParameterGroup2();
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, 25, "002");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, 30, "002");
        await workSheetPage.verifyValueInNewColumn("Viscosity", null, "002");
        await workSheetPage.verifyValueInNewColumn("Raw Materials", null, "002");
        await workSheetPage.clickOnSheet(worksheetTestData.sheet.name);
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 50, '001');
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 70, '001');
        await waitForTableLoad(page);
        await workSheetPage.clickOnSheet("Sheet_002");
        await workSheetPage.clickThreeDotsForColoumnHeader("2");
        await workSheetPage.clickCopyFromExistingOption();
        await workSheetPage.searchAndSelectProductToCopy(formula);
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, 50, "002");
        await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, 70, "002");
    });


    combinedTest('Tc-6492 Verify user is able to create a product column', { tag: ['@Worksheet', '@regression', '@tc6492'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;

        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.clickThreeDotsInColoumnHeader();
        await workSheetPage.clickAddProductFormulaColumn();
        await workSheetPage.enterColoumnName("Second Coloumn");
        await page.waitForLoadState();
        await waitForTableLoad(page);
        await workSheetPage.clickProductDesignSpan();
    });


    combinedTest('Tc-9274 Verify OR returns TRUE if at least one condition is TRUE in Column', { tag: ['@Worksheet', '@regression', '@tc9274'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(10);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("3");
        await workSheetPage.clickDoneButton();
        await waitForTableLoad(page);
        const formula = worksheetTestData.tc9274.formula.formula1;
        const blankRow1Values = worksheetTestData.tc9274.blankRow1Values;
        const blankRow2Values = worksheetTestData.tc9274.blankRow2Values;
        const blankRow3Values = worksheetTestData.tc9274.blankRow3Values;
        const blankRow4Values = worksheetTestData.tc9274.blankRow4Values;
        const blankRow5Values = worksheetTestData.tc9274.blankRow5Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 01", blankRow1Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", blankRow2Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", blankRow3Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", blankRow4Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", blankRow5Values, "004");
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", formula, "001");
        await waitForTableLoad(page);
        await workSheetPage.dragFillHandleNew("Blank Row 02", "001", "Blank Row 05");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 02", "true", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 03", "true", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 04", "false", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 05", "true", "001")).toBeTruthy();

    });


    combinedTest('Tc-539 Verify SUMPRODUCT multiplies corresponding values and returns the total sum', { tag: ['@Worksheet', '@regression', '@tc539'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(10);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("3");
        await workSheetPage.clickDoneButton();
        await waitForTableLoad(page);
        const formula = worksheetTestData.tc539.formula.formula1;
        const blankRow1Values = worksheetTestData.tc539.blankRow1Values;
        const blankRow2Values = worksheetTestData.tc539.blankRow2Values;
        const blankRow3Values = worksheetTestData.tc539.blankRow3Values;
        const blankRow4Values = worksheetTestData.tc539.blankRow4Values;
        const blankRow5Values = worksheetTestData.tc539.blankRow5Values;
        const blankRow6Values = worksheetTestData.tc539.blankRow6Values;
        const blankRow7Values = worksheetTestData.tc539.blankRow7Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 01", blankRow1Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", blankRow2Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", blankRow3Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", blankRow4Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", blankRow5Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 06", blankRow6Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 07", blankRow7Values, "004");
        await workSheetPage.fillValueInDynamicCell("Blank Row 09", formula, "001");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 09", "189.5", "001")).toBeTruthy();
    });


    combinedTest('Tc-6494 Validating a complex CONCATENATE formula combining text, formatted dates, and formatted numeric values.', { tag: ['@Worksheet', '@regression', '@tc6494'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(3);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("3");
        await workSheetPage.clickDoneButton();
        await waitForTableLoad(page);
        const blankRow2Values = worksheetTestData.tc6494.blankRow2Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", blankRow2Values, "004");
        const formulaText = worksheetTestData.tc6494.formula;
        await workSheetPage.fillValueInDynamicCell("Blank Row 03", formulaText, "001");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 03", "Customer: John Smith | Value: 34.6 | Total: $9877,##0", "001")).toBeTruthy();
    });


    combinedTest('Tc-560 Verify SUMIF calculates the sum of cells in Column F based on criteria in Column', { tag: ['@Worksheet', '@regression', '@tc560'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(10);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("2");
        await workSheetPage.clickDoneButton();
        await waitForTableLoad(page);
        const blankRow1Values = worksheetTestData.tc560.blankRow1Values;
        const blankRow2Values = worksheetTestData.tc560.blankRow2Values;
        const blankRow3Values = worksheetTestData.tc560.blankRow3Values;
        const blankRow4Values = worksheetTestData.tc560.blankRow4Values;
        const blankRow5Values = worksheetTestData.tc560.blankRow5Values;
        const blankRow6Values = worksheetTestData.tc560.blankRow6Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 01", blankRow1Values, "003");
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", blankRow2Values, "003");
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", blankRow3Values, "003");
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", blankRow4Values, "003");
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", blankRow5Values, "003");
        await workSheetPage.fillColumnValuesForRow("Blank Row 06", blankRow6Values, "003");
        const sumIfFormulaforApple = worksheetTestData.tc560.formula.formula1;
        await workSheetPage.fillValueInDynamicCell("Blank Row 07", sumIfFormulaforApple, "001");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 07", "30", "001")).toBeTruthy();
        const sumIfFormulaforOrange = worksheetTestData.tc560.formula.formula2;
        await workSheetPage.fillValueInDynamicCell("Blank Row 08", sumIfFormulaforOrange, "001");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 08", "25", "001")).toBeTruthy();
        const sumIFFormulaForGrapes = worksheetTestData.tc560.formula.formula3;
        await workSheetPage.fillValueInDynamicCell("Blank Row 09", sumIFFormulaForGrapes, "001");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 09", "0", "001")).toBeTruthy();
    });


    combinedTest('Tc-6495 Validating an advanced complex SUM formula combining multiple ranges, conditional sums, and nested arithmetic operations.', { tag: ['@Worksheet', '@regression', '@tc6495'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(10);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("5");
        await workSheetPage.clickDoneButton();
        await waitForPageLoad(page);
        
        // Get JWT token using helper function from authUtils.js
        const { getJwtToken } = require('../api/authUtils.js');
        const token = await getJwtToken(page.request);
        
        console.log('JWT token obtained successfully');
        
        // Resize all columns to 70px
        await workSheetPage.resizeAllColumnsInWKS(projectId, token, 70);
        await page.reload();
        await waitForTableLoad(page);

        const row2values = testData.worksheetTestData.tc6495.blankRow2Values
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", row2values, "006");
        const row3values = testData.worksheetTestData.tc6495.blankRow3Values
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", row3values, "006");
        const row4values = testData.worksheetTestData.tc6495.blankRow4Values
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", row4values, "006");
        const row5values = testData.worksheetTestData.tc6495.blankRow5Values
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", row5values, "006");
        const formula = testData.worksheetTestData.tc6495.formula
        await workSheetPage.fillValueInDynamicCell("Blank Row 06", formula.sum, "006");
        await waitForPageLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 06", "233.6", "006")).toBeTruthy();
    });

    combinedTest('Tc-538 Verify ISBLANK returns TRUE for a blank cell in Column', { tag: ['@Worksheet', '@regression', '@tc538'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(5);
        await workSheetPage.dismissPopup();
        await waitForFormLoad(page);
        await workSheetPage.fillValueInDynamicCell("Blank Row 01", "Amount", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", "", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 03", "100", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 05", "=ISBLANK(E2)", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", "", "001");
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 05", "true", "001")).toBeTruthy();
    });


    combinedTest('Tc-534 Verify ROUND function rounds numeric values to specified decimal places correctly', { tag: ['@Worksheet', '@regression', '@tc534'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(7);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("4");
        await workSheetPage.clickDoneButton();
        await waitForPageLoad(page);
        const row1values = testData.worksheetTestData.tc534.blankRow1Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 01", row1values, "005");
        const row2values = testData.worksheetTestData.tc534.blankRow2Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", row2values, "005");
        const row3values = testData.worksheetTestData.tc534.blankRow3Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", row3values, "005");
        const row4values = testData.worksheetTestData.tc534.blankRow4Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", row4values, "005");
        const row5values = testData.worksheetTestData.tc534.blankRow5Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", row5values, "005");
        const row6values = testData.worksheetTestData.tc534.blankRow6Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 06", row6values, "005");
        const row7values = testData.worksheetTestData.tc534.blankRow7Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 07", row7values, "005");
        const formula = testData.worksheetTestData.tc534.formula;
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", formula.round, "002");
        await waitForTableLoad(page);
        await workSheetPage.dragFillHandleNew("Blank Row 02", "002", "Blank Row 07");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 02", "12.35", "002")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 03", "45.7", "002")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 04", "9.99", "002")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 05", "100.556", "002")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 06", "7.44", "002")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 07", "4", "002")).toBeTruthy();

    });


    combinedTest('Tc-526 Verify AND returns TRUE only if all conditions are TRUE in Column', { tag: ['@Worksheet', '@regression', '@tc526'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(10);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("3");
        await workSheetPage.clickDoneButton();
        await waitForTableLoad(page);
        const row1values = testData.worksheetTestData.tc526.blankRow1Values;
        const row2values = testData.worksheetTestData.tc526.blankRow2Values;
        const row3values = testData.worksheetTestData.tc526.blankRow3Values;
        const row4values = testData.worksheetTestData.tc526.blankRow4Values;
        const row5values = testData.worksheetTestData.tc526.blankRow5Values;
        const formula = testData.worksheetTestData.tc526.formula;
        await workSheetPage.fillColumnValuesForRow("Blank Row 01", row1values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", row2values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", row3values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", row4values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", row5values, "004");
        await workSheetPage.fillValueInDynamicCell("Blank Row 01", formula.formula1, "001");
        await waitForTableLoad(page);
        await workSheetPage.dragFillHandleNew("Blank Row 01", "001", "Blank Row 05");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 01", "true", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 02", "false", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 03", "true", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 04", "false", "001")).toBeTruthy();

    });


    combinedTest('Tc-520 Verify AVERAGE calculation for numeric values in Column E', { tag: ['@Worksheet', '@regression', '@tc538'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(6);
        await workSheetPage.dismissPopup();
        await waitForTableLoad(page);
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", "10", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 03", "20", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 04", "30", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 05", "40", "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 06", "=AVERAGE(E2:E5)", "001");
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 06", "25", "001")).toBeTruthy();
    });

   
    combinedTest('Tc-521 Verify nested IF evaluates multiple conditions and returns correct grade based on total score', { tag: ['@Worksheet', '@regression', '@tc521'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        await waitForTableLoad(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(7);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("6");
        await workSheetPage.clickDoneButton();
        await waitForPageLoad(page);
        const row1values = testData.worksheetTestData.tc521.blankRow1Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 01", row1values, "007");
        const row2values = testData.worksheetTestData.tc521.blankRow2Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", row2values, "007");
        const row3values = testData.worksheetTestData.tc521.blankRow3Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", row3values, "007");
        const row4values = testData.worksheetTestData.tc521.blankRow4Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", row4values, "007");
        const row5values = testData.worksheetTestData.tc521.blankRow5Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", row5values, "007");
        const row6values = testData.worksheetTestData.tc521.blankRow6Values;
        await workSheetPage.fillColumnValuesForRow("Blank Row 06", row6values, "007");
        const formula01 = testData.worksheetTestData.tc521.formula.formula1;
        const formula02 = testData.worksheetTestData.tc521.formula.formula2;
        const formula03 = testData.worksheetTestData.tc521.formula.formula3;
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", formula01, "003");
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", formula02, "002");
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", formula03, "001");
        await waitForTableLoad(page);
        await workSheetPage.dragFillHandleNew("Blank Row 02", "003", "Blank Row 07");
        await workSheetPage.dragFillHandleNew("Blank Row 02", "002", "Blank Row 07");
        await workSheetPage.dragFillHandleNew("Blank Row 02", "001", "Blank Row 07");
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 02", "B", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 03", "C", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 04", "A", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 05", "D", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 06", "B", "001")).toBeTruthy();
    });


    combinedTest('Tc-1776-Remove PG rows with and without values', { tag: ['@worksheet', '@regression', '@tc1776'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await waitForTableLoad(page);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsForParameterGroup("PG1");
        await workSheetPage.removeRow();
        await waitForTableLoad(page);
        const isPG1Present = await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg1.name);
        expect(isPG1Present).toBeFalsy();
        await workSheetPage.clickThreeDotsForParameterGroup("PG3");
        await workSheetPage.removeRow();
        await waitForTableLoad(page);
        expect(await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg3.name)).toBeFalsy();
    });


    combinedTest('Tc-729-Focus should return only PG with value against parameters', { tag: ['@worksheet', '@regression', '@tc729'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const projectPage = basePage.Project;
        const workSheetPage = basePage.WorkSheet;
        const pgPage = basePage.ParameterGroups;
        await pgPage.navigateToParameterGroups();
        await pgPage.searchAndSelectPG1();
        await pgPage.deleteParameterIfPresent("Equipment");
        await pgPage.addParameterIfNotPresent("Temperature");
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickAddInProcessDesign();
        await workSheetPage.clickAddParameterRowButton();
        await workSheetPage.searchAndSelectParameterGroup1(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.searchAndSelectParameterGroup2(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.searchAndSelectParameterGroup3(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.searchAndSelectParameterGroup4(worksheetTestData.parameterGroups.pg4.name);
        await workSheetPage.expandRowIfCollapsed("Process Design");
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg1.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg2.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        await waitForFormLoad(page);
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("1");
        await workSheetPage.clickDoneButton();
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.temperature.name, 25, '001');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.strain.name, 30, '001');
        await waitForTableLoad(page);
        const isValueCorrect = await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.temperature.name, "25", "001");
        expect(isValueCorrect).toBeTruthy();
        const strainValueCorrect = await workSheetPage.verifyValueInNewColumn(worksheetTestData.parameters.strain.name, "30", "001");
        expect(strainValueCorrect).toBeTruthy();
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.weight.name, "5000", '002');
        await workSheetPage.fillValueInDynamicCell(worksheetTestData.parameters.ice.name, 30, '002');
        await workSheetPage.clickonFocusViewForAColoumn("001");
        await waitForTableLoad(page);
        expect(await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg3.name)).toBeFalsy();
        expect(await workSheetPage.isParameterGroupPresent(worksheetTestData.parameterGroups.pg4.name)).toBeFalsy();
        expect(await workSheetPage.isRowNamePresent(worksheetTestData.parameters.equipment.name)).toBeFalsy();
        expect(await workSheetPage.isRowNamePresent(worksheetTestData.parameters.rawMaterial.name)).toBeFalsy();
        expect(await workSheetPage.isRowNamePresent(worksheetTestData.parameters.strain.name)).toBeTruthy();
        expect(await workSheetPage.isRowNamePresent(worksheetTestData.parameters.temperature.name)).toBeTruthy();
        await workSheetPage.clickonFocusViewForAColoumn("002");
        await waitForTableLoad(page);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg3.name);
        await workSheetPage.expandParameterRowIfCollapsed(worksheetTestData.parameterGroups.pg4.name);
        expect(await workSheetPage.isRowNamePresent(worksheetTestData.parameters.weight.name)).toBeTruthy();
        expect(await workSheetPage.isRowNamePresent(worksheetTestData.parameters.ice.name)).toBeTruthy();
    });
    combinedTest('Tc-6493 Validating conditional SUMIFS and AVERAGEIFS calculations using data in columns E, F, and G.', { tag: ['@Worksheet', '@regression', '@tc6493'] }, async ({ page, apiSetup }) => {
        const basePage = new BasePage(page);
        const workSheetPage = basePage.WorkSheet;
        const { projectId } = apiSetup;
        await workSheetPage.navigateToWorksheetByName(projectId);
        await workSheetPage.clickCreateEmptySheetButton();
        await workSheetPage.enterSheetName(worksheetTestData.sheet.name);
        await workSheetPage.clickCreateSheetButton();
        await workSheetPage.clickProductDesignSpan();
        await workSheetPage.addMultipleBlankRows(11);
        await workSheetPage.dismissPopup();
        await workSheetPage.clickThreeDotsInColoumnHeader()
        await workSheetPage.clickCopyToNewOption();
        await workSheetPage.enterNoOfCopies("3");
        await workSheetPage.clickDoneButton();
        await waitForTableLoad(page);
        const formula1 = worksheetTestData.tc6493.formula.formula1;
        const formula2 = worksheetTestData.tc6493.formula.formula2;
        const blankRow2Values = worksheetTestData.tc6493.blankRow2Values;
        const blankRow3Values = worksheetTestData.tc6493.blankRow3Values;
        const blankRow4Values = worksheetTestData.tc6493.blankRow4Values;
        const blankRow5Values = worksheetTestData.tc6493.blankRow5Values;
        const blankRow6Values = worksheetTestData.tc6493.blankRow6Values;
        const blankRow7Values = worksheetTestData.tc6493.blankRow7Values;
        const blankRow8Values = worksheetTestData.tc6493.blankRow8Values;
        const blankRow9Values = worksheetTestData.tc6493.blankRow9Values;
        const blankRow10Values = worksheetTestData.tc6493.blankRow10Values;
        const blankRow11Values = worksheetTestData.tc6493.blankRow11Values;

        await workSheetPage.fillColumnValuesForRow("Blank Row 01", blankRow2Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 02", blankRow3Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 03", blankRow4Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 04", blankRow5Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 05", blankRow6Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 06", blankRow7Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 07", blankRow8Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 08", blankRow9Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 09", blankRow10Values, "004");
        await workSheetPage.fillColumnValuesForRow("Blank Row 10", blankRow11Values, "004");
        await workSheetPage.fillValueInDynamicCell("Blank Row 02", formula1, "001");
        await workSheetPage.fillValueInDynamicCell("Blank Row 03", formula2, "001");
        await waitForTableLoad(page);
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 02", "800", "001")).toBeTruthy();
        expect(await workSheetPage.verifyValueInNewColumn("Blank Row 03", "27", "001")).toBeTruthy();
    });

});
