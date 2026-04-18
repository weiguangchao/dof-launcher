import CryptoJS from "crypto-js";
import RequestUtils from "../utils/request";
import StringUtils from "../utils/string";
import { configService } from "./config";

class LoginService {
  async register(username: string, password: string) {
    const { ip, port } = await configService.getEndpoint();
    const authParams = this.generateAuthParams({ username, password });

    const response = await RequestUtils.post(
      `${ip}:${port}/register`,
      JSON.stringify({
        username,
        password,
        ...authParams,
      }),
    );
    return response;
  }

  async login(username: string, password: string) {
    const { ip, port } = await configService.getEndpoint();
    const authParams = this.generateAuthParams({ username, password });

    const response = await RequestUtils.post(
      `${ip}:${port}/login`,
      JSON.stringify({
        username,
        password,
        ...authParams,
      }),
    );
    return response;
  }

  private generateAuthParams(params?: Record<string, string | number>) {
    const timestamp = Math.floor(Date.now() / 1000);
    const nonce = StringUtils.getRandomString(6);

    // 将 params 的 key 按字典顺序排序，然后拼接对应的值
    const sortedValues = params
      ? Object.keys(params)
          .sort()
          .map((key) => params[key])
          .join("")
      : "";

    const message = `${sortedValues}${timestamp}${nonce}${
      import.meta.env.VITE_AES_KEY
    }`;

    // 计算md5
    const hash = CryptoJS.MD5(message).toString();
    return {
      timestamp,
      nonce,
      hash,
    };
  }
}

const loginService = new LoginService();
export default loginService;
