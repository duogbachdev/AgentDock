import { execFile } from "node:child_process";
import { join } from "node:path";
import type { SignatureStatus } from "../src/lib/signature-status";

export function signatureStatus(value: string): SignatureStatus {
  switch (value.trim()) {
    case "Valid":
      return "valid";
    case "NotSigned":
      return "unsigned";
    case "HashMismatch":
    case "NotTrusted":
    case "Incompatible":
    case "NotSupportedFileFormat":
      return "invalid";
    default:
      return "unknown";
  }
}

// Only inspect this process's image. The renderer cannot supply a path or script.
export function inspectWindowsSignature(): Promise<SignatureStatus> {
  const root = process.env.SystemRoot;
  if (!root || process.platform !== "win32") return Promise.resolve("unknown");
  return new Promise((resolve) => {
    const exe = join(root, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
    const check =
      "$ErrorActionPreference='Stop'; [Console]::Write((Microsoft.PowerShell.Security\\Get-AuthenticodeSignature -LiteralPath $env:AGENTDOCK_IMAGE).Status.ToString())";
    execFile(
      exe,
      ["-NoProfile", "-NonInteractive", "-Command", check],
      {
        windowsHide: true,
        timeout: 12000,
        maxBuffer: 8192,
        env: {
          ...process.env,
          AGENTDOCK_IMAGE: process.execPath,
          PSModulePath: join(root, "System32", "WindowsPowerShell", "v1.0", "Modules"),
        },
      },
      (error, stdout) => resolve(error ? "unknown" : signatureStatus(stdout)),
    );
  });
}
