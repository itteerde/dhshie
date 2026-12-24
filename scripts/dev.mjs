import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env");
try {
  const envText = await fs.readFile(envPath, "utf8");
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
} catch {
  // Environment variables may be supplied by the shell/CI instead.
}

const dataPath = process.env.FOUNDRY_DATA_PATH;
if (!dataPath) throw new Error("Set FOUNDRY_DATA_PATH in .env or the environment.");

execFileSync(process.execPath, [path.join(root, "scripts/build.mjs")], { stdio: "inherit" });
const moduleId = process.env.MODULE_ID || "foundry-trade-containers";
const source = path.join(root, "dist", moduleId);
const destination = path.join(dataPath, "modules", moduleId);
await fs.mkdir(path.dirname(destination), { recursive: true });
await fs.rm(destination, { recursive: true, force: true });
await fs.cp(source, destination, { recursive: true });
console.log(`Deployed to ${destination}`);
