import { getEnvValue } from './env.util.js';

export const getJwtToken = () => {
  return getEnvValue('JWT_TOKEN');
};
