import { currentLimitWindows, limitWindowLabel, type LimitWindow } from "../../lib/agent-limits";
import { postNotice } from "../../lib/notice-center";
import { sendAgentNotification } from "../../lib/native-notification";
import { quotaEvent, remaining } from "../../lib/quota";
import { desktop, say } from "../../lib/desktop";
import { signal } from "@preact/signals";
import { requestAccounts } from "../../host/codex-accounts-host";
import type { AccountAction, AccountView } from "../../lib/codex-accounts";
import { openSettingsAt } from "../settings/settings-focus-store";
import { accountView } from "../../usage/profile-view";
export { accountView };
export const accountFolder = signal("");
export const accountError = signal("");
export const accountBusy = signal(false);
export function showAccounts(folder = "") {
  accountFolder.value = folder;
  openSettingsAt("accounts");
}
const seen = new Map<string, LimitWindow>();
let notify = true;
function alertChanges(view: AccountView) {
  const messages: string[] = [];
  const now = Date.now();
  for (const p of view.profiles) {
    const s = view.status[p.id];
    if (s?.state !== "connected") continue;
    for (const w of currentLimitWindows(s.limits, now)) {
      const key = (s.email?.toLowerCase() || p.id) + ":" + w.durationMinutes;
      const event = quotaEvent(seen.get(key), w, now);
      seen.set(key, w);
      if (event)
        messages.push(
          p.name +
            " · " +
            limitWindowLabel(w.durationMinutes) +
            " · " +
            (event === "reset"
              ? say("Quota reset", "Đã đặt lại hạn mức")
              : remaining(w) + say("% left", "% còn lại")),
        );
    }
  }
  if (notify && messages.length && desktop.peek().alerts) {
    for (const message of messages) postNotice("quota", message);
    void sendAgentNotification({
      title: say("AgentDock · Codex quota", "AgentDock · Hạn mức Codex"),
      body: messages.join("\n"),
    });
  }
}
let sequence = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
export async function updateAccounts(
  action: AccountAction = "list",
  id = "",
  folder = "",
  name = "",
  color = "blue",
  model = "",
  effort = "",
) {
  if (accountBusy.peek()) return false;
  const current = ++sequence;
  if (action !== "list") {
    accountBusy.value = true;
    accountError.value = "";
  }
  clearTimeout(timer);
  try {
    const next = await requestAccounts(action, id, folder, name, color, model, effort);
    if (current !== sequence) return false;
    if (next.error) accountError.value = next.error;
    accountView.value = next;
    alertChanges(next);
    return !next.error;
  } catch {
    accountError.value = "Could not reach the local account service.";
    return false;
  } finally {
    if (current === sequence) {
      accountBusy.value = false;
      const pending = Object.values(accountView.peek().status).some((s) =>
        ["checking", "login", "logout"].includes(s.state),
      );
      timer = setTimeout(() => void updateAccounts(), pending ? 1200 : 60000);
    }
  }
}
export async function observeAccounts(primary = true) {
  notify = primary;
  await updateAccounts();
  window.addEventListener("focus", () => void updateAccounts());
}
