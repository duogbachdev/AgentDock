import { createHash, verify } from "node:crypto";
import { createReadStream } from "node:fs";
import releaseKey from "./agentdock-public.json";
import { newerRelease } from "../../src/lib/desktop-options";

export const releases = "https://github.com/duogbachdev/AgentDock/releases/download/";
export const latest = "https://api.github.com/repos/duogbachdev/AgentDock/releases/latest";

export function stableTag(current: string, release: unknown) {
  if (
    !release ||
    typeof release !== "object" ||
    !("tag_name" in release) ||
    !("draft" in release) ||
    release.draft !== false ||
    !("prerelease" in release) ||
    release.prerelease !== false
  )
    throw Error("Expected a stable GitHub release");
  return newerRelease(current, release.tag_name);
}

export function verifyFeed(tag: string, input: unknown, key = releaseKey.key) {
  const v = tag.slice(1);
  const path = "AgentDock-" + v + "-win-x64-setup.exe";
  if (
    !/^v(?:0|[1-9]\d{0,7})(?:\.(?:0|[1-9]\d{0,7})){2}$/.test(tag) ||
    !input ||
    typeof input !== "object"
  )
    throw Error("Invalid AgentDock release");
  const m = input as Record<string, unknown>;
  const f = Array.isArray(m.files) && m.files.length === 1 ? m.files[0] : null;
  const size: unknown = f?.size;
  const hash = m.sha512;
  if (
    m.version !== v ||
    m.path !== path ||
    f?.url !== path ||
    typeof size !== "number" ||
    !Number.isSafeInteger(size) ||
    size < 1000000 ||
    size >= 536870912 ||
    typeof hash !== "string" ||
    !/^[a-zA-Z0-9+/]{86}==$/.test(hash) ||
    f.sha512 !== hash ||
    typeof m.signature !== "string"
  )
    throw Error("Invalid Windows manifest");
  const bytes = Buffer.from(JSON.stringify(["AgentDock/win-x64/nsis/v1", v, path, size, hash]));
  if (
    !verify(
      null,
      bytes,
      { key: Buffer.from(key, "base64"), type: "spki", format: "der" },
      Buffer.from(m.signature, "base64"),
    )
  )
    throw Error("Untrusted AgentDock manifest");
  return { version: v, path, sha512: hash, files: [{ url: path, size, sha512: hash }] };
}

export async function checkInstaller(file: string, expected: string) {
  const hash = createHash("sha512");
  for await (const part of createReadStream(file)) hash.update(part);
  if (hash.digest("base64") !== expected) throw Error("Installer integrity check failed");
}
