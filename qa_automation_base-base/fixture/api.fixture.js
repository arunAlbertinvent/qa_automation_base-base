import { test as base } from '@playwright/test';
import { createApiContext } from '../api/context/apiContext.js';
import { apiFactory } from '../api/apiFactory.js';
import { loginPayload } from '../api/payloads/auth.payload.js';
import { createProjectPayload } from '../api/payloads/project.payload.js';
import { createReportPayload } from '../api/payloads/report.payload.js';
import { loadEnv } from '../utils/env.util.js';
import fs from 'fs';

// Load environment variables
loadEnv();

// Function to update fetchedCreatedData.json with latest project data
function updateFetchedCreatedData(projectData) {
  const filePath = './testdata/fechedCreatedData.json';
  
  try {
    // Read existing data or create new structure
    let existingData;
    try {
      const fileContent = fs.readFileSync(filePath, 'utf8');
      existingData = JSON.parse(fileContent);
    } catch (error) {
      // If file doesn't exist or is invalid, create new structure
      existingData = {
        projects: [],
        Notebooks: []
      };
    }
    
    // Replace projects array with new project data (latest one only)
    existingData.projects = [{
      name: projectData.description,
      description: projectData.description,
      createdDate: projectData.Created?.at || new Date().toISOString(),
      projectId: projectData.projectId,
      albertId: projectData.albertId
    }];
    
    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(existingData, null, 2), 'utf8');
    console.log(`✅ Updated fetchedCreatedData.json with project: ${projectData.albertId}`);
    
  } catch (error) {
    console.error('❌ Failed to update fetchedCreatedData.json:', error.message);
  }
}

export const apiTest = base.extend({
  apiSetup: async ({ request }, use) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // Login
    const loginPayloadData = loginPayload();
    console.log('Login payload:', loginPayloadData);
    console.log('API_BASE_URL:', process.env.API_BASE_URL);
    
    const loginResponse = await api.auth.login(loginPayloadData);
    console.log('Login response status:', loginResponse.status());
    console.log('Login response headers:', loginResponse.headers());
    
    const responseText = await loginResponse.text();
    console.log('Login response body:', responseText);
    
    if (loginResponse.ok()) {
      const loginBody = JSON.parse(responseText);
      const token = loginBody[0].jwt; // Extract JWT from array response
      process.env.JWT_TOKEN = token;
      
      // Extract cookies from login response
      const cookies = loginResponse.headers()['set-cookie'] || [];
      console.log("Login cookies:", cookies);
      
      // Update context with JWT token
      const authenticatedContext = { ...apiContext, jwt: token };
      const authenticatedApi = apiFactory(authenticatedContext);
      
      // Create location
      const locationId = await authenticatedApi.location.createLocation();
      console.log("Created location:", locationId);

      // Create project with dynamic location
      const projectPayload = createProjectPayload({
        Locations: [{ id: locationId }]
      });
      const projectResult = await authenticatedApi.project.createProject(projectPayload);
      
      console.log("Created project:", projectResult.body);

      // Create report
      const isTC6041 = base.info().project.metadata?.tag?.includes('@tc6041') || 
                       base.info().title.includes('TC-6041');
      
      const reportPayload = createReportPayload(isTC6041 ? { reportTypeId: "ALB#RET47" } : {});
      const reportResult = await authenticatedApi.report.createReport(reportPayload);
      console.log("Created report:", reportResult.albertId);

      // Update fetchedCreatedData.json with latest project data
      updateFetchedCreatedData(projectResult.body);

      await use({
        token: process.env.JWT_TOKEN,
        project: projectResult.body,
        projectId: projectResult.projectId,
        locationId,
        reportId: reportResult.albertId,
        cookies
      });

      // Cleanup
      if (reportResult?.albertId) {
        console.log(`\n🧹 Fixture Teardown: Deleting report ${reportResult.albertId}`);
        try {
          await authenticatedApi.report.deleteReport(reportResult.albertId);
          console.log(`✅ Fixture Teardown: Report ${reportResult.albertId} deleted successfully.`);
        } catch (error) {
          console.error(`❌ Fixture Teardown: Failed to delete report ${reportResult.albertId}:`, error.message);
        }
      }

      if (projectResult?.body?.albertId) {
        console.log(`\n🧹 Fixture Teardown: Deleting project ${projectResult.body.albertId} (ID: ${projectResult.projectId})`);
        try {
          const deleteResult = await authenticatedApi.project.deleteProjectByAlbertId(projectResult.body.albertId);
          console.log(`✅ Fixture Teardown: Project ${projectResult.body.albertId} deleted successfully. Status: ${deleteResult.response.status()}`);
        } catch (error) {
          console.error(`❌ Fixture Teardown: Failed to delete project ${projectResult.body.albertId}:`, error.message);
        }
      }
      if (locationId) {
        await authenticatedApi.location.deleteLocation(locationId);
      }
    } else {
      throw new Error(`Login failed: ${loginResponse.status()} - ${responseText}`);
    }
  }
});
