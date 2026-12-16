import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { getAppDir } from "./paths";

const CLIENT_EXE = "dnf.exe";

export async function launchClient({ arg }: { arg: string }): Promise<void> {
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
  await new Promise<void>((resolve, reject) => {
    child.once("spawn", resolve);
    child.once("error", reject);
  });
  child.unref();
}
