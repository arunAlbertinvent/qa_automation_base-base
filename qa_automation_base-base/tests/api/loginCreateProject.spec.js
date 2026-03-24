import { test, expect } from '@playwright/test';
import { loadEnv } from '../../utils/env.util.js';

loadEnv();

const BASE_URL = 'https://staging.albertinventdev.com';

async function getJwt(request) {
  const email = process.env.EMAIL || process.env.API_USERNAME || process.env.email;
  const authCode = process.env.AUTH_CODE || process.env.CODE || process.env.API_PASSWORD;

  if (!email) {
    throw new Error('Missing EMAIL/API_USERNAME environment variable');
  }

  if (!authCode) {
    throw new Error('Missing AUTH_CODE/CODE/API_PASSWORD environment variable');
  }

  const response = await request.post(`${BASE_URL}/api/v3/login`, {
    data: {
      email,
      authCode,
      tenantId: 'TEN1'
    }
  });

  expect(response.ok()).toBeTruthy();

  const body = await response.json();
  expect(Array.isArray(body)).toBeTruthy();
  expect(body[0]).toHaveProperty('jwt');

  return body[0].jwt;
}

async function createProject(request) {
  const jwt = await getJwt(request);

  const apiContext = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
      'x-alb-language': 'en'
    }
  });

  const projectName = `Auto_Project_${Date.now()}`;

  const response = await apiContext.post('/api/v3/projects', {
    data: {
      description: projectName,
      prefix: 'MO',
      class: 'private',
      Locations: [{ id: 'LOC10' }],
      ACL: [],
      Metadata: {
        string24: 'test-52',
        number100: 2004
      }
    }
  });

  return { response, projectName };
}

test.describe('Login + Project Creation API', () => {
  test('Login API returns JWT', { tag: ['@API', '@AUTH', '@PROJECT', '@TC_NEW_001'] }, async ({ request }) => {
    const jwt = await getJwt(request);

    expect(jwt).toBeTruthy();
    expect(jwt.length).toBeGreaterThan(20);
  });

  test('Create Project API works with JWT', { tag: ['@API', '@PROJECT', '@TC_NEW_002'] }, async ({ request }) => {
    const { response, projectName } = await createProject(request);

    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    console.log('Create project response:', body);

    expect(body).toHaveProperty('id');
    expect(body).toHaveProperty('description');
    expect(body.description).toBe(projectName);
  });
});
