import { describe, expect, it } from "vitest";
import { resumeShortcut, loadCodexHistory } from "./codex-picker";
describe("Codex history", () => {
  it("intercepts only the whole command at the Codex prompt, once", () => {
    const match = resumeShortcut();
    const type = (text: string, agent = true, line = "› /resume") =>
      [...text].map((data) => match(data, agent, () => line)).at(-1);
    expect(type("/resume\r")).toBe(true);
    expect(type("\r")).toBe(false);
    expect(type("/resume\r", false, "PS > /resume")).toBe(false);
    expect(type("/resume\r", true, "› explain /resume")).toBe(false);
    expect(type("/resume test\r")).toBe(false);
    expect(type("/resume\r", false)).toBe(true);
  });
  it("reaches older profiles past empty pages and preserves the same ID in distinct profiles", async () => {
    const offsets: number[] = [];
    const entry = {
      agent: "codex" as const,
      sessionId: "x",
      cwd: "C:/demo",
      title: null,
      lastActivityMs: 1,
      sourcePath: "demo",
    };
    let count = 0;
    await loadCodexHistory(
      () => false,
      (rows) => {
        count = rows.length;
      },
      async (limit, offset = 0) => {
        offsets.push(offset);
        return {
          status: "supported",
          snapshot: {
            entries:
              offset === 0
                ? []
                : ["system", "test", "test"].map((id) => ({
                    ...entry,
                    codexProfile: { id, name: id },
                  })),
            limit,
            totals: { claude: 0, codex: 2500 },
          },
        };
      },
    );
    expect(count).toBe(2);
    expect(offsets).toEqual([0, 500, 1000, 1500, 2000]);
  });
});
