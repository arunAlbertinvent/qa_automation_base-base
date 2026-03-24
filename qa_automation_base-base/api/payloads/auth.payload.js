export const loginPayload = (overrides = {}) => ({
  email: process.env.API_USERNAME || process.env.EMAIL,
  authCode: process.env.API_PASSWORD || process.env.CODE,
  tenantId: "TEN1",
  ...overrides
});
