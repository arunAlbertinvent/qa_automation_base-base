// this below test is for project creation
import { webTest, expect } from '../../fixture/web.fixture.js';
import { BasePage } from '../../pageobjects/BasePage.js';
import fs from 'fs';
import { updateSpecificDataType } from '../../testdata/dataSetGenerator.js';

// Generate project-specific data before running tests
updateSpecificDataType('project', true);

// Load test data
const testData = JSON.parse(fs.readFileSync('testdata/testdata.json', 'utf8'));

console.log('Project data loaded:', testData.projects);

webTest.describe('Project Creation Tests', () => {
  webTest('should create project and add parameter group', { tag: ['@smoke', '@TC001'] }, async ({ page }) => {
    const basePage = new BasePage(page);
    const projectPage = basePage.Project;

    await projectPage.createProjectFromDropdown(testData.projects.project1.name);
    console.log('EXECUTION DONE for TC001: should create project and add parameter group \n');
  });
});
