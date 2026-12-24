import CryptoJS from "crypto-js";

import RequestUtils from "../utils/request";
import StringUtils from "../utils/string";
import { configService } from "./config";
import { parseServerGroups } from "./server-groups";
import type { ServerGroup } from "./server-groups";

export interface LoginKeys {
  loginKey: string;
  combinedKey: string;
  iv: string;
  /** 所选大区的游戏服务器地址；网关未配置大区时没有 */
  serverIp?: string;
}

interface ApiFailure {
  kind: "error";
  message: string;
}
export type LoginResult = { kind: "ok"; keys: LoginKeys } | ApiFailure;
export type RegisterResult = { kind: "ok" } | ApiFailure;

type Fields = Record<string, unknown>;

const isFields = (input: unknown): input is Fields =>
  typeof input === "object" && input !== null && !Array.isArray(input);

const parseEnvelope = (
  input: unknown
): { kind: "ok"; data: unknown } | ApiFailure => {
  if (!isFields(input) || typeof input.code !== "number") {
    throw new Error("服务器响应格式错误");
  }
  if (input.code === 0) {
    return { kind: "ok", data: input.data };
  }
  const message = typeof input.msg === "string" ? input.msg : "请求失败";
  return { kind: "error", message };
};

const parseLoginKeys = (data: unknown): LoginKeys => {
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
    serverIp:
      typeof data.server_ip === "string" && data.server_ip
        ? data.server_ip
        : undefined,
  };
};

const generateAuthParams = (params?: Record<string, string | number>) => {
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = StringUtils.getRandomString(6);

  const sortedValues = params
    ? Object.keys(params)
        .toSorted()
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
};

const post = async (
  path: string,
  username: string,
  password: string,
  serverGroup?: number
): Promise<unknown> => {
  const { ip, port } = await configService.getEndpoint();
  const params = {
    username,
    password,
    ...(serverGroup === undefined ? {} : { server_group: serverGroup }),
  };
  return RequestUtils.postJson(`${ip}:${port}/${path}`, {
    ...params,
    ...generateAuthParams(params),
  });
};

const loginService = {
  getServerGroups: async (): Promise<ServerGroup[]> => {
    const { ip, port } = await configService.getEndpoint();
    if (!ip) {
      return [];
    }
    const response = await RequestUtils.request({
      url: `${ip}:${port}/server_groups`,
      method: "GET",
    });
    return parseServerGroups(response.status, response.body);
  },

  register: async (
    username: string,
    password: string,
    serverGroup?: number
  ): Promise<RegisterResult> => {
    const envelope = parseEnvelope(
      await post("register", username, password, serverGroup)
    );
    return envelope.kind === "ok" ? { kind: "ok" } : envelope;
  },

  login: async (
    username: string,
    password: string,
    serverGroup?: number
  ): Promise<LoginResult> => {
    const envelope = parseEnvelope(
      await post("login", username, password, serverGroup)
    );
    return envelope.kind === "ok"
      ? { kind: "ok", keys: parseLoginKeys(envelope.data) }
      : envelope;
  },
};

export default loginService;
