import { Agent, fetch } from "undici";

import type { HttpRequest, HttpResponse } from "../shared/ipc";

const CONNECT_TIMEOUT_MS = 5000;

const dispatcher = new Agent({ connect: { timeout: CONNECT_TIMEOUT_MS } });

const parseHttpUrl = (input: string): URL => {
  const withProtocol = /^https?:\/\//iu.test(input) ? input : `http://${input}`;
  const url = URL.canParse(withProtocol) ? new URL(withProtocol) : undefined;
  if (url === undefined) {
    throw new Error(`无效的地址: ${input}`);
  }
  return url;
};

const describeFetchError = (err: unknown): string => {
  if (!(err instanceof Error)) {
    return String(err);
  }
  const { cause } = err;
  if (!(cause instanceof Error)) {
    return err.message;
  }
  if ("code" in cause && cause.code === "UND_ERR_CONNECT_TIMEOUT") {
    return "连接超时";
  }
  return cause.message;
};

export const sendHttpRequest = async (
  request: HttpRequest
): Promise<HttpResponse> => {
  const url = parseHttpUrl(request.url);
  try {
    const response = await fetch(url, {
      method: request.method,
      body: request.body,
      headers: request.headers,
      dispatcher,
    });
    return { status: response.status, body: await response.text() };
  } catch (error) {
    throw new Error(describeFetchError(error), { cause: error });
  }
};
