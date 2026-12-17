import { readdir, rm } from "node:fs/promises";
import path from "node:path";

const KEPT_LOCALES = new Set(["zh-CN.pak", "en-US.pak"]);

export default async function afterPack(context) {
  if (context.electronPlatformName !== "win32") {
    return;
  }

  const localesDir = path.join(context.appOutDir, "locales");
  const entries = await readdir(localesDir).catch(() => []);
  await Promise.all(
    entries
      .filter((name) => !KEPT_LOCALES.has(name))
      .map((name) => rm(path.join(localesDir, name), { force: true }))
  );
}
