import { getCommonHeaders } from '../headers/common.headers.js';

export class LocationClient {
  constructor(apiContext) {
    this.request = apiContext.request;
    this.baseUrl = apiContext.baseUrl;
    this.jwt = apiContext.jwt;
  }

  async createLocation() {
    const locationName = `PalmBay_${Date.now()}`;
    
    const response = await this.request.post(`${this.baseUrl}/v3/locations`, {
      data: {
        name: locationName,
        latitude: 84.7787,
        longitude: -2.4496,
        address: `Auto_Address_${Date.now()}`
      },
      headers: getCommonHeaders(this.jwt)
    });

    const body = await response.json();
    return body.albertId; // Returns LOC1774 format
  }

  async getLocations() {
    return this.request.get(`${this.baseUrl}/v3/locations`, {
      headers: getCommonHeaders(this.jwt)
    });
  }

  async deleteLocation(locationId) {
    return this.request.delete(`${this.baseUrl}/v3/locations/${locationId}`, {
      headers: getCommonHeaders(this.jwt)
    });
  }
}
