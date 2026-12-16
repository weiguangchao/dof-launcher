import type { HttpMethod, HttpRequest } from "../shared/ipc";

type Fields = Record<string, unknown>;

function isFields(input: unknown): input is Fields {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

function parseFields(input: unknown): Fields {
  if (!isFields(input)) throw new Error("参数格式错误");
  return input;
}

function requireString(fields: Fields, key: string): string {
  const value = fields[key];
  if (typeof value !== "string") throw new Error(`参数 ${key} 必须是字符串`);
  return value;
}

function optionalString(fields: Fields, key: string): string | undefined {
  const value = fields[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new Error(`参数 ${key} 必须是字符串`);
  return value;
}

function isHttpMethod(input: string): input is HttpMethod {
  return input === "GET" || input === "POST";
}

function parseHeaders(input: unknown): Record<string, string> | undefined {
  if (input === undefined) return undefined;
  const fields = parseFields(input);
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value !== "string") throw new Error(`请求头 ${key} 必须是字符串`);
    headers[key] = value;
  }
  return headers;
}

export function parseFileNameArgs(input: unknown): { fileName: string } {
  const fields = parseFields(input);
  return { fileName: requireString(fields, "fileName") };
}

export function parseWriteFileArgs(input: unknown): {
  fileName: string;
  content: string;
} {
  const fields = parseFields(input);
  return {
    fileName: requireString(fields, "fileName"),
    content: requireString(fields, "content"),
  };
}

export function parseHttpRequest(input: unknown): HttpRequest {
  const fields = parseFields(input);
  const method = requireString(fields, "method");
  if (!isHttpMethod(method)) throw new Error(`不支持的请求方法: ${method}`);
  return {
    url: requireString(fields, "url"),
    method,
    body: optionalString(fields, "body"),
    headers: parseHeaders(fields.headers),
  };
}

export function parseLaunchClientArgs(input: unknown): { arg: string } {
  const fields = parseFields(input);
  return { arg: requireString(fields, "arg") };
}
