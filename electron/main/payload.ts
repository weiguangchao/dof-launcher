import type { HttpMethod, HttpRequest } from "../shared/ipc";

type Fields = Record<string, unknown>;

const isFields = (input: unknown): input is Fields =>
  typeof input === "object" && input !== null && !Array.isArray(input);

const parseFields = (input: unknown): Fields => {
  if (!isFields(input)) {
    throw new Error("参数格式错误");
  }
  return input;
};

const requireString = (fields: Fields, key: string): string => {
  const value = fields[key];
  if (typeof value !== "string") {
    throw new TypeError(`参数 ${key} 必须是字符串`);
  }
  return value;
};

const optionalString = (fields: Fields, key: string): string | undefined => {
  const value = fields[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new TypeError(`参数 ${key} 必须是字符串`);
  }
  return value;
};

const isHttpMethod = (input: string): input is HttpMethod =>
  input === "GET" || input === "POST";

const parseHeaders = (input: unknown): Record<string, string> | undefined => {
  if (input === undefined) {
    return undefined;
  }
  const fields = parseFields(input);
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value !== "string") {
      throw new TypeError(`请求头 ${key} 必须是字符串`);
    }
    headers[key] = value;
  }
  return headers;
};

export const parseFileNameArgs = (input: unknown): { fileName: string } => {
  const fields = parseFields(input);
  return { fileName: requireString(fields, "fileName") };
};

export const parseWriteFileArgs = (
  input: unknown
): {
  fileName: string;
  content: string;
} => {
  const fields = parseFields(input);
  return {
    fileName: requireString(fields, "fileName"),
    content: requireString(fields, "content"),
  };
};

export const parseHttpRequest = (input: unknown): HttpRequest => {
  const fields = parseFields(input);
  const method = requireString(fields, "method");
  if (!isHttpMethod(method)) {
    throw new Error(`不支持的请求方法: ${method}`);
  }
  return {
    url: requireString(fields, "url"),
    method,
    body: optionalString(fields, "body"),
    headers: parseHeaders(fields.headers),
  };
};

export const parseLaunchClientArgs = (input: unknown): { arg: string } => {
  const fields = parseFields(input);
  return { arg: requireString(fields, "arg") };
};
