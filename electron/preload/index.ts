import { contextBridge, ipcRenderer } from "electron";

import { IpcChannel } from "../shared/ipc";
import type {
  IpcResult,
  LauncherApi,
  LauncherMethod,
  LauncherResult,
} from "../shared/ipc";

const invoke = async <M extends LauncherMethod>(
  method: M,
  payload?: unknown
): Promise<LauncherResult<M>> => {
  const result: IpcResult<LauncherResult<M>> = await ipcRenderer.invoke(
    IpcChannel[method],
    payload
  );
  switch (result.kind) {
    case "ok": {
      return result.value;
    }
    case "error": {
      throw new Error(result.message);
    }
    default: {
      const _exhaustive: never = result;
      return _exhaustive;
    }
  }
};

const api: LauncherApi = {
  readFile: (args) => invoke("readFile", args),
  writeFile: (args) => invoke("writeFile", args),
  deleteFile: (args) => invoke("deleteFile", args),
  request: (args) => invoke("request", args),
  launchClient: (args) => invoke("launchClient", args),
  quit: () => invoke("quit"),
};

contextBridge.exposeInMainWorld("launcher", api);
