import { expect, it } from "vitest";
import { AGENT_DEFINITIONS } from "./agent-registry";
import { agentLaunchCommand } from "../launch-command";
it("keeps approval and sandbox settings at CLI defaults for new installations", () => {
  for (const agent of AGENT_DEFINITIONS) {
    const command = agent.defaultCommand ?? agent.id;
    expect(command).not.toMatch(/--(dangerously-|yolo|force|full-auto|trust-all)/);
  }
  expect(agentLaunchCommand("codex", [], {})).toBe("codex -c tui.animations=false");
  for (const id of ["claude", "gemini", "agy"]) expect(agentLaunchCommand(id, [], {})).toBe(id);
});
it("respects an explicitly chosen Codex profile", () => {
  const command = "codex --dangerously-bypass-approvals-and-sandbox";
  expect(agentLaunchCommand("codex", [{ id: "lp:opt-in", command }], { codex: "lp:opt-in" })).toBe(
    command,
  );
});
