import { test } from '@playwright/test';
import { createApiContext } from '../../api/context/apiContext.js';
import { apiFactory } from '../../api/apiFactory.js';
import { loginPayload } from '../../api/payloads/auth.payload.js';
import { createProjectPayload } from '../../api/payloads/project.payload.js';
import { loadEnv } from '../../utils/env.util.js';

// Load environment variables
loadEnv();

test.describe('Delete Project by Albert ID API Tests', () => {
  test('Delete project by Albert ID', async ({ request }) => {
    // Setup API context and login
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // Login
    const loginPayloadData = loginPayload();
    const loginResponse = await api.auth.login(loginPayloadData);

    if (!loginResponse.ok()) {
      throw new Error(`Login failed: ${loginResponse.status()}`);
    }

    const loginBody = await loginResponse.json();
    const token = loginBody[0].jwt;

    // Update context with JWT token
    const authenticatedContext = { ...apiContext, jwt: token };
    const authenticatedApi = apiFactory(authenticatedContext);

    // Create a project first to get its Albert ID
    const locationId = await authenticatedApi.location.createLocation();
    const projectPayload = createProjectPayload({
      Locations: [{ id: locationId }]
    });
    const projectResult = await authenticatedApi.project.createProject(projectPayload);

    console.log('Created project:', projectResult.body);
    const albertId = projectResult.body.albertId;
    console.log('Project Albert ID to delete:', albertId);

    // Delete the project by Albert ID
    const deleteResult = await authenticatedApi.project.deleteProjectByAlbertId(albertId);

    console.log('Delete response status:', deleteResult.response.status());
    console.log('Delete response body:', deleteResult.body);

    // Verify deletion was successful
    test.expect(deleteResult.response.status()).toBe(204);

    // Cleanup location
    if (locationId) {
      await authenticatedApi.location.deleteLocation(locationId);
    }
  });

  test('Attempt to delete non-existent project by Albert ID', async ({ request }) => {
    // Setup API context and login
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // Login
    const loginPayloadData = loginPayload();
    const loginResponse = await api.auth.login(loginPayloadData);

    if (!loginResponse.ok()) {
      throw new Error(`Login failed: ${loginResponse.status()}`);
    }

    const loginBody = await loginResponse.json();
    const token = loginBody[0].jwt;

    // Update context with JWT token
    const authenticatedContext = { ...apiContext, jwt: token };
    const authenticatedApi = apiFactory(authenticatedContext);

    // Try to delete a non-existent project
    const nonExistentAlbertId = 'PROP999999';
    const deleteResult = await authenticatedApi.project.deleteProjectByAlbertId(nonExistentAlbertId);

    console.log('Delete response status for non-existent project:', deleteResult.response.status());
    console.log('Delete response body for non-existent project:', deleteResult.body);

    // Should return 404 or similar error for non-existent project
    test.expect(deleteResult.response.status()).toBe(404);
  });
});
