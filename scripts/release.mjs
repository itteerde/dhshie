import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import archiver from "archiver";
import { createWriteStream } from "node:fs";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
execFileSync(process.execPath, [path.join(root, "scripts/build.mjs")], { stdio: "inherit" });

const manifest = JSON.parse(await fs.readFile(path.join(root, "module.json"), "utf8"));
const releaseDir = path.join(root, "release");
await fs.mkdir(releaseDir, { recursive: true });
const zipPath = path.join(releaseDir, `${manifest.id}-${manifest.version}.zip`);

await new Promise((resolve, reject) => {
  const output = createWriteStream(zipPath);
  const archive = archiver("zip", { zlib: { level: 9 } });
  output.on("close", resolve);
  archive.on("error", reject);
  archive.pipe(output);
  archive.directory(path.join(root, "dist", manifest.id), manifest.id);
  archive.finalize();
});
console.log(`Created ${zipPath}`);
