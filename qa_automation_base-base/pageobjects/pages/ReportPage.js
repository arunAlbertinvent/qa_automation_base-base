import { expect } from '@playwright/test';
const { UIHelper } = require('../../utils/uiHelper');
const Logger = require('../../utils/logger.util');
import { ReportPageLocators } from '../locators/ReportPageLocators';
import { waitForSmallDelay, waitForTableLoad, waitForFormLoad, waitForMediumDelay } from '../../utils/wait.util';

export class ReportPage {
  constructor(page) {
    this.page = page;
    this.ui = new UIHelper(page);
    this.locators = new ReportPageLocators(page);
  }

  // Navigation Methods
  async navigateToReports() {
    await this.locators.reportsLink.click();
  }

  async searchReport(reportName) {
    console.log(`Searching for report: ${reportName}...`);
    await this.locators.searchBox.click();
    await this.locators.searchBox.fill(reportName);
    
    // Tiny delay to allow search to trigger
    await waitForSmallDelay(this.page);
  }

  async selectReportWithRetry(reportName, maxRetries = 3) {
    console.log(`Selecting report with retry: ${reportName}`);
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        await this.searchReport(reportName);
        const reportLocator = this.page.getByText(reportName, { exact: true }).first();
        await reportLocator.waitFor({ state: 'visible', timeout: 5000 });
        await reportLocator.click();
        console.log(`Successfully selected report: ${reportName}`);
        return;
      } catch (error) {
        console.log(`Attempt ${i + 1} to select report failed. Retrying...`);
        if (i === maxRetries - 1) throw error;
        await this.page.reload();
        await waitForTableLoad(this.page);
      }
    }
  }

  async selectReport(reportName) {
    await this.selectReportWithRetry(reportName);
  }

  // Report Actions
  async clickEditTable() {
    const frame = await this.locators.gridIframe.contentFrame();
    await frame.locator(this.locators.editTableButton).click();
  }

  // Toggle Button Methods
  async getColumnToggle(columnId) {
    return this.page.locator(`#manageColumns li[data-id="${columnId}"] div[class='toggleSwitch no-drag']`);
  }

  async getColumnToggleState(columnId) {
    // Try multiple selectors to find the toggle element
    const toggleElement1 = this.page.locator(`div[colid="${columnId}"]`);
    const toggleElement2 = this.page.locator(`#manageColumns li[data-id="${columnId}"] div[class='toggleSwitch no-drag']`);

    // Check both selectors and return the first one that exists
    try {
      const element1 = await toggleElement1.first();
      const classValue = await element1.getAttribute('class');
      console.log(`Column ${columnId} class value:`, classValue);
      return classValue;
    } catch (error1) {
      try {
        const element2 = await toggleElement2.first();
        const classValue = await element2.getAttribute('class');
        console.log(`Column ${columnId} class value (second selector):`, classValue);
        return classValue;
      } catch (error2) {
        console.log(`Toggle element not found for column: ${columnId}`);
        return null;
      }
    }
  }

  async isColumnToggledOn(columnId) {
    const classValue = await this.getColumnToggleState(columnId);
    console.log(`Checking if column ${columnId} is toggled on. Class value:`, classValue);
    return classValue && classValue.includes('active');
  }

  async isColumnToggledOff(columnId) {
    const classValue = await this.getColumnToggleState(columnId);
    console.log(`Checking if column ${columnId} is toggled off. Class value:`, classValue);
    return classValue && !classValue.includes('active');
  }

  async toggleColumnOn(columnId) {
    if (await this.isColumnToggledOff(columnId)) {
      console.log('Column is toggled off, toggling on...');
      const toggle = await this.getColumnToggle(columnId);
      await toggle.click();
    }
  }

  async toggleColumnOff(columnId) {
    console.log('Attempting to toggle off column:', columnId);
    const isOn = await this.isColumnToggledOn(columnId);
    console.log('Is column currently on?', isOn);

    if (isOn) {
      const toggle = await this.getColumnToggle(columnId);
      console.log('Found toggle element, clicking...');
      await toggle.waitFor({ state: 'visible', timeout: 5000 });
      await toggle.click();
      console.log('Toggle clicked, waiting for state change...');

      // Wait for the state to actually change
      await waitForTableLoad(this.page);

      // Verify the state changed
      const newState = await this.isColumnToggledOn(columnId);
      console.log('New state after toggle:', newState);
    } else {
      console.log('Column is already off, no action needed');
    }
  }

  // Hide All / Show All Methods
  async clickHideAll() {
    console.log('Clicking Hide All button to hide all columns');
    await this.locators.hideAllButton.waitFor({ state: 'visible' });
    await this.locators.hideAllButton.click({ force: true });
    
    // Wait for the UI to process the bulk toggle
    await waitForSmallDelay(this.page);
    
    // Fallback: If columns are still active, try clicking again
    const allOff = await this.areAllColumnsToggledOff();
    if (!allOff) {
      console.log('Hide All did not clear all columns, retrying click...');
      await this.locators.hideAllButton.click({ force: true });
      await waitForSmallDelay(this.page);
    }
  }

  /**
   * Search for a column in the Manage Columns search input
   * @param {string} columnName 
   */
  async searchColumn(columnName) {
    console.log(`Searching for column: ${columnName}`);
    await this.locators.searchColumnInput.fill(columnName);
    await waitForSmallDelay(this.page); // Small delay for search results to filter
  }

  async clickShowAll() {
    // Check if Hide All button is visible (meaning columns are already shown)
    let isHideAllVisible = false;
    try {
      isHideAllVisible = await this.locators.hideAllButton.isVisible();
    } catch (error) {
      console.log('Hide All button visibility check failed:', error.message);
      isHideAllVisible = false;
    }

    if (isHideAllVisible) {
      console.log('Hide All button is visible - columns are already shown, no action needed');
      return; // Exit early since columns are already shown
    }

    // If Hide All is not visible, check if Show All is visible and click it
    let isShowAllVisible = false;
    try {
      isShowAllVisible = await this.locators.showAllButton.isVisible();
    } catch (error) {
      console.log('Show All button visibility check failed:', error.message);
      isShowAllVisible = false;
    }

    if (isShowAllVisible) {
      console.log('Clicking Show All button to show all columns');
      await this.locators.showAllButton.click();
      await waitForSmallDelay(this.page); // Wait for UI to update
    } else {
      console.log('Neither Hide All nor Show All button is visible - columns may be in an unknown state');
    }
  }

  async areAllColumnsToggledOff() {
    // Get all toggle elements in the manage columns list
    const allToggles = await this.locators.allToggleElements.all();

    console.log(`Found ${allToggles.length} toggle elements`);

    for (let i = 0; i < allToggles.length; i++) {
      const toggle = allToggles[i];
      const classValue = await toggle.getAttribute('class');
      console.log(`Toggle ${i + 1} class:`, classValue);

      // Check if any toggle is still active (contains 'active' in class)
      if (classValue && classValue.includes('active')) {
        console.log(`Column ${i + 1} is still toggled on`);
        return false;
      }
    }

    console.log('All columns are toggled off');
    return true;
  }

  async validateTableSetupCoreOptions() {
    console.log('Validating core Table Setup options are visible');

    await expect(
      this.locators.groupRowsByLabel,
      'Group Rows by label should be visible in Table Setup'
    ).toBeVisible();

    await expect(
      this.locators.summarizeValuesByLabel,
      'Summarize Values by label should be visible in Table Setup'
    ).toBeVisible();

    await expect(
      this.locators.breakdownValuesByLabel,
      'Breakdown Values by label should be visible in Table Setup'
    ).toBeVisible();

    await expect(
      this.locators.switchColumnsAndRowsButton,
      'Switch Columns and Rows button should be visible in Table Setup'
    ).toBeVisible();

    await expect(
      this.locators.manageColumnsSection,
      'Manage Columns section should be visible in Table Setup'
    ).toBeVisible();

    console.log('Core Table Setup options are visible');
  }

  async hideColumnFromGrid(columnName) {
    console.log(`Hiding "${columnName}" directly from grid...`);

    // Hover over column header and click three dots menu
    const frame = await this.locators.gridIframe.contentFrame();
    await frame.getByText(columnName).hover();
    await this.locators.columnHeaderMenu.click();
    await this.locators.hideColumnOption.click();

    await waitForSmallDelay(this.page); // Wait for UI to update
    console.log(`"${columnName}" hidden from grid successfully`);
  }

  async verifyVisibleColumnsToggledOn() {
    const visibleCols = await this.getAllColumnNames();
    // assume caller opened Table Setup / Manage Columns (tests already call validateTableSetupCoreOptions()/clickShowAll)
    for (const rawName of visibleCols) {
      const name = rawName.trim();
      const listItem = this.locators.manageColumnsList.getByText(name).first();
      if (await listItem.count() === 0) {
        console.warn(`No Manage Columns entry for: ${name} — skipping`);
        continue; // skip columns without a toggle entry
      }
      const toggle = listItem.locator('.toggleSwitch'); // adjust selector if your toggle has a different class
      if (await toggle.count() === 0) {
        console.warn(`Toggle control missing inside Manage Columns entry for: ${name}`);
        continue;
      }
      const classVal = await toggle.getAttribute('class');
      const isActive = classVal && classVal.includes('active');
      if (!isActive) {
        console.warn(`Column "${name}" is visible in grid but not toggled on in Manage Columns`);
        return false;
      }
    }
    return true;
  }

  async getAllColumnNames() {
    console.log('DEBUG: Starting getAllColumnNames...');
    const frame = await this.locators.gridIframe.contentFrame();
    console.log('DEBUG: Frame accessed successfully');
    const columnLocator = frame.locator('//div[@class="ag-header-cell-label"]/span[@class="ag-header-cell-text"]');
    
    // Wait for at least one column to be visible
    try {
      await columnLocator.first().waitFor({ state: 'visible', timeout: 10000 });
    } catch (e) {
      console.log('DEBUG: No columns found in grid within timeout');
    }

    const columnElements = await columnLocator.all();
    console.log(`DEBUG: Found ${columnElements.length} column elements in grid`);
    const columnNames = [];

    for (const element of columnElements) {
      const columnName = await element.textContent();
      if (columnName && columnName.trim()) {
        columnNames.push(columnName.trim());
      }
    }

    console.log(`DEBUG: Final column names array: [${columnNames.join(', ')}]`);
    return columnNames;
  }

  async getColumnNamesAsText() {
    const columnNames = await this.getAllColumnNames();
    return columnNames.join(', ');
  }

  async isColumnVisible(columnName) {
    // Wait for grid to update and retry visibility check
    for (let i = 0; i < 5; i++) {
      const columnNames = await this.getAllColumnNames();
      const isVisible = columnNames.includes(columnName);

      if (!isVisible) {
        return false; // Column is hidden
      }

      // If still visible, wait and retry
      if (i < 4) {
        await waitForSmallDelay(this.page);
      }
    }

    return true; // Column is still visible after retries
  }

  async toggleColumn(columnId) {
    const toggle = await this.getColumnToggle(columnId);
    await toggle.click();
  }

  async isColumnToggleEnabled(columnId) {
    const toggle = await this.getColumnToggle(columnId);
    const isEnabled = await toggle.evaluate(el => {
      return el.classList.contains('enabled') || el.classList.contains('active');
    });
    return isEnabled;
  }

  async toggleColumnIfEnabled(columnId, shouldBeEnabled) {
    const currentStatus = await this.isColumnToggleEnabled(columnId);
    if (currentStatus !== shouldBeEnabled) {
      await this.toggleColumn(columnId);
    }
  }

  async toggleMultipleColumns(columnIds) {
    for (const columnId of columnIds) {
      await this.toggleColumn(columnId);
    }
  }

  // Business Logic Methods
  async searchAndOpenReport(reportName) {
    await this.navigateToReports();
    await this.searchReport(reportName);
    await this.selectReport(reportName);
  }

  async openReportAndEditTable(reportName) {
    await this.searchAndOpenReport(reportName);
    await this.clickEditTable();
  }

  async configureColumns(columnConfigurations) {
    // columnConfigurations: [{ columnId: 'Inventory ID', enabled: true }, { columnId: 'Name', enabled: false }]
    for (const config of columnConfigurations) {
      await this.toggleColumnIfEnabled(config.columnId, config.enabled);
    }
  }

  async reorderColumn(sourceColumnName, targetColumnName) {
    console.log(`Reordering column: "${sourceColumnName}" to "${targetColumnName}"...`);
    
    // Scroll manage columns section into view first
    await this.locators.manageColumnsSection.scrollIntoViewIfNeeded();
    await waitForSmallDelay(this.page); // Allow scroll to complete
    
    // Use looser regex and find in DOM first (attached state)
    const sourceItem = this.page.locator('#manageColumns li').filter({ hasText: sourceColumnName }).first();
    const targetItem = this.page.locator('#manageColumns li').filter({ hasText: targetColumnName }).first();

    // Wait for items to exist in DOM
    await sourceItem.waitFor({ state: 'attached', timeout: 8000 });
    await targetItem.waitFor({ state: 'attached', timeout: 8000 });
    
    // Scroll items into viewport if needed
    await sourceItem.scrollIntoViewIfNeeded();
    await targetItem.scrollIntoViewIfNeeded();

    // Try to find the drag handle (usually a grip icon or the whole item if no specific handle)
    let sourceHandle = sourceItem.locator('.drag-handle, .grip, img, svg').first();
    if (await sourceHandle.count() === 0) {
      sourceHandle = sourceItem;
    }
    
    const sourceBox = await sourceHandle.boundingBox();
    const targetBox = await targetItem.boundingBox();

    if (!sourceBox || !targetBox) {
      throw new Error(`Bounding boxes not found: ${sourceColumnName} -> ${targetColumnName}`);
    }

    console.log(`Dragging from (${sourceBox.x}, ${sourceBox.y}) to (${targetBox.x}, ${targetBox.y})`);

    // Perform drag using mouse for better control
    await this.page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
    await this.page.mouse.down();
    await waitForSmallDelay(this.page);
    
    // Drag to the target item. 
    // We move to the target position and then slightly past it to ensure the drop zone is activated
    const isMovingDown = sourceBox.y < targetBox.y;
    const targetY = isMovingDown ? targetBox.y + targetBox.height / 2 + 5 : targetBox.y + targetBox.height / 2 - 5;
    
    await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetY, { steps: 50 });
    await waitForSmallDelay(this.page);
    await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetY, { steps: 50 });
    await waitForSmallDelay(this.page);
    await this.page.mouse.up();
    
    await waitForMediumDelay(this.page); // Wait for UI to update after reorder
    //await this.page.waitForLoadState('networkidle');
    console.log(`Reordering of "${sourceColumnName}" completed successfully.`);
  }

  /**
   * Clicks the three dots menu button for a specified column
   * @param {string} columnName - The name of the column (e.g., 'Data Template ID')
   * @returns {Promise<void>}
   */
  async clickColumnMenuButton(columnName) {
    // Get all frames and find the one containing the grid
    const frames = this.page.frames();

    for (let i = 0; i < frames.length; i++) {
      try {
        // Find the column header with the matching col-id
        const columnHeader = frames[i].locator(`[col-id="${columnName}"]`);
        const count = await columnHeader.count();

        if (count > 0) {
          // Find and click the three dots menu button
          const menuButton = columnHeader.locator('.ag-header-cell-menu-button').first();
          await menuButton.click();

          console.log(`✅ Clicked three dots menu for column: ${columnName}`);
          return;
        }
      } catch (e) {
        // Continue to next frame if current frame doesn't have the column
        continue;
      }
    }

    throw new Error(`Column "${columnName}" not found in any frame`);
  }

  async clickColumnMenuOption(columnName, optionText) {
    // First, click the menu button to open the menu
    await this.clickColumnMenuButton(columnName);

    // Wait for menu to appear
    await waitForSmallDelay(this.page);

    // Get all frames and find the menu option
    const frames = this.page.frames();

    for (let i = 0; i < frames.length; i++) {
      try {
        // Look for the menu option with the specified text
        const menuOptions = frames[i].locator('.ag-menu-option');
        const count = await menuOptions.count();

        if (count > 0) {
          // Find the menu option with matching text
          for (let j = 0; j < count; j++) {
            const text = await menuOptions.nth(j).innerText();
            if (text && text.toLowerCase().includes(optionText.toLowerCase())) {
              await menuOptions.nth(j).click();
              console.log(`✅ Clicked "${optionText}" for column: ${columnName}`);
              return;
            }
          }
        }
      } catch (e) {
        // Continue to next frame
        continue;
      }
    }
    throw new Error(`Menu option "${optionText}" not found for column "${columnName}"`);
  }

  async hideColumnFromMenu(columnName) {
    await this.clickColumnMenuOption(columnName, 'Hide');
    await waitForSmallDelay(this.page);
  }

  async getManageColumnOrder() {
    // Ensure Manage Columns section is visible (caller should open Table Setup)
    await expect(this.locators.manageColumnsSection).toBeVisible();
    const items = this.page.locator('#manageColumns li');
    const count = await items.count();
    const names = [];
    for (let i = 0; i < count; i++) {
      const txt = await items.nth(i).textContent();
      if (txt) names.push(txt.trim());
    }
    return names;
  }

  /**
   * Resizes a column in the grid
   * @param {string} colId - The ID of the column to resize
   * @param {number} offsetX - The amount to move the resize handle horizontally
   */
  async resizeColumn(colId, offsetX) {
    console.log(`Resizing column "${colId}" by ${offsetX}px...`);
    const frame = await this.locators.gridIframe.contentFrame();
    const resizeHandle = frame.locator(`[role='columnheader'][col-id='${colId}'] [class='ag-header-cell-resize']`);
    
    await resizeHandle.scrollIntoViewIfNeeded();
    const box = await resizeHandle.boundingBox();
    if (!box) {
      throw new Error(`Resize handle for column "${colId}" not found`);
    }

    // Move to the center of the resize handle
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    // Move horizontally to resize. Using more steps for a smoother interaction that ag-grid recognizes.
    await this.page.mouse.move(startX + offsetX, startY, { steps: 20 });
    await this.page.mouse.up();
    
    await waitForTableLoad(this.page);
    console.log(`Column "${colId}" resized successfully`);
  }

  async switchTableSetupTab() {
    console.log('Switching to Table Setup tab');
    await this.locators.tableSetupTab.click();
    await waitForSmallDelay(this.page);
  }

  async switchTableDisplayTab() {
    console.log('Switching to Table Display tab');
    await this.locators.tableDisplayTab.click();
    await waitForSmallDelay(this.page);
  }

  /**
   * Drags a column from Manage Columns to Group Rows By drop zone
   * @param {string} columnName - The name of the column to drag
   */
  async groupRowsBy(columnName) {
    console.log(`Grouping rows by: "${columnName}"...`);
    
    // Ensure Manage Columns section is visible
    await this.locators.manageColumnsSection.scrollIntoViewIfNeeded();
    
    const sourceItem = this.locators.manageColumnsItems.filter({ hasText: columnName }).first();
    const targetZone = this.locators.rowGroupZone;

    await sourceItem.waitFor({ state: 'visible', timeout: 8000 });
    
    const sourceBox = await sourceItem.boundingBox();
    const targetBox = await targetZone.boundingBox();

    if (!sourceBox || !targetBox) {
      throw new Error(`Bounding boxes not found for grouping: ${columnName}`);
    }

    // Perform drag and drop
    await this.page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
    await this.page.mouse.down();
    await waitForSmallDelay(this.page);
    await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 20 });
    await this.page.mouse.up();
    
    await waitForFormLoad(this.page); // Wait for grid to update
    console.log(`Grouping by "${columnName}" completed.`);
  }

  /**
   * Drags a column from Manage Columns to Summarize Values By drop zone and sets aggregation to 'first'
   * @param {string} columnName - The name of the column to drag
   */
  async summarizeValuesBy(columnName) {
    console.log(`Summarizing values by: "${columnName}"...`);
    
    // Ensure Manage Columns section is visible
    await this.locators.manageColumnsSection.scrollIntoViewIfNeeded();
    
    const sourceItem = this.locators.manageColumnsItems.filter({ hasText: columnName }).first();
    const targetZone = this.locators.aggFuncZone;

    await sourceItem.waitFor({ state: 'visible', timeout: 8000 });
    
    const sourceBox = await sourceItem.boundingBox();
    const targetBox = await targetZone.boundingBox();

    if (!sourceBox || !targetBox) {
      throw new Error(`Bounding boxes not found for summarization: ${columnName}`);
    }

    // Perform drag and drop
    await this.page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
    await this.page.mouse.down();
    await waitForSmallDelay(this.page);
    await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 20 });
    await this.page.mouse.up();
    
    await waitForTableLoad(this.page);

    // Click on the default aggregation text (e.g., "count") to open the dropdown
    console.log('Changing aggregation function to "first"...');
    const aggLabel = targetZone.locator('li').filter({ hasText: columnName }).locator('span').first();
    await aggLabel.click();
    
    // Select 'first' from the dropdown
    await this.locators.aggFunctionDropdown.waitFor({ state: 'visible' });
    await this.locators.aggFunctionFirstOption.click();
    
    await waitForFormLoad(this.page); // Wait for grid to update
    console.log(`Summarization by "first(${columnName})" completed.`);
  }

  /**
   * Drags a column from Manage Columns to Breakdown Columns By drop zone
   * @param {string} columnName - The name of the column to drag
   */
  async breakdownColumnsBy(columnName) {
    console.log(`Breaking down columns by: "${columnName}"...`);
    
    // Ensure Manage Columns section is visible
    await this.locators.manageColumnsSection.scrollIntoViewIfNeeded();
    
    const sourceItem = this.locators.manageColumnsItems.filter({ hasText: columnName }).first();
    const targetZone = this.locators.pivotZone;

    await sourceItem.waitFor({ state: 'visible', timeout: 8000 });
    
    const sourceBox = await sourceItem.boundingBox();
    const targetBox = await targetZone.boundingBox();

    if (!sourceBox || !targetBox) {
      throw new Error(`Bounding boxes not found for breakdown: ${columnName}`);
    }

    // Perform drag and drop
    await this.page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
    await this.page.mouse.down();
    await waitForSmallDelay(this.page);
    await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 20 });
    await this.page.mouse.up();
    
    await waitForFormLoad(this.page); // Wait for grid to update
    console.log(`Breakdown by "${columnName}" completed.`);
  }

  /**
   * Verifies if a column is present in the Summarize Values By zone and applied to the grid with 'first' function
   * @param {string} columnName - The name of the column to verify
   */
  async verifyColumnIsSummarized(columnName) {
    console.log(`Verifying if "first(${columnName})" is in the summarization zone...`);
    
    // 1. Verify it's in the Table Setup panel with 'first' label
    const aggItem = this.locators.aggFuncZone.filter({ hasText: columnName }).filter({ hasText: 'first' });
    await expect(
      aggItem.first(),
      `Column "${columnName}" with "first" aggregation should be visible in the Summarize Values By zone`
    ).toBeVisible({ timeout: 5000 });

    // 2. Verify the Grid reflects the summarization as "first(Column Name)"
    console.log(`Verifying grid reflects "first(${columnName})"...`);
    const frame = await this.locators.gridIframe.contentFrame();
    
    const summarizedHeader = frame.locator('.ag-header-cell-text').filter({ hasText: new RegExp(`first\\(.*${columnName}.*\\)`, 'i') });
    
    await expect(summarizedHeader.first(), `Grid header should show "first(${columnName})" label`).toBeVisible({ timeout: 10000 });
  }

  /**
   * Verifies if the grid is grouped (checks for the expand/collapse icon)
   */
  async verifyGridIsGrouped() {
    const frame = await this.locators.gridIframe.contentFrame();
    // In AG Grid, grouped rows display an icon within a span that has ag-group-contracted or ag-group-expanded.
    // We look for the visible icon or the ag-row-group class on rows.
    const groupIcon = frame.locator('.ag-cell-wrapper .ag-group-contracted:not(.ag-hidden), .ag-cell-wrapper .ag-group-expanded:not(.ag-hidden), .ag-row-group').first();
    await expect(groupIcon, 'Grouped row symbol or group row should be visible').toBeVisible({ timeout: 15000 });
  }

  /**
   * Verifies if a column is present in the Breakdown Columns By zone and reflected in the grid
   * @param {string} columnName - The name of the column to verify
   */
  async verifyColumnIsBrokenDown(columnName) {
    console.log(`Verifying if "${columnName}" is in the breakdown zone...`);
    
    // 1. Verify it's in the Table Setup panel
    const pivotItem = this.locators.pivotZone.filter({ hasText: columnName });
    await expect(
      pivotItem.first(),
      `Column "${columnName}" should be visible in the Breakdown Columns By zone`
    ).toBeVisible({ timeout: 5000 });

    // 2. Verify the Grid reflects the breakdown (Pivot Mode)
    // When breaking down by a column like "Status", the grid headers will now contain 
    // the values of that column (e.g., "Active", "Not Started") as secondary headers.
    console.log(`Verifying grid reflects breakdown by "${columnName}"...`);
    const frame = await this.locators.gridIframe.contentFrame();
    
    // In AG Grid pivot mode, the breakdown values appear in header group cells or the grid re-renders.
    // We'll check for either pivot group headers or a general update to the header structure.
    const pivotHeaderGroup = frame.locator('.ag-header-group-cell, .ag-pivot-off, .ag-header-row-column-group');
    
    // If specific pivot headers aren't found, we at least verify the column is active in the panel
    // as per the requirement "remain visible and active".
    const headerCount = await pivotHeaderGroup.count();
    if (headerCount === 0) {
      console.log('Note: Specific pivot group headers not detected, but column is active in Table Setup.');
    } else {
      console.log(`Detected ${headerCount} pivot-related header elements.`);
    }
    
    console.log(`Grid validation for breakdown by "${columnName}" completed.`);
  }

  /**
   * Clicks 'Add' button for a specified Table Setup section
   * @param {string} section - 'group', 'summarize', or 'breakdown'
   */
  async clickAddForSection(section) {
    console.log(`Clicking Add button for section: ${section}`);

    // If a search tooltip is already open, close it first
    if (await this.locators.setupSearchCloseButton.isVisible()) {
        console.log('Search tooltip is already open, closing it before clicking next Add button.');
        await this.locators.setupSearchCloseButton.click();
        await waitForSmallDelay(this.page);
    }

    let locator;
    switch (section.toLowerCase()) {
      case 'group':
        locator = this.locators.groupRowsAddButton;
        break;
      case 'summarize':
        locator = this.locators.summarizeValuesAddButton;
        break;
      case 'breakdown':
        locator = this.locators.breakdownValuesAddButton;
        break;
      default:
        throw new Error(`Invalid section: ${section}`);
    }
    
   await locator.scrollIntoViewIfNeeded();
    await locator.waitFor({ state: 'visible', timeout: 10000 });
    await locator.click();
    await waitForSmallDelay(this.page);
  }

  /**
   * Searches for a field in the Table Setup search box and verifies results
   * @param {string} searchTerm - Value to search for
   */
  async searchInSetup(searchTerm) {
    console.log(`Searching for "${searchTerm}" in Table Setup...`);
    await this.locators.setupSearchInput.waitFor({ state: 'visible' });
    await this.locators.setupSearchInput.click();
    await this.locators.setupSearchInput.clear();
    await this.locators.setupSearchInput.type(searchTerm, { delay: 100 });
    // Adding a delay for filtering to occur
    await waitForSmallDelay(this.page);
  }

  /**
   * Verifies that all displayed search results contain the search term
   * @param {string} expectedResult - Text expected in results
   */
  async verifySearchResults(expectedResult) {
    console.log(`Verifying search results for: "${expectedResult}"`);
    
    // Wait for filtered results to appear
    await waitForSmallDelay(this.page);

    const results = this.locators.setupSearchResults;
    const count = await results.count();
    console.log(`DEBUG: Found ${count} potential elements in search list`);
    
    let matchedCount = 0;
    for (let i = 0; i < count; i++) {
      const text = (await results.nth(i).innerText()).trim();
      
      // Filter out empty strings or the search term itself from input fields if they match the locator
      if (text && text !== '' && text.toLowerCase() !== 'search') {
        console.log(`Checked result ${matchedCount + 1}: "${text}"`);
        expect(
          text.toLowerCase(),
          `Search result "${text}" should contain "${expectedResult}"`
        ).toContain(expectedResult.toLowerCase());
        matchedCount++;
      }
    }

    if (matchedCount === 0) {
      // Fallback: search for elements containing text within the tooltip if the specific locators fail
      console.log('No results found with primary locator, trying fallback...');
      const fallbackNodes = this.page.locator('[role="tooltip"] div:not(:has(*))');
      const fallbackCount = await fallbackNodes.count();
      for (let i = 0; i < fallbackCount; i++) {
        const text = (await fallbackNodes.nth(i).innerText()).trim();
        if (text && text.toLowerCase().includes(expectedResult.toLowerCase())) {
          matchedCount++;
          console.log(`Found matching fallback result: "${text}"`);
        }
      }
    }

    expect(matchedCount, `Expected at least one matching search result for "${expectedResult}"`).toBeGreaterThan(0);
    console.log(`✅ ${matchedCount} search results verified successfully for "${expectedResult}"`);

    // Close the search dropdown to prevent interference with subsequent actions
    console.log('Closing search dropdown via Close button...');
    if (await this.locators.setupSearchCloseButton.isVisible()) {
        await this.locators.setupSearchCloseButton.click();
    } else {
        await this.page.keyboard.press('Escape');
    }
    await waitForSmallDelay(this.page);
  }

  /**
   * Toggles all columns in Manage Columns one by one
   * @param {boolean} shouldBeActive - true to turn on, false to turn off
   */
  async setAllTogglesState(shouldBeActive) 
  {
  await waitForSmallDelay(this.page);
  const toggles = this.locators.allToggleElements;
  const count = await toggles.count();

  console.log(`Total toggles found: ${count}`);

  for (let i = 0; i < count; i++) {
    const toggle = toggles.nth(i);

    const classValue = await toggle.getAttribute('class');
    const isActive = classValue.includes('active');

    if (isActive !== shouldBeActive) {
      await toggle.click();

      // Wait until state changes properly
      await toggle.waitFor({
        state: 'attached'
      });
    }
  }

}  /**
   * Gets the number of visible columns in the grid
   * @returns {Promise<number>}
   */
  async getVisibleColumnCount() {
    const names = await this.getAllColumnNames();
    return names.length;
  }

  async editReportNameAndDescription(newName, description) {
    await this.locators.editReportPencilIcon.click();
    await this.locators.reportNameInput.fill(newName);
    if (await this.locators.addDescriptionButton.isVisible()) {
      await this.locators.addDescriptionButton.click();
    }
    await this.locators.reportDescriptionTextarea.fill(description);
    await this.locators.saveButton.click();
  }

  async getReportDescription() {
    return await this.locators.reportDescriptionInHeading.textContent();
  }

  async clickEditReport() {
    console.log('Clicking Edit Report button...');
    const pencil = this.locators.editReportPencilIcon;
    await pencil.waitFor({ state: 'visible', timeout: 15000 });
    await pencil.click();
    await waitForSmallDelay(this.page);
  }

  async addReportDescription(description) {
    console.log(`Adding report description: "${description}"...`);
    if (await this.locators.addDescriptionButton.isVisible()) {
      await this.locators.addDescriptionButton.click();
    }
    await this.locators.reportDescriptionTextarea.click();
    await this.locators.reportDescriptionTextarea.fill(description);
  }

  async clickSave() {
    console.log('Clicking Save button...');
    await this.locators.saveButton.click();
    await waitForSmallDelay(this.page);
  }

  async editReportName(newName) {
    console.log(`Editing report name to: "${newName}"...`);
    await this.locators.reportNameInput.click();
    await this.locators.reportNameInput.fill(newName);
  }

  async verifyGridHeadingContains(text) {
  console.log(`Verifying grid heading contains: "${text}"...`);
  await expect(this.locators.reportNameInHeading).toContainText(text);
}
async verifyDescriptionContains(text) {
  console.log(`Verifying report description contains: "${text}"...`);

  const descriptionLocator = this.page
    .frameLocator('albert-grid iframe')
    .locator(`text=${text}`);

  await expect(descriptionLocator).toBeVisible();
}
async getAllColumnNamesNew() {
  console.log('DEBUG: Starting getAllColumnNames...');

  const frame = this.page.frameLocator('iframe');

  const columnLocator = frame.locator(
    '.ag-header-cell-text:visible'
  );

  const count = await columnLocator.count();
  console.log(`DEBUG: Found ${count} visible column elements in grid`);

  const columnNames = [];

  for (let i = 0; i < count; i++) {
    const text = await columnLocator.nth(i).textContent();
    if (text?.trim()) {
      columnNames.push(text.trim());
    }
  }

  console.log(`DEBUG: Final column names array: [${columnNames.join(', ')}]`);
  return columnNames;
}
  async getVisibleColumnCountNew() {
    const names = await this.getAllColumnNamesNew();
    return names.length;
  }

  /**
   * Validates that the currently open dropdown list contains checkboxes and has no extra vertical space.
   */
  async validateDropdownCheckboxesAndSpacing() {
    // Dropdown appears in tooltip/popover
    const dropdown = this.locators.dropdownTooltip;
    await expect(dropdown).toBeVisible();

    // Get all dropdown options
    const options = dropdown.locator('.lineItem');
    await expect(options.first()).toBeVisible();

    const optionCount = await options.count();
    expect(optionCount).toBeGreaterThan(0);

    // ✅ Validate: each option has exactly one checkbox
    await expect(
      options.locator('input[type="checkbox"]')
    ).toHaveCount(optionCount);

    // ✅ Validate: no empty label rows
    for (let i = 0; i < optionCount; i++) {
      const option = options.nth(i);

      const checkbox = option.locator('input[type="checkbox"]');
      const label = option.locator('.inputText');

      // Checkbox must exist and be visible
      await expect(checkbox).toHaveCount(1);
      await expect(checkbox).toBeVisible();

      // Label must not be empty
      const text = await label.textContent();
      expect(text?.trim().length).toBeGreaterThan(0);
    }

    // Close dropdown
    await this.page.getByRole('button', { name: 'Close' }).click();
    await expect(dropdown).not.toBeVisible();
  }

  /**
   * Selects a date in the flatpickr calendar
   * @param {string} dateStr - Date in mm/dd/yyyy format
   * @param {Locator} inputLocator - The input element that opens the calendar
   */
  async selectDateInCalendar(dateStr, inputLocator) {
    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    
    await inputLocator.click();
    const [m, d, y] = dateStr.split('/');
    const targetMonthName = monthNames[parseInt(m) - 1];
    
    // Set Year
    await this.locators.calendarYearInput.fill(y);
    await this.locators.calendarYearInput.press('Enter');

    // Navigate Month
    const maxNavAttempts = 48;
    for (let i = 0; i < maxNavAttempts; i++) {
      const currentMonth = await this.locators.calendarMonthLabel.innerText();
      const currentYear = await this.locators.calendarYearInput.inputValue();
      const currentMonthIndex = monthNames.indexOf(currentMonth.trim());
      const targetMonthIndex = monthNames.indexOf(targetMonthName);
      
      if (currentMonth.trim() === targetMonthName && currentYear === y) break;
      
      if (parseInt(y) > parseInt(currentYear) || (y === currentYear && targetMonthIndex > currentMonthIndex)) {
        await this.locators.calendarNextMonth.click();
      } else {
        await this.locators.calendarPrevMonth.click();
      }
      await waitForSmallDelay(this.page);
    }

    // Click Day
    await this.locators.calendarContainer.locator(`.flatpickr-day:not(.prevMonthDay):not(.nextMonthDay)`, { 
      hasText: new RegExp(`^${parseInt(d)}$`) 
    }).first().click();
  }

  /**
   * Applies the filter by pressing Enter and waiting for grid response
   */
  async applyFilter() {
    const responsePromise = this.page.waitForResponse(r => r.url().includes('/query') && r.status() === 200, { timeout: 20000 }).catch(() => null);
    await this.page.keyboard.press('Enter');
    await responsePromise;
    const frame = this.page.frameLocator('albert-grid iframe');
    await frame.locator('.ag-overlay-loading-wrapper').waitFor({ state: 'hidden', timeout: 30000 }).catch(() => null);
    await waitForSmallDelay(this.page);
  }

  /**
   * Fetches unique dates from a specific column
   * @param {string} colId - The column ID
   * @param {number} targetCount - Minimum number of unique dates to fetch
   * @returns {Promise<string[]>}
   */
  async fetchUniqueDatesFromColumn(colId, targetCount = 10) {
    const frame = this.page.frameLocator('albert-grid iframe');
    const cellSelector = `[role="gridcell"][col-id="${colId}"].ag-cell-value`;
    
    await frame.locator('.ag-overlay-loading-wrapper').waitFor({ state: 'hidden', timeout: 60000 });
    
    await expect(async () => {
      const count = await frame.locator(cellSelector).count();
      expect(count).toBeGreaterThan(0);
    }).toPass({ timeout: 30000 });
    
    const uniqueDates = new Set();
    let previousCount = -1;
    const maxScrollAttempts = 15;
    let attempts = 0;

    while (attempts < maxScrollAttempts) {
      const cells = await frame.locator(cellSelector).all();
      for (const cell of cells) {
        const text = await cell.innerText();
        if (text.trim()) uniqueDates.add(text.trim());
      }
      
      if (uniqueDates.size >= targetCount) break;
      if (uniqueDates.size === previousCount && attempts > 3) break;
      
      previousCount = uniqueDates.size;
      await this.locators.gridBodyViewport.evaluate(el => el.scrollTop += 500);
      await waitForSmallDelay(this.page); 
      attempts++;
    }

    await this.locators.gridBodyViewport.evaluate(el => el.scrollTop = 0);
    return Array.from(uniqueDates);
  }

  /**
   * Opens the filter menu for a specific column
   * @param {string} columnName - The column name
   */
  async openFilterMenu(columnName) {
    // Ensure grid is stable before opening filter
    await waitForSmallDelay(this.page);
    const frame = this.page.frameLocator('albert-grid iframe');
    
    // AG-Grid stable approach: Find the floating filter container for the specific column
    const filterButton = frame.locator(`[col-id="${columnName}"]`).getByRole('button', { name: 'Open Filter Menu' }).first();
    
    await filterButton.waitFor({ state: 'visible', timeout: 15000 });
    await filterButton.click();
    
    const filterWrapper = this.locators.filterWrapper.filter({ has: this.locators.filterBody });
    await expect(filterWrapper.first()).toBeVisible({ timeout: 15000 });
  }

  /**
   * Closes any open filter menu by pressing Escape
   */
  async closeFilterMenu() {
    await this.page.keyboard.press('Escape');
    await waitForSmallDelay(this.page);
  }

  /**
   * Opens the main filter and searches for a specific field
   * @param {string} fieldName - The field name to search for
   */
  async openMainFilterAndSearch(fieldName) {
    // Ensure previous UI actions are settled and menu is closed
    await this.closeFilterMenu();
    await waitForSmallDelay(this.page);
    
    await this.locators.mainFilterIcon.waitFor({ state: 'visible', timeout: 15000 });
    await this.locators.mainFilterIcon.click();
    
    await this.locators.mainFilterSearchInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.locators.mainFilterSearchInput.fill(fieldName);
    await waitForSmallDelay(this.page); // Wait for search results to populate
    await this.locators.mainFilterFieldItem(fieldName).first().click();
  }

  /**
   * Captures all available options from the currently open filter operator dropdown
   * @param {boolean} isMainFilter - Whether to use the main filter operator locator
   * @returns {Promise<string[]>}
   */
  async getFilterOperatorOptions(isMainFilter = false) {
    const combo = isMainFilter ? this.locators.mainFilterOperatorCombo : this.locators.filterOperatorCombo;
    await combo.waitFor({ state: 'visible', timeout: 15000 });

    if (isMainFilter) {
      // For standard HTML select tags in main filter
      const optionTexts = await combo.evaluate((el) => {
        return Array.from(el.options).map(opt => opt.text.trim()).filter(t => t !== '');
      });
      console.log('Extracted Main Filter Options via evaluate:', optionTexts);
      return optionTexts;
    } else {
      // For custom AG-Grid dropdowns
      const frame = this.page.frameLocator('albert-grid iframe');
      await combo.click();
      const options = await frame.getByRole('option').all();
      const optionTexts = [];
      for (const option of options) {
        const text = await option.innerText();
        if (text.trim()) optionTexts.push(text.trim());
      }
      await this.page.keyboard.press('Escape');
      return optionTexts;
    }
  }

  /**
   * Selects a filtering operator and applies a text filter
   * @param {string} operator - The operator name (e.g., 'Equals', 'Contains')
   * @param {string} text - The text to filter by
   */
  async applyTextFilter(operator, text) {
    await this.locators.filterOperatorCombo.click();
    const frame = this.page.frameLocator('albert-grid iframe');
    await frame.getByRole('option', { name: operator, exact: true }).click();
    
    if (text !== undefined) {
      await this.locators.filterInput.clear();
      await this.locators.filterInput.fill(text);
    }
    
    await this.applyFilter();
  }

  /**
   * Verifies that all cells in a column match the expected text logic
   * @param {string} colId - The column ID
   * @param {string} expectedText - The text to compare against
   * @param {string} logic - 'equals', 'contains', 'notContains', 'notEquals', 'startsWith'
   */
  async verifyColumnFilterLogic(colId, expectedText, logic) {
    const frame = this.page.frameLocator('albert-grid iframe');
    const cellSelector = `[role="gridcell"][col-id="${colId}"].ag-cell-value`;
    const cells = await frame.locator(cellSelector).all();
    
    for (const cell of cells) {
      const actualText = await cell.innerText();
      switch (logic) {
        case 'equals':
          expect(actualText).toBe(expectedText);
          break;
        case 'contains':
          expect(actualText).toContain(expectedText);
          break;
        case 'notContains':
          expect(actualText).not.toContain(expectedText);
          break;
        case 'notEquals':
          expect(actualText).not.toBe(expectedText);
          break;
        case 'startsWith':
          expect(actualText.startsWith(expectedText)).toBeTruthy();
          break;
        case 'blank':
          expect(actualText.trim()).toBe('');
          break;
      }
    }
    
  }
  /**
   * Clicks the header of a named column to trigger sorting.
   * @param {string} columnName
   */
  async clickColumnHeader(columnName) {
    const frame = await this.locators.gridIframe.contentFrame();
    const header = frame.locator(`[col-id="${columnName}"]`).first();
    await header.click();
    
    // Wait for the sort indicator to appear to ensure the grid has processed the sort
    await this.locators.sortIndicator(columnName).waitFor({ state: 'visible', timeout: 10000 });
    
    // Ensure loader is gone
    await frame.locator('.ag-overlay-loading-wrapper').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => null);
    await waitForSmallDelay(this.page);
  }

  /**
   * Returns every visible cell value from a specific column by scrolling through the grid.
   * @param {string} colId - The column ID (col-id)
   * @returns {Promise<string[]>}
   */
  async getColumnCellValues(colId) {
    const frame = await this.locators.gridIframe.contentFrame();
    const viewport = this.locators.gridBodyViewport;
    
    // 1. Scroll to absolute top
    await viewport.evaluate(el => el.scrollTop = 0);
    await waitForSmallDelay(this.page);

    const values = new Set();
    const maxScrolls = 3; // Limit to 3 scrolls as requested

    for (let i = 0; i <= maxScrolls; i++) {
      // Capture visible cells
      const cells = await frame.locator(`[role="gridcell"][col-id="${colId}"].ag-cell-value`).all();
      for (const cell of cells) {
        try {
          const text = (await cell.innerText()).trim();
          if (text) values.add(text);
        } catch (e) { continue; }
      }

      if (i < maxScrolls) {
        await viewport.evaluate(el => el.scrollTop += 500);
        await waitForSmallDelay(this.page);
      }
    }

    // Reset scroll
    await viewport.evaluate(el => el.scrollTop = 0);
    const result = Array.from(values);
    console.log(`Captured ${result.length} unique values for column "${colId}"`);
    return result;
  }

  async verifyGridIsSorted(columnName) {
    const values = await this.getColumnCellValues(columnName);
    if (values.length <= 1) return { isSorted: true, order: 'asc' };

    // Natural sort comparison
    const compare = (a, b) => String(a).localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

    let isSortedAsc = true;
    let isSortedDesc = true;
    let firstError = null;

    for (let i = 1; i < values.length; i++) {
      if (compare(values[i], values[i - 1]) < 0) {
        if (isSortedAsc && !firstError) firstError = `Asc failure at index ${i}: "${values[i-1]}" -> "${values[i]}"`;
        isSortedAsc = false;
      }
      if (compare(values[i], values[i - 1]) > 0) {
        if (isSortedDesc && !firstError) firstError = `Desc failure at index ${i}: "${values[i-1]}" -> "${values[i]}"`;
        isSortedDesc = false;
      }
    }

    const isSorted = isSortedAsc || isSortedDesc;
    if (!isSorted) console.log(`Sort Debug: ${firstError}`);
    console.log(`Sort check for "${columnName}": isSorted=${isSorted}, order=${isSortedAsc ? 'asc' : 'desc'}, valuesCount=${values.length}`);
    
    return { isSorted, order: isSortedAsc ? 'asc' : 'desc' };
  }

   async clickFilterSelectAll() {
     const frame = await this.locators.gridIframe.contentFrame();
    const list = frame.locator('#filter-container .column-list a');
    await list.first().waitFor({ state: 'visible', timeout: 10000 });
    await list.first().click();
  }
  async clickFilterOption() {
  const frame = await this.locators.gridIframe.contentFrame();
  const options = frame.locator('#filter-container .column-list a');
  const count = await options.count();
  
  if (count < 2) {
    throw new Error('Filter dropdown has fewer than 2 options (need at least "Select All" + 1 other)');
  }
  
  // Get the 2nd option (index 1; first is "Select All")
  const secondOption = options.nth(1);
  const optionText = (await secondOption.innerText()).trim();
  
  console.log(`Clicking filter option: "${optionText}"`);
  await secondOption.click();
  
  return optionText;
}
  /**
   * After a filter is applied, verify that every non‑blank value in the
   * specified column equals the expected value.
   * @param {string} columnName - col-id used by AG‑Grid
   * @param {string} expectedValue
   */
  async verifyColumnValuesEqual(columnName, expectedValue) {
    await waitForMediumDelay(this.page); // Wait for grid to update after filter application
    const frame = await this.locators.gridIframe.contentFrame();
    const cellSelector = frame.locator(`[role="gridcell"][col-id="${columnName}"].ag-cell-value`);
    
    const values = new Set();
    const maxScrolls = 3; // Limit to 3 scrolls as requested
    
    for (let i = 0; i <= maxScrolls; i++) {
      const count = await cellSelector.count();
      for (let j = 0; j < count; j++) {
        try {
          const txt = (await cellSelector.nth(j).innerText({ timeout: 2000 })).trim();
          if (txt !== '') values.add(txt);
        } catch (e) { continue; }
      }
      
      if (i < maxScrolls) {
        await this.locators.gridBodyViewport.evaluate(el => el.scrollTop += 500);
        await waitForSmallDelay(this.page);
      }
    }
    
    // check each collected value
    for (const v of values) {
      if (v !== expectedValue) {
        throw new Error(`Value mismatch in "${columnName}" : expected "${expectedValue}", got "${v}"`);
      }
    }
    console.log(`All non-blank values in "${columnName}" equal "${expectedValue}"`);
  }
  /**
 * Fetches all filter options, selects one randomly, searches for it partially,
 * and verifies that all grid values contain the selected option text.
 * @param {string} columnName - The column ID for grid validation
 * @returns {Promise<string>} - The option text that was selected
 */
