import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { getMakeNsisPath } = require("app-builder-lib/out/toolsets/windows");

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

async function listFilesSorted(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  const files = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFilesSorted(full, rel)));
    } else if (entry.isFile()) {
      files.push({ rel, full });
    }
  }
  return files;
}

async function hashDirectory(dir) {
  const hash = createHash("sha256");
  const files = await listFilesSorted(dir);
  for (const file of files) {
    hash.update(file.rel);
    hash.update("\0");
    await new Promise((resolve, reject) => {
      const stream = createReadStream(file.full);
      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("end", resolve);
      stream.on("error", reject);
    });
    hash.update("\0");
  }
  return hash.digest("hex").slice(0, 16);
}

function toWindowsVersion(version) {
  const parts = version
    .split("-")[0]
    .split(".")
    .map((part) => Number.parseInt(part, 10) || 0);
  while (parts.length < 4) parts.push(0);
  return parts.slice(0, 4).join(".");
}

async function runMakeNsis(makensis, args) {
  await new Promise((resolve, reject) => {
    const child = spawn(makensis.path, args, {
      cwd: ROOT_DIR,
      env: {
        ...process.env,
        LC_CTYPE: "UTF-8",
        ...(makensis.env ?? {}),
      },
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`makensis exited with code ${String(code)}`));
    });
  });
}

async function main() {
  const pkgRaw = await readFile(path.join(ROOT_DIR, "package.json"), "utf8");
  const pkg = JSON.parse(pkgRaw);
  const version = pkg.version;
  const productName = pkg.name;
  const description = pkg.description || productName;
  const author = typeof pkg.author === "string" ? pkg.author : "";

  const releaseDir = path.join(ROOT_DIR, "release", version);
  const unpackedDir = path.join(releaseDir, "win-unpacked");
  const outFile = path.join(
    releaseDir,
    `${productName}-${version}-portable.exe`,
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
}

await main();
