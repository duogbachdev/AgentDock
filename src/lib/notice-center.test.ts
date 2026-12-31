import { it, expect, beforeEach, vi } from "vitest";
import { postNotice, noteAgent, notices, markRead, unread } from "./notice-center";
import { createAgentNotifier } from "../terminal/agent-notifier";
beforeEach(() => {
  notices.value = [];
});
it("deduplicates repeated latches and routes exact panes even in foreground", () => {
  const send = vi.fn();
  const notifier = createAgentNotifier({
    record: noteAgent,
    send,
    isEnabled: () => true,
    isWindowFocused: () => true,
  });
  const event = {
    paneId: 7,
    revision: 5,
    kind: "requested" as const,
    workspaceLabel: "Atlas",
    agentLabel: "Codex",
  };
  notifier.notifyLatchTransition(event);
  notifier.notifyLatchTransition({ ...event, revision: 6 });
  expect(unread.value).toBe(1);
  expect(notices.value[0].paneId).toBe(7);
  expect(send).not.toHaveBeenCalled();
  notifier.notifyLatchTransition({ ...event, kind: "completed", revision: 7 });
  expect(unread.value).toBe(2);
  markRead(notices.value[0].id);
  expect(unread.value).toBe(1);
  markRead();
  expect(unread.value).toBe(0);
});
it("keeps bounded history and merges immediate duplicates", () => {
  for (let n = 0; n < 150; n++) postNotice("quota", "Account " + n);
  postNotice("quota", "Account 149");
  expect(notices.value).toHaveLength(100);
  expect(notices.value[99].title).toBe("Account 50");
});
