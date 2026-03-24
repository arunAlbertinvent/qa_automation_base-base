import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

export const loadEnv = () => {
  // Default to 'stage' environment, allow override via ENV environment variable
  const env = process.env.ENV || 'stage';
  
  // Load unified environment configuration
  const configPath = `./config/${env}_config.env`;
  if (fs.existsSync(configPath)) {
    console.log(`🔧 Loading ${env} environment configuration from: ${configPath}`);
    dotenv.config({ path: configPath });
  } else {
    throw new Error(`Configuration file not found: ${configPath}`);
  }
};

export const getEnvValue = (key) => {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return process.env[key];
};
