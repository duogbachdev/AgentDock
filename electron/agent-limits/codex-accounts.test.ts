// @vitest-environment node
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createAccounts } from "./codex-accounts";
import { accountHome, profileDirectory } from "./profile-directories";
import { nativeCodex, profileEnv } from "./codex-cli";
import { matchFolder } from "../../src/lib/codex-accounts";
import { discoverCodex } from "../usage/discover";

vi.mock("./codex-cli", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./codex-cli")>()),
  codexExecutable: async () => "fake",
  signInCommand: async () => true,
}));
vi.mock("./codex-reader", () => ({
  readCodexRateLimits: async (
    _cli: string,
    _s: unknown,
    _timeout: number,
    home: string,
    receive: (value: unknown) => void,
  ) => {
    receive({
      type: "chatgpt",
      email: "demo@example.test",
      planType: "plus",
      privateValue: "unwanted",
    });
    return {
      rateLimits: {
        primary: {
          usedPercent: home === first ? 87 : 24,
          windowDurationMins: 300,
          resetsAt: Math.floor(Date.now() / 1000) + 200,
        },
      },
    };
  },
}));
let root: string;
let first: string;
let service: ReturnType<typeof createAccounts>;
let a: string, b: string;
const add = (name: string) =>
  service.dispatch({ action: "add", id: "", name, color: "blue" }).profiles.at(-1)!.id;
const assign = (folder: string, id: string) => service.dispatch({ action: "assign", folder, id });
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "agentdock-accounts-"));
  service = createAccounts(root);
  a = add("A");
  b = add("B");
  first = profileDirectory(path.join(root, "codex-profiles"), a);
});
afterEach(() => {
  service.close();
  fs.rmSync(root, { recursive: true, force: true });
});
it("persists the closest folder, explicit default override and unlink", () => {
  const sub = path.join(root, "project");
  fs.mkdirSync(sub);
  assign(root, a);
  assign(sub, b);
  expect(accountHome(sub)).not.toBe(first);
  expect(accountHome(path.join(root, "project-other"))).toBe(first);
  expect(accountHome(root + "-sibling")).toBeUndefined();
  assign(sub, "");
  expect(accountHome(sub)).toBeUndefined();
  service.close();
  service = createAccounts(root);
  expect(accountHome(sub)).toBeUndefined();
  service.dispatch({ action: "unassign", id: "", folder: sub });
  expect(accountHome(sub)).toBe(first);
});
it("matches mixed case and separators on Windows", () => {
  expect(
    matchFolder({ profiles: [], assignments: [{ id: a, folder: "C:/Demo/" }] }, "c:\\DEMO\\project")
      ?.id,
  ).toBe(a);
});
it("uses separate immutable homes without changing the parent", () => {
  const base = { CODEX_HOME: "default", OpenAI_Api_Key: "example", Path: "bin" };
  expect(profileEnv(first, base)).toEqual({ CODEX_HOME: first, Path: "bin" });
  expect(base.CODEX_HOME).toBe("default");
  expect(() => profileDirectory(root, "../outside")).toThrow("Invalid profile");
  expect(assign(root, "../outside").error).toBeTruthy();
});
it("keeps identity and quota separate and never persists private RPC details", async () => {
  service.dispatch({ action: "login", id: a });
  await vi.waitFor(() =>
    expect(service.dispatch({ action: "list" }).status[a].state).toBe("connected"),
  );
  service.dispatch({ action: "login", id: b });
  await vi.waitFor(() =>
    expect(service.dispatch({ action: "list" }).status[b].state).toBe("connected"),
  );
  const view = service.dispatch({ action: "list" });
  expect(view.status[a].limits?.windows[0].usedPercent).toBe(87);
  expect(view.status[b].limits?.windows[0].usedPercent).toBe(24);
  expect(JSON.stringify(view)).not.toContain("unwanted");
  expect(fs.readFileSync(path.join(root, "codex-profiles", "accounts.json"), "utf8")).not.toContain(
    "demo@example.test",
  );
});
it("prevents accidental deletion of an assigned profile", () => {
  assign(root, a);
  expect(service.dispatch({ action: "remove", id: a }).error).toBeTruthy();
  expect(accountHome(root)).toBe(first);
});
it("rejects a damaged registry without overwriting or falling back", () => {
  service.close();
  const file = path.join(root, "codex-profiles", "accounts.json");
  fs.writeFileSync(file, "invalid");
  service = createAccounts(root);
  expect(service.dispatch({ action: "list" }).error).toBeTruthy();
  expect(() => accountHome(root)).toThrow("Cannot read Codex assignments");
  expect(fs.readFileSync(file, "utf8")).toBe("invalid");
});
it("discovers the Windows npm native binary", () => {
  const binary = path.join(
    root,
    "node_modules/@openai/codex/node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe",
  );
  fs.mkdirSync(path.dirname(binary), { recursive: true });
  fs.writeFileSync(binary, "");
  expect(nativeCodex(path.join(root, "codex.cmd"), "x64")).toBe(binary);
});
it("includes assigned profiles in local usage", () => {
  const file = path.join(first, "sessions", "rollout-demo.jsonl");
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, "");
  vi.stubEnv("CODEX_HOME", path.join(root, "default"));
  try {
    expect(discoverCodex(root).active).toContain(file);
  } finally {
    vi.unstubAllEnvs();
  }
});
