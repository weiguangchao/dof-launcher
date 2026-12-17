import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import path from "node:path";

import { getAppDir } from "./paths";

const CLIENT_EXE = "dnf.exe";

export const launchClient = async ({ arg }: { arg: string }): Promise<void> => {
  const appDir = getAppDir();
  const target = path.join(appDir, CLIENT_EXE);
  if (!existsSync(target)) {
    throw new Error(`${CLIENT_EXE} 不在登陆器目录下!`);
  }

  const child = spawn(target, [arg], {
    cwd: appDir,
    detached: true,
    stdio: "ignore",
  });
  await once(child, "spawn");
  child.unref();
};
