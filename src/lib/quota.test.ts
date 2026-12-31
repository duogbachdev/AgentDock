import { describe, it, expect } from "vitest";
import { newerRelease } from "./desktop-options";
import { remaining, suggest, quotaEvent } from "./quota";
import type { AccountView } from "./codex-accounts";
import type { LimitWindow } from "./agent-limits";

const now = 1000000;
const windowAt = (left: number, reset = now + 60000): LimitWindow => ({
  durationMinutes: 300,
  usedPercent: 100 - left,
  resetsAtMs: reset,
});
const profiles = ["a", "b", "c"].map((id) => ({ id, name: id, color: "blue" }));
function accounts(): AccountView {
  const status: AccountView["status"] = {};
  for (const [id, left, weekly] of [
    ["a", 12, 60],
    ["b", 95, 8],
    ["c", 88, 60],
  ] as const) {
    status[id] = {
      state: "connected",
      limits: {
        state: "ready",
        agent: "codex",
        observedAtMs: now,
        windows: [windowAt(left), { ...windowAt(weekly), durationMinutes: 10080 }],
      },
    };
  }
  return { profiles, status, assignments: [{ id: "a", folder: "C:/Atlas" }] };
}
describe("2.15 profile suggestions", () => {
  it("uses the smaller window, honors child folders and never mutates the binding", () => {
    const a = accounts();
    expect(suggest(a, "c:/ATLAS/app", now)).toMatchObject({ id: "c", left: 60 });
    expect(a.assignments[0].id).toBe("a");
    a.status.c.state = "offline";
    expect(suggest(a, "c:/Atlas", now)).toBeUndefined();
    expect(suggest(a, "D:/other", now)?.id).toBe("a");
  });
  it("skips stale, unknown, exhausted or duplicate accounts", () => {
    const a = accounts();
    a.status.a.email = "test@example.org";
    a.status.c.email = "TEST@example.org";
    expect(suggest(a, "C:/Atlas", now)).toBeUndefined();
    expect(suggest(a, "D:/test", now + 400000)).toBeUndefined();
    a.status.a.state = "checking";
    expect(suggest(a, "C:/Atlas", now)).toBeUndefined();
    for (const profile of profiles)
      a.status[profile.id].limits = {
        agent: "codex",
        state: "ready",
        observedAtMs: now,
        windows: [windowAt(0)],
      };
    expect(suggest(a, "D:/test", now)).toBeUndefined();
  });
  it("reports threshold crossings once and confirms a reset on fresh data", () => {
    expect(remaining(windowAt(19.8))).toBe(19);
    for (const n of [20, 10, 5]) {
      expect(quotaEvent(windowAt(n + 1), windowAt(n), now)).toBe("low");
      expect(quotaEvent(windowAt(n), windowAt(n), now)).toBeUndefined();
    }
    expect(quotaEvent(windowAt(1, now - 1), windowAt(99), now)).toBe("reset");
    expect(quotaEvent(windowAt(1), windowAt(99), now)).toBeUndefined();
  });
});
describe("AgentDock release tags", () => {
  it("compares numeric components and declines malformed responses", () => {
    expect(newerRelease("2.15.0", "v2.15.1")).toBe("v2.15.1");
    expect(newerRelease("2.15.0", "v2.9.8")).toBeNull();
    expect(newerRelease("2.15.0", "v2.15.0")).toBeNull();
    for (const v of ["v2.16.0-rc", "v3.0.0/other", "https://example.org", null])
      expect(() => newerRelease("2.15.0", v)).toThrow("Invalid release");
  });
});
