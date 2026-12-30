import { signal } from "@preact/signals";
import { requestAccounts } from "../../host/codex-accounts-host";
import type { AccountAction } from "../../lib/codex-accounts";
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
export async function observeAccounts() {
  await updateAccounts();
  window.addEventListener("focus", () => void updateAccounts());
}
