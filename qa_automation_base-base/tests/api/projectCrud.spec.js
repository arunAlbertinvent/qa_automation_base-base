// How a Test Looks After Adding API Setup Fixture to an API Test

import { apiTest as test, expect } from '../../fixture/api.fixture.js';

test('Project exists after creation', async ({ apiSetup }) => {
  expect(apiSetup.project.id).toBeTruthy();
});
