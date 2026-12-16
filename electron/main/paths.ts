import { app } from "electron";
import path from "node:path";

export type AppFileName = string & { readonly __brand: "AppFileName" };

function isAppFileName(input: string): input is AppFileName {
  return (
    input.length > 0 &&
    input !== "." &&
    input !== ".." &&
    !input.includes("/") &&
    !input.includes("\\")
  );
}

export function parseAppFileName(input: string): AppFileName {
  if (!isAppFileName(input)) throw new Error(`非法的文件名: ${input}`);
  return input;
}

export function getAppDir(): string {
  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir) return portableDir;
  if (!app.isPackaged) return process.cwd();
  return path.dirname(app.getPath("exe"));
}

export function resolveAppFile(fileName: AppFileName): string {
  return path.join(getAppDir(), fileName);
}
