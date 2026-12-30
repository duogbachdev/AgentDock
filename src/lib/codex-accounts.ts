import type { AgentLimitReading } from "./agent-limits";
export interface CodexProfile {
  id: string;
  name: string;
  color: string;
}
export const accountColors = ["blue", "green", "purple", "amber", "pink"] as const;
export const efforts = ["", "low", "medium", "high", "xhigh", "max", "ultra"];
export function isModelId(value: unknown): value is string {
  return (
    typeof value === "string" && (value === "" || /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(value))
  );
}
export interface CodexAssignment {
  model?: string;
  effort?: string;
  folder: string;
  id: string;
}
export interface AccountsData {
  profiles: CodexProfile[];
  assignments: CodexAssignment[];
}
export interface AccountStatus {
  state:
    | "checking"
    | "offline"
    | "signed-out"
    | "connected"
    | "login"
    | "failed"
    | "logout"
    | "missing-cli";
  email?: string;
  plan?: string;
  limits?: AgentLimitReading;
}
export interface AccountView extends AccountsData {
  status: Record<string, AccountStatus>;
  error?: string;
}
export type AccountAction =
  | "list"
  | "add"
  | "rename"
  | "remove"
  | "defaults"
  | "assign"
  | "unassign"
  | "login"
  | "logout"
  | "refresh"
  | "cancel";
export function folderKey(folder: string): string {
  return folder.replaceAll("\\", "/").replace(/\/+$/, "").toLowerCase();
}
export function matchFolder(data: AccountsData, folder: string): CodexAssignment | undefined {
  const key = folderKey(folder);
  let found: CodexAssignment | undefined;
  for (const item of data.assignments) {
    const root = folderKey(item.folder);
    if (
      (key === root || key.startsWith(root + "/")) &&
      (!found || root.length > folderKey(found.folder).length)
    )
      found = item;
  }
  return found;
}