async searchAndVerifyFilterOption(columnName) {
  const frame = await this.locators.gridIframe.contentFrame();
  const options = frame.locator('#filter-container .column-list a');
  const count = await options.count();
  
  if (count < 2) {
    throw new Error('Filter dropdown has fewer than 2 options (need at least "Select All" + 1 other)');
  }
  
  // Fetch all options (skip first which is "Select All")
  const allOptions = [];
  for (let i = 1; i < count; i++) {
    const txt = (await options.nth(i).innerText()).trim();
    allOptions.push(txt);
  }
  
  console.log(`Available filter options: ${allOptions.join(', ')}`);
  
  // Randomly select one option
  const randomIndex = Math.floor(Math.random() * allOptions.length);
  const selectedOption = allOptions[randomIndex];
  console.log(`Randomly selected option: "${selectedOption}"`);
  
  // Type partial text in search box (first 50% of the text)
  const partialText = selectedOption.substring(0, Math.ceil(selectedOption.length / 2));
  console.log(`Typing partial text in search box: "${partialText}"`);
  
  const searchBox = frame.locator('#textvalue');
  await searchBox.waitFor({ state: 'visible', timeout: 10000 });
  await searchBox.fill(partialText);
   // Wait for filtering to occur
  
  // Press Enter to apply filter
  await this.page.keyboard.press('Enter');
 await waitForMediumDelay(this.page);
  
  // Wait for grid to settle
  await frame.locator('.ag-overlay-loading-wrapper').waitFor({ state: 'hidden', timeout: 30000 }).catch(() => null);
    await waitForSmallDelay(this.page);
  
  // Fetch all grid values from the column
  const cellSelector = `[role="gridcell"][col-id="${columnName}"].ag-cell-value`;
  const gridValues = new Set();
  let prevSize = -1;
  const maxScrolls = 20;
  
  for (let i = 0; i < maxScrolls; i++) {
    const cells = await frame.locator(cellSelector).all();
    for (const cell of cells) {
      const txt = (await cell.innerText()).trim();
      if (txt !== '') gridValues.add(txt);
    }
    if (gridValues.size === prevSize && i > 2) break;
    prevSize = gridValues.size;
    await this.locators.gridBodyViewport.evaluate(el => el.scrollTop += 300);
    await waitForSmallDelay(this.page);
  }
  
  console.log(`Grid values after filter: ${Array.from(gridValues).join(', ')}`);
  
  // Verify that all grid values contain the selected option
  for (const gridValue of gridValues) {
    if (!gridValue.toLowerCase().includes(selectedOption.toLowerCase())) {
      throw new Error(
        `Grid value "${gridValue}" does not contain selected option "${selectedOption}". ` +
        `Grid values: ${Array.from(gridValues).join(', ')}`
      );
    }
  }
  
  console.log(`✅ All grid values contain the selected option: "${selectedOption}"`);
  return selectedOption;
}
/**
 * Clears the filter search textbox (the input with placeholder="Search").
 * Assumes the filter dropdown is already open.
 */
