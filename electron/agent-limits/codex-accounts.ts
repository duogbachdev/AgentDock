import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  efforts,
  isModelId,
  accountColors,
  folderKey,
  type AccountsData,
  type AccountView,
  type AccountStatus,
} from "../../src/lib/codex-accounts";
import { codexLimits, limitRecord, LIMIT_REFRESH_MS } from "../../src/lib/agent-limits";
import { profileDirectory, connectDirectories } from "./profile-directories";
import { codexExecutable, signInCommand } from "./codex-cli";
import { readCodexRateLimits } from "./codex-reader";

const empty = (): AccountsData => ({ profiles: [], assignments: [] });
function checked(input: AccountsData): AccountsData {
  const ids = new Set<string>();
  const profiles = input.profiles.map(({ name, id, color }) => {
    profileDirectory(".", id);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 40 ||
      /[\p{Cc}\p{Cf}]/u.test(name) ||
      !accountColors.some((c) => c === color) ||
      ids.has(id)
    )
      throw Error("Invalid account");
    ids.add(id);
    return { name, id, color };
  });
  const assignments = input.assignments.map(({ folder, id, model = "", effort = "" }) => {
    if (
      !isModelId(model) ||
      !efforts.includes(effort) ||
      !path.isAbsolute(folder) ||
      folder.includes("\0") ||
      path.resolve(folder) !== folder ||
      (id !== "" && !ids.has(id))
    )
      throw Error("Invalid assignment");
    return { folder, id, model, effort };
  });
  return { profiles, assignments };
}
export function createAccounts(userData: string) {
  const root = path.join(userData, "codex-profiles");
  const file = path.join(root, "accounts.json");
  let locked = false;
  let data = empty();
  try {
    if (fs.existsSync(file)) data = checked(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch {
    locked = true;
  }
  connectDirectories(root, () => {
    if (locked) throw Error("Cannot read Codex assignments. Check accounts.json.");
    return data;
  });
  const status: Record<string, AccountStatus> = {};
  const flights = new Map<string, AbortController>();
  const last = new Map<string, number>();
  let closed = false;
  const directory = (id: string) => profileDirectory(root, id);
  const save = (next: AccountsData) => {
    const clean = checked(next);
    fs.mkdirSync(root, { recursive: true, mode: 0o700 });
    const tmp = file + "." + randomUUID();
    fs.writeFileSync(tmp, JSON.stringify(clean, null, 2), { flag: "wx", mode: 0o600 });
    fs.renameSync(tmp, file);
    data = clean;
  };
  const view = (error?: string): AccountView => ({ ...data, status: { ...status }, error });
  async function run(id: string, op: "refresh" | "login" | "logout") {
    if (closed || flights.has(id)) return;
    const task = new AbortController();
    flights.set(id, task);
    const { signal } = task;
    const home = directory(id);
    last.set(id, Date.now());
    const previous = status[id];
    status[id] = op === "refresh" ? { ...previous, state: "checking" } : { state: op };
    let user: AccountStatus | undefined;
    try {
      const cli = await codexExecutable();
      if (signal.aborted) return;
      if (!cli) {
        status[id] = { state: "missing-cli" };
        return;
      }
      if (op !== "refresh") {
        const success = await signInCommand(cli, home, op, signal);
        if (signal.aborted) return;
        if (!success) {
          status[id] = { state: "failed" };
          return;
        }
        if (op === "logout") {
          status[id] = { state: "signed-out" };
          return;
        }
      }
      const reply = await readCodexRateLimits(cli, signal, 20000, home, (raw) => {
        const record = limitRecord(raw);
        if (record?.type === "chatgpt") {
          user = {
            state: "connected",
            email: typeof record.email === "string" ? record.email.slice(0, 160) : undefined,
            plan: typeof record.planType === "string" ? record.planType.slice(0, 40) : undefined,
          };
        }
      });
      if (!signal.aborted)
        status[id] = user
          ? { ...user, limits: codexLimits(reply, Date.now()) }
          : { state: "signed-out" };
    } catch {
      if (!signal.aborted) status[id] = user ?? { state: "offline" };
    } finally {
      if (flights.get(id) === task) flights.delete(id);
    }
  }
  function dispatch(payload: unknown): AccountView {
    if (locked) return view("Could not read accounts.json. Your settings were left untouched.");
    try {
      const args = limitRecord(payload);
      if (!args) return view("Invalid request.");
      const { action, id, name, folder, color } = args;
      if (action === "list" || action === "refresh") {
        for (const profile of data.profiles) {
          const key = profile.id;
          if (
            action === "refresh" ||
            (!["signed-out", "failed"].includes(status[key]?.state) &&
              Date.now() - (last.get(key) ?? 0) >= LIMIT_REFRESH_MS)
          )
            void run(key, "refresh");
        }
        return view();
      }
      if (typeof id !== "string") return view("Invalid account.");
      const selected = data.profiles.find((p) => p.id === id);
      if (action === "add" || action === "rename") {
        if (
          typeof name !== "string" ||
          !name.trim() ||
          name.trim().length > 40 ||
          typeof color !== "string" ||
          !accountColors.some((c) => c === color)
        )
          return view("Choose a name and color.");
        if (
          data.profiles.some(
            (p) =>
              p.name.toLowerCase() === name.trim().toLowerCase() &&
              (action === "add" || p.id !== id),
          )
        )
          return view("That name is in use.");
        const profile = { name: name.trim(), color, id: action === "add" ? randomUUID() : id };
        if (action === "add") {
          if (data.profiles.length >= 12) return view("Up to 12 local profiles are supported.");
          const home = directory(profile.id);
          fs.mkdirSync(home, { recursive: true, mode: 0o700 });
          fs.writeFileSync(
            path.join(home, "config.toml"),
            'forced_login_method = "chatgpt"\ncli_auth_credentials_store = "file"\n',
            { flag: "wx", mode: 0o600 },
          );
          save({ ...data, profiles: [...data.profiles, profile] });
          status[profile.id] = { state: "signed-out" };
        } else if (selected)
          save({ ...data, profiles: data.profiles.map((p) => (p.id === id ? profile : p)) });
        return view();
      }
      if (
        action === "assign" &&
        typeof folder === "string" &&
        path.isAbsolute(folder) &&
        (selected || id === "")
      ) {
        const full = path.normalize(path.resolve(folder));
        if (!fs.statSync(full).isDirectory()) return view("Folder is unavailable.");
        const assignments = data.assignments.filter((a) => folderKey(a.folder) !== folderKey(full));
        const before = data.assignments.find((a) => folderKey(a.folder) === folderKey(full));
        assignments.push({ ...before, folder: full, id });
        save({ ...data, assignments });
        return view();
      }
      if (
        action === "defaults" &&
        typeof folder === "string" &&
        isModelId(args.model) &&
        typeof args.effort === "string" &&
        efforts.includes(args.effort)
      ) {
        const { model, effort } = args;
        save({
          ...data,
          assignments: data.assignments.map((a) =>
            a.folder === folder && a.id === id ? { ...a, model, effort } : a,
          ),
        });
        return view();
      }
      if (action === "unassign" && typeof folder === "string") {
        save({
          ...data,
          assignments: data.assignments.filter((a) => folderKey(a.folder) !== folderKey(folder)),
        });
        return view();
      }
      if (!selected) return view("Select an existing account.");
      if (action === "remove") {
        if (data.assignments.some((a) => a.id === id))
          return view("Unlink this account from all folders first.");
        if (flights.has(id) || status[id]?.state !== "signed-out")
          return view("Sign out before removing this profile.");
        save({ ...data, profiles: data.profiles.filter((p) => p.id !== id) });
        delete status[id];
        last.delete(id);
      } else if (action === "cancel") {
        if (status[id]?.state === "login") {
          flights.get(id)?.abort();
          flights.delete(id);
          status[id] = { state: "failed" };
        }
      } else if (action === "login" || action === "logout") {
        if (action === "login" && [...flights.keys()].some((k) => status[k]?.state === "login"))
          return view("Finish the current sign-in first.");
        if (action === "login" && status[id]?.state === "connected")
          return view("Sign out before changing this account.");
        void run(id, action);
      } else return view("Unknown account action.");
      return view();
    } catch {
      return view("Could not save the change. Check the folder or profile settings.");
    }
  }
  return {
    dispatch,
    close() {
      closed = true;
      for (const task of flights.values()) task.abort();
    },
  };
}
