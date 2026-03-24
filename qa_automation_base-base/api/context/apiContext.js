import { getJwtToken } from '../../utils/token.util.js';
import { getEnvValue } from '../../utils/env.util.js';

export const createApiContext = (request) => {
  return {
    request,
    baseUrl: getEnvValue('BASE_URL_API'),
    jwt: getJwtToken()
  };
};
