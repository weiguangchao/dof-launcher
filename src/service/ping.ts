import { fetch } from "@tauri-apps/plugin-http";

const CONNECT_TIMEOUT = 5000;

interface PingResult {
  success: boolean;
  message: string;
}

class PingService {
  /**
   * 测试服务器连接
   * 请求 ip:port/ping 接口，成功返回 "pang" 字符串
   */
  async ping(ip: string, port: number): Promise<PingResult> {
    try {
      const url = `http://${ip}:${port}/ping`;
      const response = await fetch(url, {
        method: "GET",
        connectTimeout: CONNECT_TIMEOUT,
      });

      if (!response.ok) {
        return {
          success: false,
          message: `服务器返回错误: ${response.status}`,
        };
      }

      const text = await response.text();
      if (text === "pang") {
        return {
          success: true,
          message: "连接成功！服务器响应正常",
        };
      } else {
        return {
          success: false,
          message: `服务器响应异常: ${text}`,
        };
      }
    } catch (error: any) {
      return {
        success: false,
        message: `连接失败: ${error.message || "网络错误"}`,
      };
    }
  }
}

export const pingService = new PingService();
