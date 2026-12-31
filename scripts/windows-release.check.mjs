import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generateKeyPairSync, sign, createHash } from "node:crypto";
import { plan, notes } from "./windows-release.mjs";
import { updatePage } from "./windows-pages.mjs";
import { verifyBuild } from "./verify-windows-release.mjs";

const version = "2.17.0";
const tag = "v" + version;
const main = { GITHUB_REF: "refs/heads/main", GITHUB_EVENT_NAME: "push" };
const tagged = { ...main, GITHUB_REF: "refs/tags/" + tag };
const manual = { ...main, GITHUB_EVENT_NAME: "workflow_dispatch" };
test("tags create drafts, normal CI never signs or publishes", () => {
  assert.deepEqual(plan(version, tagged), { version, draft: true, sign: false });
  assert.deepEqual(plan(version, { ...main, SIGNPATH_REQUIRED: "true" }), {
    version,
    draft: false,
    sign: false,
  });
  assert(plan(version, { ...manual, SIGN_REQUESTED: "true" }).sign);
  assert(plan(version, { ...tagged, SIGNPATH_ENABLED: "true" }).sign);
});
test("required signing cannot be unchecked for a draft", () => {
  for (const ref of [tagged, { ...manual, DRAFT: "true" }])
    assert(plan(version, { ...ref, SIGNPATH_REQUIRED: "true", SIGN_REQUESTED: "false" }).sign);
  assert.throws(() => plan(version, { ...tagged, SIGNPATH_REQUIRED: "typo" }));
});
test("reject other branches, prereleases and mismatched tags", () => {
  for (const ref of [
    "refs/heads/fix",
    "refs/tags/v2.16.0",
    "refs/tags/v2.17.0-rc",
    "refs/tags/v2.17.00",
  ])
    assert.throws(() => plan(version, { ...tagged, GITHUB_REF: ref }));
});
test("draft notes include commits and disclose unsigned builds", () => {
  const text = notes("a".repeat(40) + " Update @author", false);
  assert.match(text, /unsigned/);
  assert.match(text, /Update .*author \(aaaaaaaaaa\)/);
  assert(!text.includes("@author"));
});
test("page sync updates hashes, notices, links and structured data without renaming screenshots", () => {
  const base = "https://github.com/duogbachdev/AgentDock/releases/";
  const files = [
    "AgentDock-2.16.0-win-x64-setup.exe",
    "AgentDock-2.16.0-win-x64-portable.zip",
    "SHA256SUMS.txt",
  ];
  const html =
    '"softwareVersion":"2.16.0" <img src="notifications-en-2.16.0.png"> Unsigned Windows x64 build. <a href="' +
    base +
    'tag/v2.16.0">' +
    files.map((f) => '<a href="' + base + "download/v2.16.0/" + f + '">').join("") +
    ("<samp>" + "0".repeat(64) + "</samp>").repeat(2);
  const hashes = ["a".repeat(64), "b".repeat(64)];
  const result = updatePage(html, "en", tag, hashes, true);
  assert(result.includes("SignPath Foundation") && result.includes("notifications-en-2.16.0.png"));
  assert(result.includes('"softwareVersion":"2.17.0"'));
  assert(hashes.every((hash) => result.includes(hash)));
  const vi = html.replace("Unsigned Windows x64 build.", "Bản Windows x64 chưa ký số.");
  const viSigned = updatePage(vi, "vi", tag, hashes, true);
  assert(viSigned.includes("được SignPath Foundation ký số."));
  assert(updatePage(viSigned, "vi", tag, hashes, false).includes("Bản Windows x64 chưa ký số."));
  assert.equal(updatePage(result, "en", tag, hashes, true), result);
  assert.throws(() => updatePage(result, "en", "v2.15.0", hashes, false));
  assert.throws(() => updatePage(result, "en", tag, [], true));
});
test("publication requires an authorized manifest and all three matching assets", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "agentdock-release-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (name, data) => writeFileSync(join(dir, name), data);
  const setup = "AgentDock-" + version + "-win-x64-setup.exe";
  const installer = Buffer.alloc(1000001, 1);
  const sha512 = createHash("sha512").update(installer).digest("base64");
  const files = [setup, setup.replace("setup.exe", "portable.zip"), setup + ".blockmap"];
  put(
    "SHA256SUMS.txt",
    files
      .map((name, i) => {
        const bytes = i ? Buffer.from(name) : installer;
        put(name, bytes);
        return createHash("sha256").update(bytes).digest("hex") + "  " + name;
      })
      .join("\n"),
  );
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const key = publicKey.export({ type: "spki", format: "der" }).toString("base64");
  const size = installer.length;
  const signature = sign(
    null,
    Buffer.from(JSON.stringify(["AgentDock/win-x64/nsis/v1", version, setup, size, sha512])),
    privateKey,
  ).toString("base64");
  const manifest = {
    path: setup,
    version,
    files: [{ url: setup, size, sha512 }],
    sha512,
    signature,
  };
  await assert.rejects(verifyBuild(dir, tag, key));
  put("latest.yml", JSON.stringify({ ...manifest, signature: "bad" }));
  await assert.rejects(verifyBuild(dir, tag, key), /authorization/);
  put("latest.yml", JSON.stringify(manifest));
  assert.equal((await verifyBuild(dir, tag, key)).length, 3);
  put(files[1], "changed zip");
  await assert.rejects(verifyBuild(dir, tag, key), /SHA-256/);
});
