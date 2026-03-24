import { getCommonHeaders } from '../headers/common.headers.js';

export class AuthClient {
  constructor(apiContext) {
    this.request = apiContext.request;
    this.baseUrl = apiContext.baseUrl;
  }

  async login(payload) {
    return this.request.post(`${this.baseUrl}/v3/login`, {
      data: payload,
      headers: {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'en-US,en;q=0.9',
        'content-type': 'application/json',
        'origin': 'https://staging.albertinventdev.com',
        'referer': 'https://staging.albertinventdev.com/albert.html',
        'sec-ch-ua': '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'
      }
    });
  }
}
