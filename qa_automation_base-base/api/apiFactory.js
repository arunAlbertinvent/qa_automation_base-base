import { ProjectClient } from './clients/project.client.js';
import { AuthClient } from './clients/auth.client.js';
import { LocationClient } from './clients/location.client.js';
import { ReportClient } from './clients/report.client.js';

export const apiFactory = (apiContext) => ({
  auth: new AuthClient(apiContext),
  project: new ProjectClient(apiContext),
  location: new LocationClient(apiContext),
  report: new ReportClient(apiContext)
//   task: new TaskClient(apiContext) // Assuming you have a TaskClient defined similarly
});
