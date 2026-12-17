import path from "node:path";

import { app } from "electron";

export type AppFileName = string & { readonly __brand: "AppFileName" };

const isAppFileName = (input: string): input is AppFileName =>
  input.length > 0 &&
  input !== "." &&
  input !== ".." &&
  !input.includes("/") &&
  !input.includes("\\");

export const parseAppFileName = (input: string): AppFileName => {
  if (!isAppFileName(input)) {
    throw new Error(`非法的文件名: ${input}`);
  }
  return input;
};

export const getAppDir = (): string => {
  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir) {
    return portableDir;
  }
  if (!app.isPackaged) {
    return process.cwd();
  }
  return path.dirname(app.getPath("exe"));
};

export const resolveAppFile = (fileName: AppFileName): string =>
  path.join(getAppDir(), fileName);
