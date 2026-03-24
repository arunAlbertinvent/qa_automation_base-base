export class DashboardPageLocators {
  constructor(page) {
    this.page = page;

    //headers
    this.rightHearder =page.locator("//div[contains(@class,'nav-right')]")
    this.leftHearder =page.locator("//div[contains(@class,'nav-left')]")

    // Navigation menu locators
    this.projectsButton = page.getByRole('button', { name: 'Projects' });
    this.tasksButton = page.getByRole('link', { name: 'Tasks' });
    this.inventoryButton = page.getByRole('link', { name: 'Inventory' });
    this.reportsButton = page.getByRole('link', { name: 'Reports' });
    this.mdmButton = page.getByRole('button', { name: 'MDM' });

    // Notification locators
    this.notificationIcon = page.locator("//button[contains(@class,'notification')]");
    this.notificationsHeader = page.locator("//div[contains(text(),'Notifications')]");

    // Project creation locators
    this.projectOption = page.locator('albert-alheader').locator('maya-slot.menu').locator('albert-alheader').getByRole('link', { name: 'Project' });
    this.nameTextBox = page.frameLocator('[src*="create"]').locator('#createdescription');
    this.createButton = page.frameLocator('[src*="create"]').getByText('Create', { exact: true });
  }

}

module.exports = { DashboardPageLocators };
