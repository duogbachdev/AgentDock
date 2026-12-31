import { test } from "vitest";
import assert from "node:assert/strict";
import { localizedRenderer } from "./localize-renderer.mjs";

const plugin = localizedRenderer();
test("localizes only authored copy and preserves project data and command values", () => {
  const transformed = plugin.transform(
    'const command="Open"; const project="Close"; const ui=<button id="Open" title="Close" onClick={()=>run("Open")}>Open {project}</button>;',
    "C:/work/src/ui/sample.tsx",
  );
  assert(transformed);
  assert.match(transformed.code, /title=\{__adText\("Close"\)\}/);
  assert(transformed.code.includes('{__adText("Open")} {project}'));
  assert(transformed.code.includes('id="Open"'));
  assert(transformed.code.includes('run("Open")'));
  assert(transformed.code.includes('const command="Open"; const project="Close";'));
});

test("settings labels resolve at display time without modifying stored keys", () => {
  const transformed = plugin.transform(
    'const tab={id:"accounts",label:"Accounts"};',
    "/project/src/settings/config.ts",
  );
  assert(transformed?.code.includes("get label()"));
  assert(transformed.code.includes('id:"accounts"'));
  assert.equal(
    plugin.transform('const item={label:"Accounts"};', "/project/node_modules/lib/src/index.ts"),
    null,
  );
});
