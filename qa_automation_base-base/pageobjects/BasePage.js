import { LoginPage } from './pages/LoginPage';
import { ProjectPage } from './pages/ProjectPage';
import { ParameterGroupsPage } from './pages/ParameterGroupsPage';
import { WorkSheetPage } from './pages/WorkSheetPage';
import { NotebookPage } from './pages/NotebookPage';
import { TasksESignaturePage } from './pages/TasksESignaturePage';
import { ReportPage } from './pages/ReportPage';
import { InventoryPage } from './pages/InventoryPage';
import { DashboardPage } from './pages/DashboardPage';

export class BasePage {
  constructor(page) {
    this.page = page;

    // Initialize all page objects
    this.loginPage = new LoginPage(page);
    this.projectPage = new ProjectPage(page);
    this.parameterGroupsPage = new ParameterGroupsPage(page);
    this.workSheetPage = new WorkSheetPage(page);
    this.notebookPage = new NotebookPage(page);
    this.tasksESignaturePage = new TasksESignaturePage(page);
    this.reportPage = new ReportPage(page);
    this.inventoryPage = new InventoryPage(page);
    this.dashboardPage = new DashboardPage(page);
  }

  // Getters for easy access
  get Login() {
    return this.loginPage;
  }

  get Dashboard() {
    return this.dashboardPage;
  }

  get Project() {
    return this.projectPage;
  }

  get ParameterGroups() {
    return this.parameterGroupsPage;
  }

  get WorkSheet() {
    return this.workSheetPage;
  }

  get Notebook() {
    return this.notebookPage;
  }

  get TasksESignature() {
    return this.tasksESignaturePage;
  }

  get Report() {
    return this.reportPage;
  }

  get Inventory() {
    return this.inventoryPage;
  }

  // Common utility methods
  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  async takeScreenshot(name) {
    await this.page.screenshot({ path: `test-results/screenshots/${name}-${Date.now()}.png` });
  }

  async logAction(action, details = {}) {
    console.log(`[${new Date().toISOString()}] ${action}`, details);
  }
}
