import type { LauncherApi } from "../electron/shared/ipc";

declare global {
  interface Window {
    readonly launcher: LauncherApi;
  }
}
