import RequestUtils from "../utils/request";

interface PingResult {
  success: boolean;
  message: string;
}

class PingService {
  async ping(ip: string, port: number): Promise<PingResult> {
    try {
      const response = await RequestUtils.request({
        url: `http://${ip}:${port}/ping`,
        method: "GET",
      });

      if (response.status < 200 || response.status >= 300) {
        return {
          success: false,
          message: `服务器返回错误: ${response.status}`,
        };
      }

      if (response.body === "pang") {
        return {
          success: true,
          message: "连接成功！服务器响应正常",
        };
      }
      return {
        success: false,
        message: `服务器响应异常: ${response.body}`,
      };
    } catch (error) {
      const reason = error instanceof Error ? error.message : "网络错误";
      return {
        success: false,
        message: `连接失败: ${reason}`,
      };
    }
  }
}

export const pingService = new PingService();
