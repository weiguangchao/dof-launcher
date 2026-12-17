export type HttpMethod = "GET" | "POST";

export interface HttpRequest {
  url: string;
  method: HttpMethod;
  body?: string;
  headers?: Record<string, string>;
}

export interface HttpResponse {
  status: number;
  body: string;
}

export interface LauncherApi {
  readFile: (args: { fileName: string }) => Promise<string>;
  writeFile: (args: { fileName: string; content: string }) => Promise<void>;
  deleteFile: (args: { fileName: string }) => Promise<void>;
  request: (args: HttpRequest) => Promise<HttpResponse>;
  launchClient: (args: { arg: string }) => Promise<void>;
  quit: () => Promise<void>;
}

export type LauncherMethod = keyof LauncherApi;

export type LauncherResult<M extends LauncherMethod> = Awaited<
  ReturnType<LauncherApi[M]>
>;

export const IpcChannel = {
  readFile: "file:read",
  writeFile: "file:write",
  deleteFile: "file:delete",
  request: "http:request",
  launchClient: "client:launch",
  quit: "app:quit",
} as const satisfies Record<LauncherMethod, string>;

export type IpcResult<T> =
  | { kind: "ok"; value: T }
  | { kind: "error"; message: string };
