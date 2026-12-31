import { describe, it, expect } from "vitest";
import { generateKeyPairSync, sign, createHash } from "node:crypto";
import { stableTag, verifyFeed, checkInstaller } from "./agentdock-feed";
import { readFileSync } from "node:fs";
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const key = publicKey.export({ type: "spki", format: "der" }).toString("base64");
const version = "2.16.1",
  tag = "v" + version,
  path = "AgentDock-" + version + "-win-x64-setup.exe",
  size = 1234567;
const sha512 = createHash("sha512").update("sample").digest("base64");
const signature = sign(
  null,
  Buffer.from(JSON.stringify(["AgentDock/win-x64/nsis/v1", version, path, size, sha512])),
  privateKey,
).toString("base64");
const data = { version, path, sha512, files: [{ url: path, sha512, size }], signature };
describe("AgentDock update channel", () => {
  it("selects newer stable GitHub releases only", () => {
    const meta = { tag_name: tag, draft: false, prerelease: false };
    expect(stableTag("2.16.0", meta)).toBe(tag);
    expect(stableTag(version, meta)).toBeNull();
    expect(stableTag("2.17.0", meta)).toBeNull();
    for (const override of [
      { draft: true },
      { prerelease: true },
      { tag_name: tag + "-rc" },
      { tag_name: "../evil" },
    ])
      expect(() => stableTag("2.16.0", { ...meta, ...override })).toThrow(
        /stable GitHub release|Invalid release/,
      );
  });
  it("returns only the authenticated installer and ignores injected properties", () => {
    const result = verifyFeed(
      tag,
      {
        ...data,
        packages: {},
        releaseNotes: "test",
        files: [{ ...data.files[0], isAdminRightsRequired: true }],
      },
      key,
    );
    expect(result).toEqual({ version, path, files: data.files, sha512 });
  });
  it("rejects wrong public keys and modified assets", () => {
    expect(() => verifyFeed(tag, data)).toThrow("Untrusted AgentDock manifest");
    expect(() => verifyFeed("v2.16.2", data, key)).toThrow("Invalid Windows manifest");
    for (const override of [
      { signature: "" },
      { sha512: "" },
      { version: "2.16.2" },
      { path: "..\\app.exe" },
      { files: [] },
      { files: [{ ...data.files[0], size: size + 1 }] },
      { files: [{ ...data.files[0], url: "https://example.org/payload.exe" }] },
    ])
      expect(() => verifyFeed(tag, { ...data, ...override }, key)).toThrow(
        /Invalid Windows manifest|Untrusted AgentDock manifest/,
      );
  });
  it("checks the cached executable again before closing terminals", async () => {
    const file = "package.json";
    await expect(checkInstaller(file, sha512)).rejects.toThrow("integrity");
    await expect(
      checkInstaller(file, createHash("sha512").update(readFileSync(file)).digest("base64")),
    ).resolves.toBeUndefined();
  });
});
