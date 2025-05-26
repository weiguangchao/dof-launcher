import { fetch } from "@tauri-apps/plugin-http";

const CONNECT_TIMEOUT = 5000;

class RequestUtils {
  static async post(url: string, body?: any, headers?: Record<string, string>) {
    return this.request(url, "POST", body, {
      "Content-Type": "application/json",
      ...headers,
    });
  }

  static async request(
    url: string,
    method: "GET" | "POST",
    body?: any,
    headers?: Record<string, string>
  ) {
    const response = await fetch(url, {
      method,
      body,
      headers,
      connectTimeout: CONNECT_TIMEOUT,
    });
    return response.json();
  }
}

export default RequestUtils;
