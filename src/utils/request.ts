import type { HttpMethod, HttpResponse } from "../../electron/shared/ipc";

interface RequestOptions {
  url: string;
  method: HttpMethod;
  body?: string;
  headers?: Record<string, string>;
}

class RequestUtils {
  static async request(options: RequestOptions): Promise<HttpResponse> {
    return window.launcher.request(options);
  }

  static async postJson(url: string, body: unknown): Promise<unknown> {
    const response = await RequestUtils.request({
      url,
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });
    try {
      const parsed: unknown = JSON.parse(response.body);
      return parsed;
    } catch {
      throw new Error(`服务器响应格式错误 (HTTP ${response.status})`);
    }
  }
}

export default RequestUtils;
