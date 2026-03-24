export const createProjectPayload = (overrides = {}) => ({
  description: `WKS project ${Date.now()}`,
  Locations: [], // Will be populated dynamically
  ...overrides
});
