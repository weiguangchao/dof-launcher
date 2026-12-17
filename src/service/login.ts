import CryptoJS from "crypto-js";

import RequestUtils from "../utils/request";
import StringUtils from "../utils/string";
import { configService } from "./config";

export interface LoginKeys {
  loginKey: string;
  combinedKey: string;
  iv: string;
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
  params: { username: string; password: string }
): Promise<unknown> => {
  const { ip, port } = await configService.getEndpoint();
  return RequestUtils.postJson(`${ip}:${port}/${path}`, {
    ...params,
    ...generateAuthParams(params),
  });
};

const loginService = {
  register: async (
    username: string,
    password: string
  ): Promise<RegisterResult> => {
    const envelope = parseEnvelope(
      await post("register", { username, password })
    );
    return envelope.kind === "ok" ? { kind: "ok" } : envelope;
  },

  login: async (username: string, password: string): Promise<LoginResult> => {
    const envelope = parseEnvelope(await post("login", { username, password }));
    return envelope.kind === "ok"
      ? { kind: "ok", keys: parseLoginKeys(envelope.data) }
      : envelope;
  },
};

export default loginService;
