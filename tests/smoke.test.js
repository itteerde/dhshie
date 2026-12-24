import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

test("module manifest targets Foundry v14", async () => {
  const manifest = JSON.parse(await fs.readFile(new URL("../module.json", import.meta.url), "utf8"));
  assert.equal(manifest.id, "foundry-trade-containers");
  assert.equal(manifest.compatibility.minimum, "14");
  assert.ok(manifest.esmodules.includes("src/main.js"));
});

test("repository includes the local release and GitHub workflows", async () => {
  await fs.access(new URL("../scripts/release.mjs", import.meta.url));
  await fs.access(new URL("../.github/workflows/release.yml", import.meta.url));
});
