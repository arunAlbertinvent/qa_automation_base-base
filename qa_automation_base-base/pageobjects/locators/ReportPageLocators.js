export class ReportPageLocators {
  constructor(page) {
    this.page = page;

    // Navigation locators
    this.reportsLink = page.getByRole('link', { name: 'Reports' });
    this.searchBox = page.getByRole('searchbox', { name: 'Search' });

    // Report specific locators
    this.reportResult = page.getByText('REP4015');
    this.gridIframe = page.locator('albert-grid iframe');
    this.editTableButton = page.getByText('Edit Table', { exact: true });
    this.hideAllButton = page.locator(':text-is("Hide All")');
    this.showAllButton = page.locator(':text-is("Show All")');

    // Table Setup popup locators
    this.groupRowsByLabel = page.getByText('Group Rows by');
    this.summarizeValuesByLabel = page.getByText('Summarize Values by');
    // Use partial text match for robustness; actual UI label may vary slightly (e.g. "Breakdown by")
    this.breakdownValuesByLabel = page.getByText('Breakdown', { exact: false });
    this.switchColumnsAndRowsButton = page.getByRole('button', { name: 'Switch Columns and Rows' });
    this.manageColumnsSection = page.getByText('Manage Columns');
    this.tableSetupTab = page.getByText('Table Setup', { exact: true });
    this.tableDisplayTab = page.getByText('Table Display', { exact: true });
    this.searchColumnInput = page.locator('#manageColumns input[placeholder="Search"]');
    
    // Toggle locators
    // Using a more robust locator that finds the clickable toggle inside Manage Columns list items
    this.allToggleElements = page.locator('#manageColumns li .toggle, [class*="manage-column"] li .toggle');
    this.manageColumnsList = page.locator('#manageColumns li, [class*="manage-column"] li, .ag-column-select-column');
    this.manageColumnsItems = page.locator('#manageColumns li, [class*="manage-column"] li, .ag-column-select-column');

    // Drop zones for Table Setup
    this.rowGroupZone = page.locator('#rowGroup');
    this.aggFuncZone = page.locator('#aggFunc');
    this.pivotZone = page.locator('#pivot');
    this.aggFunctionDropdown = page.locator('#filterList');
    this.aggFunctionFirstOption = page.locator('#filterList').getByText('first', { exact: true });

    // Search locators in Table Setup
    this.groupRowsAddButton = page.locator('#gridgroupbyrow');
    this.summarizeValuesAddButton = page.locator('#gridsummarizebyvalue');
    this.breakdownValuesAddButton = page.locator('#breakdowncolumnsby');
    this.setupSearchInput = page.getByRole('textbox', { name: 'Search' });
    this.setupSearchResults = page.locator('.lineItem .content .inputText');
    this.setupSearchCloseButton = page.locator('[role="tooltip"]').getByText('Close', { exact: true });
    this.setupSearchTooltip = page.locator('[role="tooltip"]');
    this.smartDropdownListContainer = page.locator('[role="tooltip"], .smart-dropdown-list-container').filter({ has: page.locator('.smart-checkbox, input[type="checkbox"]') });
    this.smartCheckboxes = page.locator('.smart-checkbox, input[type="checkbox"], [type="checkbox"]');
    this.smartDropdownItems = page.locator('.smart-dropdown-item');
    this.dropdownTooltip = page.getByRole('tooltip');
    this.dropdownOptions = page.locator('.lineItem');
    this.dropdownCheckboxes = page.locator('input[type="checkbox"]');
    this.dropdownOptionLabel = page.locator('.inputText');
    
    // Column header menu locators
    this.columnHeaderMenu = page.locator('.ag-header-cell.ag-header-parent-hidden.ag-header-cell-sortable.ag-focus-managed.ag-column-first > .ag-header-cell-comp-wrapper > .ag-cell-label-container > .ag-header-icon > .ag-icon');
    this.hideColumnOption = page.getByText('Hide This Column');

    // Loader locator
    this.gridLoader = page.locator('albert-grid iframe').contentFrame().locator('.loader');

    // Edit Report locators
    this.editReportPencilIcon = page.locator('albert-grid iframe').contentFrame().locator('.icon-hover').first();
    this.addDescriptionButton = page.getByRole('button', { name: 'Add Description' });
    this.reportDescriptionTextarea = page.locator('textarea[name="reportDescription"]');
    this.reportNameInput = page.getByRole('textbox', { name: 'Report Name *' });
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.gridHeading = page.locator('albert-grid iframe').contentFrame().locator('albert-grid-heading');
    this.reportNameInHeading = page.locator('albert-grid iframe').contentFrame().locator('.neutrals-text.title');
    this.reportDescriptionInHeading = page.locator('albert-grid iframe').contentFrame().locator('.reports-header').last();

    // Grid Filtering Locators
    this.filterOperatorCombo = page.frameLocator('albert-grid iframe').getByRole('combobox', { name: 'Filtering operator' }).first();
    this.filterInput = page.frameLocator('albert-grid iframe').getByRole('textbox', { name: 'Filter Value', exact: true }).first();
    this.filterDateFromInput = page.frameLocator('albert-grid iframe').locator('.ag-filter-date-from input');
    this.filterDateToInput = page.frameLocator('albert-grid iframe').locator('.ag-filter-date-to input');
    this.filterWrapper = page.frameLocator('albert-grid iframe').locator('.ag-filter-wrapper');
    this.filterBody = page.frameLocator('albert-grid iframe').locator('.ag-filter-body');
    this.calendarContainer = page.frameLocator('albert-grid iframe').locator('.flatpickr-calendar.open');
    this.calendarYearInput = this.calendarContainer.locator('.numInput.cur-year');
    this.calendarMonthLabel = this.calendarContainer.locator('.flatpickr-current-month .cur-month');
    this.calendarPrevMonth = this.calendarContainer.locator('.flatpickr-prev-month');
    this.calendarNextMonth = this.calendarContainer.locator('.flatpickr-next-month');
    this.gridBodyViewport = page.frameLocator('albert-grid iframe').locator('.ag-body-viewport');

    // Main Filter Locators (Inside Grid Iframe)
    this.mainFilterIcon = page.frameLocator('albert-grid iframe').locator('#filter-container .icon-container');
    this.mainFilterSearchInput = page.frameLocator('albert-grid iframe').locator('input[placeholder*="Search"]').first();
    this.mainFilterFieldItem = (fieldName) => page.frameLocator('albert-grid iframe').locator(`a[field="${fieldName}"]`);
    this.mainFilterOperatorCombo = page.frameLocator('albert-grid iframe').locator('#type');
     // generic column header locator factory (useful for sorting, opening filter, clicking header)
    this.columnHeader = (colId) =>
      page.frameLocator('albert-grid iframe').locator(`[col-id="${colId}"]`);
    this.charticon =page.frameLocator('albert-grid iframe').locator(':text-is("Add Chart")');
    this.firstchart = this.page.locator('.iconcontainer').first();
    this.chartarea = page.frameLocator('albert-grid iframe').locator('.ag-charts-canvas-container')
    this.closeeditTable =page.locator('div.fa_x_small');
    this.threedotsicon =page.frameLocator('albert-grid iframe').locator('[template-id="three-dots-template"]');
    this.duplicateReportOption = page.frameLocator('albert-grid iframe').getByText('Duplicate');
    this.openInNewTabOption = page.frameLocator('albert-grid iframe').locator(':text("Open in a New Tab")');
    this.createReportButton = page.locator('[operationid="onSubmit"]');
    
    // Filter Panel Locators
    this.filterCheckboxLabel = (text) => page.frameLocator('albert-grid iframe').locator('.ag-checkbox-label').filter({ hasText: text });
    this.filterSelectAllLabel = page.frameLocator('albert-grid iframe').locator('.ag-checkbox-label').filter({ hasText: '(Select All)' });
    this.filterCheckboxes = page.frameLocator('albert-grid iframe').locator('.ag-set-filter-item-checkbox input');
    this.filterStatusCells = page.frameLocator('albert-grid iframe').locator('[col-id="Status"].ag-cell-value');
    this.filterChip = (text) => page.frameLocator('albert-grid iframe').locator('.ag-filter-chip, [class*="filter-chip"], .ag-chip, .ag-floating-filter-body, .ag-header-cell').filter({ hasText: text });

    // TC-6037 Locators
    this.filterSearchInput = page.frameLocator('albert-grid iframe').locator('.ag-set-filter-filter input');
    this.filterOperatorDropdown = page.frameLocator('albert-grid iframe').locator('.ag-filter-operator-select');
    this.filterValueList = page.frameLocator('albert-grid iframe').locator('.ag-set-filter-list');
    this.filterChipContainer = page.frameLocator('albert-grid iframe').locator('.ag-filter-chip-container');
    
    // Additional Grid Locators
    this.gridHeaderCell = (colId) => page.frameLocator('albert-grid iframe').locator(`.ag-header-cell[col-id="${colId}"]`);
    this.gridCell = (colId) => page.frameLocator('albert-grid iframe').locator(`[role="gridcell"][col-id="${colId}"].ag-cell-value`);
    this.filterCloseButton = page.frameLocator('albert-grid iframe').locator('button:has-text("Close")').last();
    this.filterOption = (name) => page.frameLocator('albert-grid iframe').getByRole('option', { name, exact: true });
    this.sortIndicator = (colId) => page.frameLocator('albert-grid iframe').locator(`[col-id="${colId}"] .ag-sort-indicator-icon:not(.ag-hidden):not(.ag-sort-order)`);
    this.sortOrderBadge = (colId) => page.frameLocator('albert-grid iframe').locator(`[col-id="${colId}"] .ag-sort-order:not(.ag-hidden)`);
    this.filtercloseButton =page.frameLocator('albert-grid iframe').getByText('Remove Filter')
  }
}

module.exports = { ReportPageLocators };
