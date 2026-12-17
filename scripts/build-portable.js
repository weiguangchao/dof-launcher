import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { createReadStream } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { getMakeNsisPath } = require("app-builder-lib/out/toolsets/windows");

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

const listFilesSorted = async (dir, prefix = "") => {
  const entries = await readdir(dir, { withFileTypes: true });
  const sortedEntries = entries.toSorted((a, b) =>
    a.name.localeCompare(b.name)
  );
  const nested = await Promise.all(
    sortedEntries.map((entry) => {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return listFilesSorted(full, rel);
      }
      if (entry.isFile()) {
        return [{ rel, full }];
      }
      return [];
    })
  );
  return nested.flat();
};

const hashDirectory = async (dir) => {
  const hash = createHash("sha256");
  const files = await listFilesSorted(dir);
  for (const file of files) {
    hash.update(file.rel);
    hash.update("\0");
    // oxlint-disable-next-line no-await-in-loop -- sequential streaming preserves the directory hash digest
    for await (const chunk of createReadStream(file.full)) {
      hash.update(chunk);
    }
    hash.update("\0");
  }
  return hash.digest("hex").slice(0, 16);
};

const toWindowsVersion = (version) => {
  const parts = version
    .split(/[+-]/u)[0]
    .split(".")
    .map((part) => Math.trunc(Number(part)) || 0);
  while (parts.length < 4) {
    parts.push(0);
  }
  return parts.slice(0, 4).join(".");
};

const runMakeNsis = async (makensis, args) => {
  const child = spawn(makensis.path, args, {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      // oxlint-disable-next-line unicorn/text-encoding-identifier-case -- macOS LC_CTYPE expects uppercase UTF-8
      LC_CTYPE: "UTF-8",
      ...makensis.env,
    },
    stdio: "inherit",
  });
  const [code] = await once(child, "exit");
  if (code !== 0) {
    throw new Error(`makensis exited with code ${String(code)}`);
  }
};

const main = async () => {
  const pkgRaw = await readFile(path.join(ROOT_DIR, "package.json"), "utf-8");
  const pkg = JSON.parse(pkgRaw);
  const { version } = pkg;
  const productName = pkg.name;
  const description = pkg.description || productName;
  const author = typeof pkg.author === "string" ? pkg.author : "";

  const releaseDir = path.join(ROOT_DIR, "release", version);
  const unpackedDir = path.join(releaseDir, "win-unpacked");
  const outFile = path.join(
    releaseDir,
    `${productName}-${version}-portable.exe`
  );
  const iconPath = path.join(ROOT_DIR, "build", "icon.ico");
  const scriptPath = path.join(ROOT_DIR, "build", "portable.nsi");

  const [buildHash, makensis] = await Promise.all([
    hashDirectory(unpackedDir),
    getMakeNsisPath(),
  ]);

  const args = [
    "-WX",
    "-INPUTCHARSET",
    // oxlint-disable-next-line unicorn/text-encoding-identifier-case -- MakeNSIS requires literal UTF8
    "UTF8",
    `-DPRODUCT_NAME=${productName}`,
    `-DVERSION=${version}`,
    `-DPRODUCT_VERSION_WIN=${toWindowsVersion(version)}`,
    `-DAPP_DESCRIPTION=${description}`,
    `-DLEGAL_COPYRIGHT=${author}`,
    `-DAPP_EXECUTABLE_FILENAME=${productName}.exe`,
    `-DAPP_ICON=${iconPath}`,
    `-DAPP_DIR_64_GLOB=${path.join(unpackedDir, "*")}`,
    `-DBUILD_HASH=${buildHash}`,
    `-DOUT_FILE=${outFile}`,
    scriptPath,
  ];

  await runMakeNsis(makensis, args);
};

await main();
