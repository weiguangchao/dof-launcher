import { app, ipcMain } from "electron";
import { readFile, rm, writeFile } from "node:fs/promises";
import {
  IpcChannel,
  type IpcResult,
  type LauncherMethod,
  type LauncherResult,
} from "../shared/ipc";
import {
  parseFileNameArgs,
  parseHttpRequest,
  parseLaunchClientArgs,
  parseWriteFileArgs,
} from "./payload";
import { parseAppFileName, resolveAppFile } from "./paths";

function handle<M extends LauncherMethod>(
  method: M,
  handler: (payload: unknown) => Promise<LauncherResult<M>>,
): void {
  ipcMain.handle(
    IpcChannel[method],
    async (_event, payload: unknown): Promise<IpcResult<LauncherResult<M>>> => {
      try {
        return { kind: "ok", value: await handler(payload) };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return { kind: "error", message };
      }
    },
  );
}

function appFilePath(fileName: string): string {
  return resolveAppFile(parseAppFileName(fileName));
}

export function registerIpcHandlers(): void {
  handle("readFile", async (payload) => {
    const { fileName } = parseFileNameArgs(payload);
    return readFile(appFilePath(fileName), "utf8");
  });

  handle("writeFile", async (payload) => {
    const { fileName, content } = parseWriteFileArgs(payload);
    await writeFile(appFilePath(fileName), content, "utf8");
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

  handle("quit", async () => {
    app.quit();
  });
}
