import { test, expect } from '@playwright/test';
import { createApiContext } from '../../api/context/apiContext.js';
import { apiFactory } from '../../api/apiFactory.js';
import { createProjectPayload } from '../../api/payloads/project.payload.js';
import { loginPayload } from '../../api/payloads/auth.payload.js';
import { loadEnv } from '../../utils/env.util.js';

// Load environment variables
loadEnv();

test.describe('Project Creation API Tests', () => {
  test('Project creation API works', { tag: ['@PROJECT', '@API', '@TC002'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // First authenticate to get JWT token
    const loginResponse = await api.auth.login(loginPayload());
    const loginBody = await loginResponse.json();
    const jwtToken = loginBody[0].jwt;

    // Update context with JWT token
    const authenticatedContext = { ...apiContext, jwt: jwtToken };
    const authenticatedApi = apiFactory(authenticatedContext);

    const payload = createProjectPayload();
    console.log("Project payload:", payload);

    const response = await authenticatedApi.project.createProject(payload);
    console.log("Response status:", response.status());
    console.log("Response body:", await response.text());

    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.projectName).toBe(payload.projectName);
    console.log("Created project:", { id: body.id, projectName: body.projectName });
  });

  test('Project creation returns required fields', { tag: ['@PROJECT', '@API', '@TC003'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // First authenticate to get JWT token
    const loginResponse = await api.auth.login(loginPayload());
    const loginBody = await loginResponse.json();
    const jwtToken = loginBody[0].jwt;

    // Update context with JWT token
    const authenticatedContext = { ...apiContext, jwt: jwtToken };
    const authenticatedApi = apiFactory(authenticatedContext);

    const payload = createProjectPayload();

    const response = await authenticatedApi.project.createProject(payload);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body).toHaveProperty('projectName');
    expect(body).toHaveProperty('description');
    expect(body).toHaveProperty('createdDate');
    console.log("Project fields:", { id: body.id, projectName: body.projectName, createdDate: body.createdDate });
  });

  test('Project creation with custom data', { tag: ['@PROJECT', '@API', '@TC004'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // First authenticate to get JWT token
    const loginResponse = await api.auth.login(loginPayload());
    const loginBody = await loginResponse.json();
    const jwtToken = loginBody[0].jwt;

    // Update context with JWT token
    const authenticatedContext = { ...apiContext, jwt: jwtToken };
    const authenticatedApi = apiFactory(authenticatedContext);

    const customPayload = createProjectPayload({
      projectName: 'Test Project API',
      description: 'This is a test project created via API'
    });

    const response = await authenticatedApi.project.createProject(customPayload);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.projectName).toBe('Test Project API');
    expect(body.description).toBe('This is a test project created via API');
    console.log("Custom project created:", { projectName: body.projectName, description: body.description });
  });

  test('Project Update with custom data', { tag: ['@PROJECT', '@API', '@TC005'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    // First authenticate to get JWT token
    const loginResponse = await api.auth.login(loginPayload());
    const loginBody = await loginResponse.json();
    const jwtToken = loginBody[0].jwt;

    // Update context with JWT token
    const authenticatedContext = { ...apiContext, jwt: jwtToken };
    const authenticatedApi = apiFactory(authenticatedContext);

    const customPayload = createProjectPayload({
      projectName: 'Test Project API',
      description: 'Automation updated project'
    });

    const response = await authenticatedApi.project.updateProject(1, customPayload);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.projectName).toBe('Test Project API');
    expect(body.description).toBe('Automation updated project');
    console.log("Custom project updated:", { projectName: body.projectName, description: body.description });
  });
});