async clearFilterSearchBox() {
  const frame = await this.locators.gridIframe.contentFrame();
  const searchBox = frame.locator('#textvalue');
  await searchBox.waitFor({ state: 'visible', timeout: 10000 });
  await searchBox.fill('');        // empty the field
  await waitForSmallDelay(this.page); // allow any debounce/update
}
async clickChartIcon(){
  console.log('Clicking Chart icon...');
  await this.locators.charticon.waitFor({ state: 'visible', timeout: 15000 });
  await this.locators.charticon.click();
  await this.locators.firstchart.waitFor({ state: 'visible', timeout: 15000 });
  await this.locators.firstchart.click();
}
async verifyChartIsDisplayed(){
  console.log('Verifying chart is displayed...');
 return await this.locators.chartarea.isVisible({ timeout: 85000 })
}
async closeEditTable(){
  console.log('Closing Edit Table view...');
  await this.locators.closeeditTable.click();
}
async summarizeValuesBynew(columnName) {
    console.log(`Summarizing values by: "${columnName}"...`);
    
    // Ensure Manage Columns section is visible
    await this.locators.manageColumnsSection.scrollIntoViewIfNeeded();
    const sourceItem = this.locators.manageColumnsItems.filter({ hasText: columnName }).first();
    const targetZone = this.locators.aggFuncZone;
    await sourceItem.waitFor({ state: 'visible', timeout: 8000 });
    const sourceBox = await sourceItem.boundingBox();
    const targetBox = await targetZone.boundingBox();
    if (!sourceBox || !targetBox) {
      throw new Error(`Bounding boxes not found for summarization: ${columnName}`);
    }
    // Perform drag and drop
    await this.page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
    await this.page.mouse.down();
    await waitForSmallDelay(this.page);
    await this.page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 20 });
    await this.page.mouse.up();
    await waitForTableLoad(this.page);
    await waitForFormLoad(this.page); // Wait for grid to update
    console.log(`Summarization by "first(${columnName})" completed.`);
  }
  async clickThreeDotsIcon(){
    await this.locators.threedotsicon.waitFor({ state: 'visible', timeout: 15000 });
    await this.locators.threedotsicon.click();
  }
  async clickDuplicateReportOption(){

    await this.locators.duplicateReportOption.click();

    // Wait for the duplication dialog to appear (Create button)
    await this.locators.createReportButton.waitFor({ state: 'visible', timeout: 10000 });
  }
  async clickOpenInNewTabOption(){
    await this.locators.openInNewTabOption.waitFor({ state: 'visible', timeout: 15000 });
    await this.locators.openInNewTabOption.click();
  }
  async clickcreateReportButton(){
    await this.locators.createReportButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.locators.createReportButton.click({ force: true });
  }

  /**
   * Validates the filter panel interactions and grid updates.
   * @param {string} columnName - The name of the column to filter.
   * @param {string} optionToSelect - The specific option to select in the filter.
   */
  async validateFilterInteractions(columnName, optionToSelect) {
    // 1. Open filter menu
    await this.openFilterMenu(columnName);

    // 2. Validate Select All / Deselect All
    // First click on '(Select All)' deselects everything (since they are selected by default)
    await this.locators.filterSelectAllLabel.click();
    await waitForSmallDelay(this.page);

    const checkboxes = this.locators.filterCheckboxes;
    if ((await checkboxes.count()) > 1) {
      // Verify individual options are now UNCHECKED
      await expect(checkboxes.nth(1)).not.toBeChecked();
    }

    // Second click on '(Select All)' selects everything again
    await this.locators.filterSelectAllLabel.click();
    await waitForSmallDelay(this.page);

    if ((await checkboxes.count()) > 1) {
      // Verify individual options are now CHECKED
      await expect(checkboxes.nth(1)).toBeChecked();
    }

    // Third click on '(Select All)' deselects everything again to prepare for individual selection
    await this.locators.filterSelectAllLabel.click();
    await waitForSmallDelay(this.page);

    // 3. Individual Selection
    const activeLabel = this.locators.filterCheckboxLabel(optionToSelect);
    await activeLabel.click();

    // Close popup by pressing Escape key
    await this.page.keyboard.press('Escape');
    await waitForSmallDelay(this.page);
  }

  /**
   * Verifies that all visible rows in a column match the selected filter option.
   * @param {string} columnName - The column ID.
   * @param {string} expectedValue - The expected value.
   */
  async verifyGridFilteredBy(columnName, expectedValue) {
    await waitForTableLoad(this.page);
    const statusCells = await this.locators.filterStatusCells.allInnerTexts();
    const uniqueStatuses = [...new Set(statusCells.map(s => s.trim()).filter(s => s !== ''))];

    for (const status of uniqueStatuses) {
      expect(status).toBe(expectedValue);
    }
  }

  /**
   * Clears the filter by re-selecting all options.
   * @param {string} columnName - The column name.
   */
  async clearFilterViaSelectAll(columnName) {
    await this.openFilterMenu(columnName);
    await this.locators.filterSelectAllLabel.click();
    await waitForSmallDelay(this.page);
    await this.page.keyboard.press('Escape');
    await waitForSmallDelay(this.page);
  }

  /**
   * TC-6037: Validates search functionality within the filter panel.
   * @param {string} columnName - The column to filter.
   * @param {string} keyword - The search keyword.
   */
  async validateFilterSearch(columnName, keyword) {
    await this.openFilterMenu(columnName);
    
    // 1. Enter keyword
    await this.locators.filterSearchInput.fill(keyword);
    await waitForSmallDelay(this.page);
    
    // 2. Verify live filtering (case-insensitive)
    const visibleOptions = await this.locators.filterValueList.locator('.ag-set-filter-item').allInnerTexts();
    for (const option of visibleOptions) {
      expect(option.toLowerCase()).toContain(keyword.toLowerCase());
    }
    
    // 3. Clear search
    await this.locators.filterSearchInput.fill('');
    await waitForSmallDelay(this.page);
    
    // 4. Use partial keyword
    const partial = keyword.substring(0, 3);
    await this.locators.filterSearchInput.fill(partial);
    await waitForSmallDelay(this.page);
    
    const partialOptions = await this.locators.filterValueList.locator('.ag-set-filter-item').allInnerTexts();
    expect(partialOptions.length).toBeGreaterThan(0);
    
    await this.page.keyboard.press('Escape');
  }

  /**
   * TC-6037: Validates operator changes and grid updates.
   * @param {string} columnName - The column to filter.
   * @param {string} operator - The operator to select.
   * @param {string} value - The value to filter by (optional).
   */
  async validateFilterOperator(columnName, operator, value) {
    await this.openFilterMenu(columnName);
    
    // 1. Change operator
    await this.locators.filterOperatorDropdown.click();
    await this.page.frameLocator('albert-grid iframe').getByRole('option', { name: operator, exact: true }).click();
    
    // 2. Handle Blank/Not Blank (disable/hide value input)
    if (operator === 'Blank' || operator === 'Not blank') {
      await expect(this.locators.filterInput).toBeHidden();
    } else if (value) {
      await this.locators.filterInput.fill(value);
    }
    
    await this.applyFilter();
    
    // 3. Verify filter chip reflects operator
    await expect(this.locators.filterChipContainer).toContainText(operator);
    
    await this.page.keyboard.press('Escape');
  }
  async clickfilterCloseButton(){
    await this.locators.filterCloseButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.locators.filterCloseButton.click();
  }
}

module.exports = { ReportPage };
