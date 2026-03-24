import { getCommonHeaders } from '../headers/common.headers.js';

export class ProjectClient {
  constructor(apiContext) {
    this.request = apiContext.request;
    this.baseUrl = apiContext.baseUrl;
    this.jwt = apiContext.jwt;
  }

  async createProject(payload) {
    const response = await this.request.post(`${this.baseUrl}/v3/projects`, {
      data: payload,
      headers: {
        Authorization: `Bearer ${this.jwt}`,
        'Content-Type': 'application/json',
        'x-alb-language': 'en'
      }
    });

    const body = await response.json();
    return { response, projectId: body.projectId, body };
  }

  async getProjects() {
    return this.request.get(`${this.baseUrl}/v3/projects`, {
      headers: getCommonHeaders(this.jwt)
    });
  }

  async updateProject(projectId, payload) {
    return this.request.put(`${this.baseUrl}/v3/projects/${projectId}`, {
      data: payload,
      headers: getCommonHeaders(this.jwt)
    });
  }

  async deleteProject(projectId) {
    return this.request.delete(`${this.baseUrl}/v3/projects/${projectId}`, {
      headers: getCommonHeaders(this.jwt)
    });
  }

  async deleteProjectByAlbertId(albertId) {
    const response = await this.request.delete(`${this.baseUrl}/v3/projects/${albertId}`, {
      headers: getCommonHeaders(this.jwt)
    });

    const body = await response.text();
    console.log(`Delete project by Albert ID ${albertId} response:`, body);
    return { response, body };
  }

  async createSheet(projectId, sheetName) {
    const response = await this.request.post(`${this.baseUrl}/v3/projects/${projectId}/sheets`, {
      data: {
        name: sheetName,
        description: `Sheet created via API: ${sheetName}`
      },
      headers: getCommonHeaders(this.jwt)
    });

    const body = await response.json();
    console.log(`Created sheet in project ${projectId}:`, body);
    return { response, sheetId: body.sheetId, body };
  }
}
