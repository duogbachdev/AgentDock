import { signal } from "@preact/signals";
import type { AccountView } from "../lib/codex-accounts";
export const accountView = signal<AccountView>({ profiles: [], assignments: [], status: {} });
