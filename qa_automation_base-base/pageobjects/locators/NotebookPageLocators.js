class NotebookPageLocators {
  constructor(page) {
    this.page = page;

    // Frame for project context (same as in ProjectPageLocators)
    this.projectFrame = page.frameLocator('albert-alproject iframe');

    // Left panel Notebook link inside project iframe
    this.notebookLink = this.projectFrame.getByRole('link', { name: 'Notebook' });
    this.notebookTabActive = this.projectFrame.locator("//a[@class='active']/span[text()='Notebook']");

    // "Create Notebook" button inside Notebook view
    this.createNotebookButton = this.projectFrame.getByRole('button', { name: 'Create Notebook' });

    // Notebook list: "Untitled Notebook" cards
    this.untitledNotebookCards = this.projectFrame.locator("//div[@class='list_text']/..//div[text()='Untitled Notebook']");

    // Default paragraph block inside the created notebook
    this.paragraphBlock = this.projectFrame.locator("//div[@id='block_Praragraph']");
    this.paragraphBlockActive = this.projectFrame.locator("//div[@class='ce-block ce-block--focused placeActive']");
    this.deleteButton = this.projectFrame.locator("//button[text()='Delete']");

    // Template selection flow
    this.selectTemplateTrigger = this.projectFrame.getByText('Select a template');
    this.createdByMeFilter = this.projectFrame.getByText('Created by me');
    // this.AutomationQATemplate = this.projectFrame.getByText('AutomationQA').first();
    this.AutomationQATemplate = this.projectFrame.locator("(//div[text()='AutomationQA'])[1]");

    // Be tolerant to minor wording/prefix changes in the verification text
    this.templateVerificationText = this.projectFrame.getByText("text to verify the functionality using script");
    this.templateListItem = this.projectFrame.locator("(//*[text()='Untitled Notebook'])[1]");

    // Notebook title and list locators
    this.notebookNameInput = this.projectFrame.locator('#notebookName');
    this.notebookListContainer = this.projectFrame.locator('#cdk-drop-list-0');

    // Inline formatting / editor locators
    this.editorRoot = this.projectFrame.locator('#editorjs');
    this.addLinkInput = this.projectFrame.getByRole('textbox', { name: 'Add a link' });
    this.boldTextLocator = (text) => this.editorRoot.locator('b', { hasText: text });
    // Italic can be rendered as <i> or <em> depending on editor implementation
    this.italicTextLocator = (text) => this.editorRoot.locator('i, em', { hasText: text });
    this.linkTextLocator = (text, href) =>
      this.editorRoot.locator(`a[href="${href}"]`, { hasText: text });

    // Delete confirmation dialog inside notebook editor
    this.deleteDialog = this.projectFrame.locator("//div[contains(text(),' Are you sure you want to delete')]");
    this.deleteDialogCancelButton = this.projectFrame.getByRole('button', { name: 'Cancel' });
    this.deleteDialogDeleteButton = this.projectFrame.getByRole('button', { name: 'Delete' });

    // Notebook header menu + download + notification
    this.notebookMenuButton = this.projectFrame.locator("//div[@class='created_more']");
    this.downloadNotebookOption = this.projectFrame.getByText('Download Notebook');
    this.downloadSuccessToast = this.projectFrame.getByText('Downloaded Successfully');

    // Project navigation locators
    this.projectMenuIcon = page.locator('#project-menu').getByRole('img');
    this.allProjectViewsLink = page.getByRole('link', { name: 'All Project Views' });
    this.filterCloseIcon = page.locator("[icon='ion:close']").first();
    this.filterButton = page.getByRole('button', { name: 'Filter' });
    this.createdByFilterRow = page.locator('div').filter({ hasText: 'Created By' }).nth(5);
    this.currentUserCheckbox = page.getByRole('checkbox', { name: 'Select Current User' });

    this.projectTitleLocator = (projectname) =>
      this.projectFrame.locator(`//div[text()=' ${projectname} ']`);

    // Full Width toggle locators
    this.moreOptionsButton = this.projectFrame.locator("//div[@class='created_more']");
    this.moreOptionsButtonDropdown = this.projectFrame.locator("//div[@class='tippy-box']");
    this.fullWidthOption = this.projectFrame.locator("//span[text()='Full Width']");
    this.notebookContainerDefault = this.projectFrame.locator("//div[@class='note-book-container side-open viewport-desktop full-off']");
    this.notebookContainerFull = this.projectFrame.locator("//div[@class='note-book-container side-open viewport-desktop full-on']");

    // Microsoft Office blocks locators
    this.editorContent = this.projectFrame.locator('.cdx-block');
    this.slashCommandMenu = this.projectFrame.locator('.tippy-box');
    this.microsoftWordOption = this.projectFrame.locator("//div[@id='quick_Microsoft Word']");
    this.microsoftPowerPointOption = this.projectFrame.locator("//div[@id='quick_Microsoft Powerpoint']");
    this.microsoftExcelOption = this.projectFrame.locator("//div[@id='quick_Microsoft Excel']");

    // File name verification locators
    this.wordDocumentTitle = this.projectFrame.locator("//div[@class='cdx-attaches__wopi-title']//span[contains(text(),'Document')]");
    this.powerpointDocumentTitle = this.projectFrame.locator("//div[@class='cdx-attaches__wopi-title']//span[contains(text(),'Powerpoint')]");
    this.excelDocumentTitle = this.projectFrame.locator("//div[@class='cdx-attaches__wopi-title']//span[contains(text(),'Book')]");

    // Text input locators
    this.editorInput = this.projectFrame.locator('.ce-paragraph');

    // Office block Open in Web locators
    this.openInWordWeb = this.projectFrame.locator("//div[text()='Open in Word for the Web']");
    this.openInExcelWeb = this.projectFrame.locator("//div[text()='Open in Excel for the Web']");
    this.openInPowerPointWeb = this.projectFrame.locator("//div[text()='Open in PowerPoint for the Web']");

    // Word web editor locators
    // this.wordWebEditor = this.projectFrame.locator("//p[@class='Paragraph']");
    this.wordWebEditor = page.locator("//p[@class='Paragraph']");
    // this.wordLastSaved = this.projectFrame.locator("//span[text()='Document1']/..//div[@aria-label=' Last saved: Just now']");
    this.wordLastSaved = page.locator("//span[text()='Document1']/..//div[@aria-label=' Last saved: Just now']");

    // Excel web editor locators
    this.excelWebEditor = this.projectFrame.locator("//div[@role='gridcell']");
    this.excelFirstCell = this.projectFrame.locator("//div[@role='gridcell' and @data-col='0' and @data-row='0']");
    this.excelSavedStatus = this.projectFrame.locator("//span[text()='Book1']//..//span[contains(text(),'Saved')]");

    // PowerPoint web editor locators
    this.powerPointWebEditor = this.projectFrame.locator("//div[@contenteditable='true']");
    this.powerPointEditTitle = this.projectFrame.locator("//span[text()='Click to add title']");
    this.powerPointSavedStatus = this.projectFrame.locator("//span[text()='Powerpoint1']//..//span[contains(text(),'Saved')]");

    // Task ID tag functionality locators
    this.tippyContent = this.projectFrame.locator("//div[@class='tippy-content']");
    this.taskOption = this.projectFrame.locator("(//div[text()='Task']//parent::div//div)[2]");
    this.taskLink = this.projectFrame.locator("//div[@id='block_Praragraph']//span[@data-type='TASK']");
    this.generalTaskText = this.projectFrame.locator("//div[contains(text(),'TASK')]");

    // Inventory tag functionality locators
    this.inventoryHeader = this.projectFrame.locator("//div[contains(text(),'Inventory')]");
    // this.inventoryOption = this.projectFrame.locator("//span[contains(text(),'C42327')]");
    this.inventoryOption = this.projectFrame.locator("(//div[text()='Inventory']/..//div)[2]");

    // this.inventoryLink = this.projectFrame.locator("//div[@id='block_Praragraph']//span[contains(text(),'C42327')]");
    this.inventoryLink = this.projectFrame.locator("//div[@class='ce-block__content']//span[text()=' | ']");

    this.inventoryHeaderText = this.projectFrame.locator("//div[@class='popover-header']/..//div[text()='INVENTORY']");

    // @mention user functionality locators
    this.collaboratorsHeader = this.projectFrame.locator("//div[contains(text(),'Collaborators in')]");
    this.appstoreOption = this.projectFrame.locator("//ul//span[contains(text(),'Appstore')]");
    this.appstoreMention = this.projectFrame.locator("//div[@id='block_Praragraph']//span[contains(text(),'Appstore')]");

    // Slash command menu options for different block types
    // Use a specific quick-insert entry for Heading 2 to avoid strict mode violations
    this.heading2Option = this.projectFrame.locator('[id="quick_Heading 2"]').getByText('Heading 2');
    this.checklistOption = this.projectFrame.locator("//div[@id='quick_Checklist']");
    this.tableOption = this.projectFrame.locator("//div[@id='quick_Table']");
    this.fileOption = this.projectFrame.locator("//div[@id='quick_File']");
    this.imageOption = this.projectFrame.locator("//div[@id='quick_Image']");

    // Heading verification
    this.heading2ByText = (text) => this.projectFrame.locator('h2', { hasText: text });

    // Checklist verification (checked item)
    this.UncheckedChecklistItem = this.projectFrame.locator("//div[@class='cdx-checklist__item-checkbox']");
    this.checkedChecklistItem = this.projectFrame.locator("//div[contains(@class,'checklist__item--checked')]");

    // Table and its controls
    this.tableElement = this.projectFrame.locator('table').first();
    this.tableAddButtons = this.projectFrame.getByText('+');
    // this.tableAddColumnButton = this.tableAddButtons.first();
    this.tableAddColumnButton = this.projectFrame.locator("//div[@class='tc-add-column']");
    // this.tableAddRowButton = this.tableAddButtons.nth(1);
    this.tableAddRowButton = this.projectFrame.locator("//div[@class='tc-add-row']");
    this.tableCell = this.tableElement.locator("(//div[@class='tc-cell'])[1]").first();


    // File and image uploads
    this.fileUploadInput = this.projectFrame.locator('input[type="file"]').first();
    this.imageUploadInput = this.projectFrame.locator('input[type="file"]').last();
    this.uploadedTextFile = this.projectFrame.locator("//span[text()='uploadTextFile']");
    this.uploadedImageFile = this.projectFrame.locator("//a[@class='image-tool__download-success']");

    // Chemical Drawing and Synthesis locators
    this.moreIcon = this.projectFrame.locator('#moreIcon').first();
    this.chemicalDrawOption = this.projectFrame.locator('[id="quick_Chemical Draw"]');
    this.addChemicalDrawingOption = this.projectFrame.getByText('Add chemical drawing');
    
    // Synthesis iframe locators
    this.synthesisFrame = page.frameLocator('albert-alsynthesis iframe');
    this.template0 = this.synthesisFrame.getByTestId('template-0');
    this.template3 = this.synthesisFrame.getByTestId('template-3');
    this.template4 = this.synthesisFrame.getByTestId('template-4');
    this.canvas = this.synthesisFrame.getByTestId('canvas');
    this.reactionPlus = this.synthesisFrame.getByTestId('reaction-plus');
    this.reactionArrowOpenAngle = this.synthesisFrame.getByTestId('reaction-arrow-open-angle');
    this.createReactionTableOption = this.synthesisFrame.getByText('Create Reaction Table and');
    this.scrolldownArrowButton = this.synthesisFrame.locator('[class*="ArrowScroll-module_down"]');
    
    // Dynamic reaction table column locator
    this.reactionTableColumn = (colId) => this.synthesisFrame.locator(`//div[normalize-space()='Reaction Table']/ancestor::div//div[@col-id='${colId}' and @role='columnheader']`);
    
    // Dynamic product table column locator
    this.productTableColumn = (colId) => this.synthesisFrame.locator(`//div[normalize-space()='']/../..//div[@col-id='${colId}' and @role='columnheader']`);
    
    // Similar Structures and Molecular Attributes dropdown
    this.similarStructuresDropdown = this.synthesisFrame.locator("//div[text()='Similar Structures and Molecular Attributes']/../..//div[@class='Dropdown-control']");
    
    // Dropdown options
    this.dropdownOptions = this.synthesisFrame.locator('.Dropdown-menu .Dropdown-option');
    
    // Grid elements for verification
    this.gridCellRank = this.synthesisFrame.locator('[role="gridcell"][col-id="rank"]');
    this.similarStructuresGrid = this.synthesisFrame.locator("//div[text()='Similar Structures and Molecular Attributes']");
    
    // Ketcher structure inventory name locator
    this.ketcherStructureInventoryName = this.synthesisFrame.locator('[class="ketcher-structure-inventory-name"]');
    
    // Chemical Draw block locators
    this.chemicalDrawBlock = this.page.getByText('Chemical Draw Block');
    this.pencilIcon = this.page.locator('[operationid="showFormPopover"]').first();
    this.enterValueTextbox = this.page.getByRole('textbox', { name: 'Enter value' });
    this.saveButton = this.page.getByRole('button', { name: 'Save' });
    this.closeButton = this.page.locator('maya-form').getByRole('button', { name: 'Close' });
    
    // Notebook frame locators for ketcher blocks
    this.notebookFrame = this.page.frameLocator('[src*="notebook"]');
    this.ketcherBlockEditMode = this.notebookFrame.locator('div.ce-ketcher-block-edit-mode-image');
    this.reactionWorksheet = this.notebookFrame.locator('//div[text()="Reaction Worksheet"]');
    this.ketcherAccordionContent = this.notebookFrame.locator('.ce-ketcher-accordion-content');
    
    // Synthesis frame toolbar locators
    this.leftToolbarButtons = this.synthesisFrame.locator('[data-testid="left-toolbar-buttons"]');
    this.bottomToolbarButtons = this.synthesisFrame.locator('[data-testid="bottom-toolbar"]');
    this.rightToolbarButtons = this.synthesisFrame.locator('[data-testid="right-toolbar"]');
    this.topToolbarButtons = this.synthesisFrame.locator('[data-testid="top-toolbar"]');
    this.closeChemicalDrawButton = this.page.locator(':text-is("Close")');
    this.expandNotebookButton =this.notebookFrame.locator('.ce-ketcher-block-inner-items-action-edit-mode');
    // File block (Microsoft Word) + filename editing
    this.moreIconButton = this.projectFrame.locator("//div[@id='moreIcon']");
    this.microsoftWordOption = this.projectFrame.locator("//div[text()='Microsoft Word']");
    this.fileTitleSpan = this.projectFrame.locator("//div[@class='cdx-attaches__wopi-title']//span");
    this.fileTitleSpanByText = (text) =>
      this.projectFrame.locator(`//div[@class="cdx-attaches__wopi-title"]//span[text()='${text}']`);
    this.fileTitleInput = this.projectFrame.locator("//input[@class='cdx-attaches__rename-input']");
    this.editFilenameButton = this.projectFrame.locator("//div[@class='cdx-attaches__wopi-title']/span[contains(@class,'edit-icon')]");
    this.saveBtn = this.projectFrame.locator("//button[text()='Save']");
  }
}

module.exports = { NotebookPageLocators };
