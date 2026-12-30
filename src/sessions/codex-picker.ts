import { signal } from "@preact/signals";
import type { SessionEntry } from "../lib/session-history";
import { listSessions } from "../host/sessions-host";

export const codexPickerOpen = signal(false);
export function openCodexHistory() {
  codexPickerOpen.value = true;
}

// Keep only the length of the matching prefix. Never buffer arbitrary terminal input.
export function resumeShortcut() {
  const command = "/resume";
  let matched = 0;
  return (data: string, isCodex: boolean, line: () => string) => {
    const submit = data === "\r" || data === "\n";
    if (submit) {
      const complete = matched === command.length;
      matched = 0;
      if (!complete) return false;
      const current = line().trim();
      // Windows process detection can lag behind the actual Codex prompt.
      // Codex prompt markers U+203A and U+276F are terminal data.
      return (
        /^[\u203A\u276F]\s*\/resume$/.test(current) ||
        (isCodex && /^(?:>\s*)?\/resume$/.test(current))
      );
    }
    matched =
      data === command
        ? command.length
        : data.length === 1 && data === command[matched]
          ? matched + 1
          : data === "/"
            ? 1
            : 0;
    return false;
  };
}

export async function loadCodexHistory(
  aborted: () => boolean,
  update: (rows: SessionEntry[]) => void,
  fetchPage = listSessions,
) {
  const rows = new Map<string, SessionEntry>();
  for (let offset = 0; !aborted();) {
    const result = await fetchPage(500, offset);
    if (aborted()) return;
    if (result.status !== "supported" || result.snapshot.limit <= 0)
      throw Error("History unavailable");
    const { entries, totals, limit } = result.snapshot;
    for (const entry of entries) {
      const key = entry.codexProfile?.id + ":" + entry.sessionId;
      if (entry.agent === "codex" && entry.codexProfile && !rows.has(key)) rows.set(key, entry);
    }
    update([...rows.values()]);
    offset += limit;
    if (offset >= totals.codex) return;
  }
}
