import { signal, computed } from "@preact/signals";
import type { AttentionNotification } from "../terminal/agent-notifier";

export type NoticeKind =
  "completed" | "requested" | "error" | "quota" | "available" | "downloaded" | "failed";
export interface Notice {
  id: number;
  at: number;
  kind: NoticeKind;
  title: string;
  detail: string;
  read: boolean;
  paneId?: number;
}
// Window-local and memory-only, so an old pane ID can never target a new session after restart.
export const notices = signal<Notice[]>([]);
export const centerOpen = signal(false);
export const unread = computed(() => notices.value.filter((x) => !x.read).length);
let sequence = 0;
export function postNotice(kind: NoticeKind, title: string, detail = "", paneId?: number) {
  const list = notices.peek();
  const last = list[0];
  if (
    last &&
    !last.read &&
    last.kind === kind &&
    last.title === title &&
    last.detail === detail &&
    last.paneId === paneId &&
    Date.now() - last.at < 2000
  )
    return;
  notices.value = [
    { id: ++sequence, at: Date.now(), kind, title, detail, read: false, paneId },
    ...list,
  ].slice(0, 100);
}
export function noteAgent(n: AttentionNotification) {
  if (n.kind === "completed" || n.kind === "requested" || n.kind === "error")
    postNotice(n.kind, n.workspaceLabel, n.agentLabel ?? "Agent", n.paneId);
}
export function markRead(id?: number) {
  notices.value = notices
    .peek()
    .map((n) => (id === undefined || n.id === id ? { ...n, read: true } : n));
}
