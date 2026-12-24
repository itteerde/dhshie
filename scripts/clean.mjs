import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
for (const dir of ["dist", "release"]) {
  await fs.rm(path.join(root, dir), { recursive: true, force: true });
}
console.log("Cleaned generated directories.");
