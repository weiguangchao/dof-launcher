import { readFile, rm, writeFile } from "node:fs/promises";

import { app, ipcMain } from "electron";

import { IpcChannel } from "../shared/ipc";
import type { IpcResult, LauncherMethod, LauncherResult } from "../shared/ipc";
import { parseAppFileName, resolveAppFile } from "./paths";
import {
  parseFileNameArgs,
  parseHttpRequest,
  parseLaunchClientArgs,
  parseWriteFileArgs,
} from "./payload";

const handle = <M extends LauncherMethod>(
  method: M,
  handler: (payload: unknown) => LauncherResult<M> | Promise<LauncherResult<M>>
): void => {
  ipcMain.handle(
    IpcChannel[method],
    async (_event, payload: unknown): Promise<IpcResult<LauncherResult<M>>> => {
      try {
        return { kind: "ok", value: await handler(payload) };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return { kind: "error", message };
      }
    }
  );
};

const appFilePath = (fileName: string): string =>
  resolveAppFile(parseAppFileName(fileName));

export const registerIpcHandlers = (): void => {
  handle("readFile", (payload) => {
    const { fileName } = parseFileNameArgs(payload);
    return readFile(appFilePath(fileName), "utf-8");
  });

  handle("writeFile", async (payload) => {
    const { fileName, content } = parseWriteFileArgs(payload);
    await writeFile(appFilePath(fileName), content, "utf-8");
  });

  handle("deleteFile", async (payload) => {
    const { fileName } = parseFileNameArgs(payload);
    await rm(appFilePath(fileName));
  });

  handle("request", async (payload) => {
    const args = parseHttpRequest(payload);
    const { sendHttpRequest } = await import("./http");
    return sendHttpRequest(args);
  });

  handle("launchClient", async (payload) => {
    const args = parseLaunchClientArgs(payload);
    const { launchClient } = await import("./client");
    return launchClient(args);
  });

  handle("quit", () => {
    app.quit();
  });
};
