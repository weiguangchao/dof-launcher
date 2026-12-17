import path from "node:path";

import { app, BrowserWindow, Menu, nativeTheme, shell } from "electron";

import { registerIpcHandlers } from "./ipc";

const LIGHT_BG = "#f8f8f8";
const DARK_BG = "#191e24";

let mainWindow: BrowserWindow | null = null;

const isExternalUrl = (input: string): boolean => /^https?:\/\//iu.test(input);

const createWindow = (): BrowserWindow => {
  const win = new BrowserWindow({
    title: "dof-launcher",
    width: 400,
    height: 700,
    show: true,
    backgroundColor: nativeTheme.shouldUseDarkColors ? DARK_BG : LIGHT_BG,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(import.meta.dirname, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  win.on("closed", () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalUrl(url)) {
      void shell.openExternal(url);
    }
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (url !== win.webContents.getURL()) {
      event.preventDefault();
    }
  });

  const devServerUrl = process.env.ELECTRON_RENDERER_URL;
  if (!app.isPackaged && devServerUrl) {
    void win.loadURL(devServerUrl);
  } else {
    void win.loadFile(path.join(import.meta.dirname, "../renderer/index.html"));
  }

  return win;
};

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (gotSingleInstanceLock) {
  if (process.platform !== "darwin") {
    Menu.setApplicationMenu(null);
  }

  app.on("second-instance", () => {
    if (!mainWindow) {
      return;
    }
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    mainWindow.focus();
  });

  const startApp = async (): Promise<void> => {
    await app.whenReady();
    mainWindow = createWindow();
    registerIpcHandlers();
  };

  void startApp();

  app.on("window-all-closed", () => app.quit());
} else {
  app.quit();
}
