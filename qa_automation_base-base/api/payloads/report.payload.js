export const createReportPayload = (overrides = {}) => ({
  reportTypeId: overrides.reportTypeId || "ALB#RET48",
  name: `project_report_${Date.now()}`,
  reportV2: true,
  description: "Report created via API",
  inputData: {
    projectCollaborator: ["Current User"]
  },
  ...overrides
});
