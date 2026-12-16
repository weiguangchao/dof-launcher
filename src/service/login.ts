import CryptoJS from "crypto-js";
import RequestUtils from "../utils/request";
import StringUtils from "../utils/string";
import { configService } from "./config";

export interface LoginKeys {
  loginKey: string;
  combinedKey: string;
  iv: string;
}

type ApiFailure = { kind: "error"; message: string };
export type LoginResult = { kind: "ok"; keys: LoginKeys } | ApiFailure;
export type RegisterResult = { kind: "ok" } | ApiFailure;

type Fields = Record<string, unknown>;

function isFields(input: unknown): input is Fields {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

function parseEnvelope(
  input: unknown,
): { kind: "ok"; data: unknown } | ApiFailure {
  if (!isFields(input) || typeof input.code !== "number") {
    throw new Error("服务器响应格式错误");
  }
  if (input.code === 0) return { kind: "ok", data: input.data };
  const message = typeof input.msg === "string" ? input.msg : "请求失败";
  return { kind: "error", message };
}

function parseLoginKeys(data: unknown): LoginKeys {
  if (
    !isFields(data) ||
    typeof data.login_key !== "string" ||
    typeof data.combined_key !== "string" ||
    typeof data.iv !== "string"
  ) {
    throw new Error("服务器响应格式错误");
  }
  return {
    loginKey: data.login_key,
    combinedKey: data.combined_key,
    iv: data.iv,
  };
}

class LoginService {
  async register(username: string, password: string): Promise<RegisterResult> {
    const envelope = parseEnvelope(
      await this.post("register", { username, password }),
    );
    return envelope.kind === "ok" ? { kind: "ok" } : envelope;
  }

  async login(username: string, password: string): Promise<LoginResult> {
    const envelope = parseEnvelope(
      await this.post("login", { username, password }),
    );
    return envelope.kind === "ok"
      ? { kind: "ok", keys: parseLoginKeys(envelope.data) }
      : envelope;
  }

  private async post(
    path: string,
    params: { username: string; password: string },
  ): Promise<unknown> {
    const { ip, port } = await configService.getEndpoint();
    return RequestUtils.postJson(`${ip}:${port}/${path}`, {
      ...params,
      ...this.generateAuthParams(params),
    });
  }

  private generateAuthParams(params?: Record<string, string | number>) {
    const timestamp = Math.floor(Date.now() / 1000);
    const nonce = StringUtils.getRandomString(6);

    const sortedValues = params
      ? Object.keys(params)
          .sort()
          .map((key) => params[key])
          .join("")
      : "";

    const message = `${sortedValues}${timestamp}${nonce}${
      import.meta.env.VITE_AES_KEY
    }`;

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
