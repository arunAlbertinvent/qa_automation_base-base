import { expect } from '@playwright/test';
import { DashboardPageLocators } from '../locators/DashboardPageLocators';

export class DashboardPage {
    constructor(page) {
        this.page = page;
        this.locators = new DashboardPageLocators(page);
    }

    async isCurrentPage() {
        await this.locators.projectsButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.locators.mdmButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.locators.rightHearder.waitFor({ state: 'visible', timeout: 5000 });
    }

    async createProject(ProjectName) {
        await this.locators.projectOption.click();
        await this.locators.NameTextBox.fill(ProjectName);
        await this.locators.createButton.click();
    }

    // Notification functionality methods
    async clickNotificationIcon() {
        await this.locators.notificationIcon.click();
    }

    async verifyNotificationsHeader() {
        await this.locators.notificationsHeader.waitFor({ state: 'visible' }, { timeout: 3000 });
    }

}

module.exports = { DashboardPage };