// Run on the maintainer's Windows account. Never put the signing key in the repo.
import {
  generateKeyPairSync,
  createPrivateKey,
  createPublicKey,
  sign,
  createHash,
} from "node:crypto";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  statSync,
  createReadStream,
} from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { strict as assert } from "node:assert";
const [action, dir] = process.argv.slice(2);
assert(process.platform === "win32" && process.env.LOCALAPPDATA);
const keyDir = join(process.env.LOCALAPPDATA, "AgentDockRelease");
const keyPath = join(keyDir, "update-key.dpapi");
const publicPath = "electron/updater/agentdock-public.json";
function protect(bytes, op) {
  const ps = join(
    process.env.SystemRoot,
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
  const cmd =
    "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $inputBytes=[Convert]::FromBase64String([Console]::In.ReadToEnd()); [Console]::Write([Convert]::ToBase64String([System.Security.Cryptography.ProtectedData]::" +
    op +
    "($inputBytes,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser)))";
  const result = spawnSync(ps, ["-NoProfile", "-NonInteractive", "-Command", cmd], {
    input: bytes.toString("base64"),
    windowsHide: true,
  });
  if (result.status !== 0 || !result.stdout?.length) throw Error("Could not use Windows DPAPI");
  return Buffer.from(result.stdout.toString(), "base64");
}
const pub = (key) =>
  createPublicKey(key).export({ type: "spki", format: "der" }).toString("base64");
if (action === "init") {
  assert(!existsSync(keyPath) && !existsSync(publicPath), "Refusing to replace an existing key.");
  mkdirSync(keyDir, { recursive: true });
  const { privateKey } = generateKeyPairSync("ed25519");
  writeFileSync(keyPath, protect(privateKey.export({ type: "pkcs8", format: "der" }), "Protect"), {
    flag: "wx",
  });
  writeFileSync(publicPath, JSON.stringify({ key: pub(privateKey) }) + "\n", { flag: "wx" });
  process.stdout.write("Created public key and private Windows DPAPI key.\n");
} else {
  assert(
    action === "sign" && dir,
    "Usage: node scripts/authorize-windows.mjs sign <verified build directory>",
  );
  const version = JSON.parse(readFileSync("package.json", "utf8")).version;
  assert(/^\d+\.\d+\.\d+$/.test(version));
  const path = "AgentDock-" + version + "-win-x64-setup.exe";
  const file = resolve(dir, path);
  const size = statSync(file).size;
  assert(size > 1000000 && size < 536870912);
  const hash = createHash("sha512");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  const sha512 = hash.digest("base64");
  const key = createPrivateKey({
    key: protect(readFileSync(keyPath), "Unprotect"),
    format: "der",
    type: "pkcs8",
  });
  assert(pub(key) === JSON.parse(readFileSync(publicPath, "utf8")).key, "Mismatched release key");
  const signed = JSON.stringify(["AgentDock/win-x64/nsis/v1", version, path, size, sha512]);
  const signature = sign(null, Buffer.from(signed), key).toString("base64");
  // JSON is valid YAML. Emit exactly one target, never a feed-controlled URL.
  const manifest = { version, files: [{ url: path, size, sha512 }], path, sha512, signature };
  writeFileSync(join(dir, "latest.yml"), JSON.stringify(manifest, null, 2) + "\n");
  process.stdout.write("Authorized " + path + " for in-app updates.\n");
}
