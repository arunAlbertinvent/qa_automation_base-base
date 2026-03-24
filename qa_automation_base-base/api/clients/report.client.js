import { getCommonHeaders } from '../headers/common.headers.js';

export class ReportClient {
  constructor(apiContext) {
    this.request = apiContext.request;
    this.baseUrl = apiContext.baseUrl;
    this.jwt = apiContext.jwt;
  }

  async createReport(payload) {
    const response = await this.request.post(`${this.baseUrl}/v3/reports`, {
      data: payload,
      headers: getCommonHeaders(this.jwt)
    });

    if (!response.ok()) {
      const errorText = await response.text();
      throw new Error(`Failed to create report: ${response.status()} - ${errorText}`);
    }

    const body = await response.json();
    return { response, albertId: body.albertId, body };
  }

  async deleteReport(albertId) {
    const response = await this.request.delete(`${this.baseUrl}/v3/reports/${albertId}`, {
      headers: getCommonHeaders(this.jwt)
    });
    return response;
  }
}
