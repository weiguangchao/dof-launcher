import { fetch } from "@tauri-apps/plugin-http";

const CONNECT_TIMEOUT = 5000;

class RequestUtils {
  static async post(url: string, body?: any, headers?: Record<string, string>) {
    return RequestUtils.request(url, "POST", body, {
      "Content-Type": "application/json",
      ...headers,
    });
  }

  static async request(
    url: string,
    method: "GET" | "POST",
    body?: any,
    headers?: Record<string, string>,
  ) {
    // 默认添加http
    const url0 =
      url.startsWith("https://") || url.startsWith("http://")
        ? url
        : `http://${url}`;
    const response = await fetch(url0, {
      method,
      body,
      headers,
      connectTimeout: CONNECT_TIMEOUT,
    });
    return response.json();
  }
}

export default RequestUtils;
