import assert from "node:assert/strict";
import { createHash, verify } from "node:crypto";
import { createReadStream, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tagPattern, flag } from "./windows-release.mjs";

export async function verifyBuild(dir, tag, key) {
  assert(tagPattern.test(tag));
  const version = tag.slice(1);
  const base = "AgentDock-" + version + "-win-x64-";
  const setup = base + "setup.exe";
  const files = [setup, base + "portable.zip", setup + ".blockmap"];
  const sums = readFileSync(join(dir, "SHA256SUMS.txt"), "utf8").trim().split(/\r?\n/);
  assert.equal(sums.length, 3);
  const hashes = [];
  const installer = createHash("sha512");
  for (const file of files) {
    const hash = createHash("sha256");
    assert(statSync(join(dir, file)).size > 0);
    for await (const part of createReadStream(join(dir, file))) {
      hash.update(part);
      if (file === setup) installer.update(part);
    }
    const digest = hash.digest("hex");
    assert(sums.includes(digest + "  " + file), "Invalid SHA-256 for " + file);
    hashes.push(digest);
  }
  const size = statSync(join(dir, setup)).size;
  assert(size > 1000000 && size < 536870912);
  const sha512 = installer.digest("base64");
  const manifest = JSON.parse(readFileSync(join(dir, "latest.yml"), "utf8"));
  const { signature, ...rest } = manifest;
  assert.deepEqual(rest, { version, path: setup, sha512, files: [{ url: setup, size, sha512 }] });
  const data = JSON.stringify(["AgentDock/win-x64/nsis/v1", version, setup, size, sha512]);
  assert(
    verify(
      null,
      Buffer.from(data),
      { key: Buffer.from(key, "base64"), type: "spki", format: "der" },
      Buffer.from(signature, "base64"),
    ),
    "Invalid update authorization",
  );
  return hashes;
}

if (import.meta.main) {
  const [dir, tag, status, report] = process.argv.slice(2);
  assert(["signed", "unsigned"].includes(status));
  const signed = status === "signed";
  assert(!flag(process.env.SIGNPATH_REQUIRED) || signed, "Signing is mandatory");
  const { key } = JSON.parse(readFileSync("electron/updater/agentdock-public.json", "utf8"));
  const hashes = await verifyBuild(dir, tag, key);
  writeFileSync(report, JSON.stringify({ tag, hashes, signed }));
}
