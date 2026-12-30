import path from "node:path";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { discoverAgents } from "../agents";

// Resolve npm's native payload without launching a .cmd through a shell.
export function nativeCodex(binary: string, arch: string = process.arch): string | undefined {
  if (/\.exe$/i.test(binary)) return binary;
  const platform = arch === "arm64" ? "aarch64" : "x86_64";
  const triple = platform + "-pc-windows-msvc";
  const pkg = path.join(path.dirname(binary), "node_modules", "@openai", "codex");
  const optional = "codex-win32-" + arch;
  for (const base of [
    path.join(pkg, "node_modules", "@openai", optional),
    path.join(pkg, "..", optional),
    pkg,
  ]) {
    for (const folder of ["bin", "codex"]) {
      const candidate = path.join(base, "vendor", triple, folder, "codex.exe");
      if (fs.statSync(candidate, { throwIfNoEntry: false })?.isFile()) return candidate;
    }
  }
  return undefined;
}

export async function codexExecutable() {
  const found = (await discoverAgents(["codex"])).find((a) => a.name === "codex")?.path;
  if (!found) return undefined;
  return process.platform === "win32" ? nativeCodex(found) : found;
}

export function profileEnv(home: string, base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const env = { ...base };
  for (const key of Object.keys(env)) {
    if (
      /^(CODEX_HOME|OPENAI_API_KEY|CODEX_API_KEY|CODEX_ACCESS_TOKEN|CODEX_SQLITE_HOME|CODEX_APP_SERVER_URL|CODEX_THREAD_ID|CODEX_INTERNAL_ORIGINATOR_OVERRIDE)$/i.test(
        key,
      )
    )
      delete env[key];
  }
  env.CODEX_HOME = home;
  return env;
}

export function signInCommand(
  executable: string,
  home: string,
  action: "login" | "logout",
  signal: AbortSignal,
) {
  return new Promise<boolean>((resolve) => {
    const child = execFile(
      executable,
      [action],
      {
        cwd: home,
        env: profileEnv(home),
        windowsHide: true,
        signal,
        timeout: action === "login" ? 180000 : 20000,
        maxBuffer: 128 * 1024,
      },
      (error) => resolve(!error),
    );
    child.stdin?.end();
  });
}
