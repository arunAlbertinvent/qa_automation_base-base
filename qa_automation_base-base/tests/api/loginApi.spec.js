import { test, expect } from '@playwright/test';
import { createApiContext } from '../../api/context/apiContext.js';
import { apiFactory } from '../../api/apiFactory.js';
import { loginPayload } from '../../api/payloads/auth.payload.js';
import { loadEnv } from '../../utils/env.util.js';

// Load environment variables
loadEnv();

test.describe('Authentication API Tests', () => {
  test('Login API returns valid JWT token', { tag: ['@AUTH', '@API', '@TC001'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    const payload = loginPayload();

    const response = await api.auth.login(payload);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body[0]).toHaveProperty('jwt');
    expect(body[0].jwt.length).toBeGreaterThan(20);
    console.log("body", body);
  });

  test('Login API returns user information', { tag: ['@AUTH', '@API', '@TC002'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    const payload = loginPayload();

    const response = await api.auth.login(payload);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body[0]).toHaveProperty('userid');
    expect(body[0]).toHaveProperty('name');
    expect(body[0]).toHaveProperty('tenantId');
    // Email is inside JWT token, not at response level
    console.log("User info:", { userid: body[0].userid, name: body[0].name, tenantId: body[0].tenantId });
  });

  test('Login API returns refresh token', { tag: ['@AUTH', '@API', '@TC003'] }, async ({ request }) => {
    const apiContext = createApiContext(request);
    const api = apiFactory(apiContext);

    const payload = loginPayload();

    const response = await api.auth.login(payload);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body[0]).toHaveProperty('refreshToken');
    expect(body[0].refreshToken.length).toBeGreaterThan(20);
    console.log("Refresh token length:", body[0].refreshToken.length);
  });
});