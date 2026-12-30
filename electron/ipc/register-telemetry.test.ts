import { expect, it, vi } from "vitest";
import { registerTelemetry } from "./register-telemetry";
const { handlers } = vi.hoisted(() => ({
  handlers: new Map<string, (...args: unknown[]) => unknown>(),
}));
vi.mock("electron", () => ({
  ipcMain: { handle: (key: string, fn: (...args: unknown[]) => unknown) => handlers.set(key, fn) },
}));

it("never sends analytics even if a stale window tries to enable it", async () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  try {
    const host = registerTelemetry();
    const disabled = { consent: "declined", consentVersion: 0 };
    expect(handlers.get("telemetry_set_enabled")?.({}, { enabled: true })).toEqual(disabled);
    expect(handlers.get("telemetry_state")?.()).toEqual(disabled);
    handlers.get("telemetry_count")?.({}, { kind: "launch", key: "codex", value: 1 });
    await host.flushOnQuit();
    expect(send).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
