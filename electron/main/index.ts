import { app, BrowserWindow, Menu, shell } from "electron";
import path from "node:path";
import { registerIpcHandlers } from "./ipc";

function isExternalUrl(input: string): boolean {
  return /^https?:\/\//i.test(input);
}

function createWindow(): void {
  const win = new BrowserWindow({
    title: "dof-launcher",
    width: 400,
    height: 700,
    show: false,
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once("ready-to-show", () => win.show());

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalUrl(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (url !== win.webContents.getURL()) event.preventDefault();
  });

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devServerUrl) {
    void win.loadURL(devServerUrl);
  } else {
    void win.loadFile(path.join(import.meta.dirname, "../renderer/index.html"));
  }
}

if (process.platform !== "darwin") {
  Menu.setApplicationMenu(null);
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();
});

app.on("window-all-closed", () => app.quit());
