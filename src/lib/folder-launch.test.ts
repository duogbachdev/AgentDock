import { it, expect } from "vitest";
import { applyFolderDefaults } from "./folder-launch";
const data = {
  profiles: [],
  assignments: [{ folder: "C:/A", id: "", model: "demo.model-1", effort: "high" }],
};
it("applies only validated defaults to a new Codex launch", () => {
  expect(applyFolderDefaults("codex -c tui.animations=false", "C:/A", data)).toBe(
    "codex -c tui.animations=false --model demo.model-1 -c model_reasoning_effort=high",
  );
  for (const command of [
    null,
    "claude",
    "codex resume --last",
    "codex --model custom -c model_reasoning_effort=low",
  ]) {
    expect(applyFolderDefaults(command, "C:/A", data)).toBe(command);
  }
  expect(applyFolderDefaults("codex", "C:/AB", data)).toBe("codex");
  expect(
    applyFolderDefaults("codex", "C:/A", {
      profiles: [],
      assignments: [{ folder: "C:/A", id: "", model: "bad;echo", effort: "bad && echo" }],
    }),
  ).toBe("codex");
});
