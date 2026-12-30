import { invoke } from "./bridge";
import type { AccountAction, AccountView } from "../lib/codex-accounts";
export async function requestAccounts(
  action: AccountAction,
  id = "",
  folder = "",
  name = "",
  color = "blue",
  model = "",
  effort = "",
) {
  return invoke<AccountView>("codex_accounts", { action, id, folder, name, color, model, effort });
}
