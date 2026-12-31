import { expect, it } from "vitest";
import { matchesMessage } from "./search";

it("searches human and assistant messages without searching command output or developer instructions", () => {
  const found = (type: string, payload: unknown) =>
    matchesMessage(JSON.stringify({ type, payload }), "đăng nhập");
  for (const type of ["user_message", "agent_message"])
    expect(found("event_msg", { type, message: "Đăng nhập" })).toBe(true);
  for (const role of ["user", "assistant", "developer", "system"]) {
    expect(
      found("response_item", {
        type: "message",
        role,
        content: [{ type: "output_text", text: "ĐĂNG NHẬP" }],
      }),
    ).toBe(["user", "assistant"].includes(role));
  }
  expect(found("response_item", { type: "function_call_output", output: "đăng nhập" })).toBe(false);
  expect(matchesMessage("{invalid message", "invalid")).toBe(false);
});
