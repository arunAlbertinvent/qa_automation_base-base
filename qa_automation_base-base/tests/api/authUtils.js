import { createApiContext } from '../../api/context/apiContext.js';
import { apiFactory } from '../../api/apiFactory.js';
import { loginPayload } from '../../api/payloads/auth.payload.js';
import { loadEnv } from '../../utils/env.util.js';

// Load environment variables
loadEnv();

// Helper function to get JWT token
export async function getJwtToken(request) {
  const apiContext = createApiContext(request);
  const api = apiFactory(apiContext);
  
  const response = await api.auth.login(loginPayload());
  const body = await response.json();
  
  return body[0].jwt;
}
