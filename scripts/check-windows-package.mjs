import { extractFile } from "@electron/asar";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const base = join(process.argv[2], "win-unpacked", "resources");
const file = join(base, "app.asar");
const key = "agentdock-public.json";
const embedded = extractFile(file, join("dist-electron", "electron", "updater", key));
assert.deepEqual(
  JSON.parse(embedded),
  JSON.parse(readFileSync(join("electron", "updater", key), "utf8")),
);
assert(extractFile(file, join("node_modules", "electron-updater", "out", "main.js")).length > 0);
const pkg = JSON.parse(extractFile(file, "package.json"));
assert.equal(pkg.version, JSON.parse(readFileSync("package.json", "utf8")).version);
assert(!existsSync(join(base, "agentdock-nsis.txt")));
assert.match(
  readFileSync(join(base, "app-update.yml"), "utf8"),
  /owner: duogbachdev\s+repo: AgentDock/,
);
process.stdout.write("Windows updater package verified\n");
