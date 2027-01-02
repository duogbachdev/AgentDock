import { ClockCounterClockwise } from "@phosphor-icons/react";
import { DeckIcon } from "../controls/deck-icon";
import { tr, say } from "../../lib/desktop";
import { Dashboard, Suggestion } from "./quota";
import { openCodexHistory } from "../../sessions/codex-picker";
import { FolderDefaults } from "./folder-defaults";
import { useSignal } from "@preact/signals";
import { useState } from "preact/hooks";
import { open } from "../../host/dialog-host";
import {
  currentLimitWindows,
  limitWindowLabel,
  type AgentLimitReading,
} from "../../lib/agent-limits";
import {
  accountColors,
  matchFolder,
  folderKey,
  type CodexProfile,
  type AccountStatus,
} from "../../lib/codex-accounts";
import { Button } from "../controls/button";
import { Input } from "../controls/input";
import {
  accountView,
  accountError,
  accountBusy,
  accountFolder,
  updateAccounts,
  showAccounts,
} from "./account-store";
import { useAgentLimits } from "../usage/use-agent-limits";
const colors: Record<string, string> = {
  blue: "bg-blue-400",
  green: "bg-emerald-400",
  purple: "bg-violet-400",
  amber: "bg-amber-400",
  pink: "bg-pink-400",
};
function Dot({ color }: { color: string }) {
  return (
    <span
      className={"inline-block size-2 shrink-0 rounded-full " + colors[color]}
      aria-hidden="true"
    />
  );
}
const labels: Record<AccountStatus["state"], string> = {
  "signed-out": "Signed out",
  checking: "Checking…",
  login: "Finish sign-in in your browser",
  logout: "Signing out…",
  connected: "Connected",
  offline: "Account unavailable. Check your connection.",
  failed: "Could not finish. Check your sign-in and retry.",
  "missing-cli": "Install Codex CLI and reopen AgentDock.",
};
function Quota({ reading }: { reading?: AgentLimitReading }) {
  const windows = currentLimitWindows(reading, Date.now());
  if (!windows.length) return <p className="text-xs text-muted-foreground">Quota unavailable</p>;
  return (
    <div className="grid gap-2">
      {windows.map((w, i) => {
        const left = Math.floor(100 - w.usedPercent);
        return (
          <div key={i} className="grid gap-1">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs tabular-nums">
              <span className={left <= 20 ? "text-amber-500" : "text-foreground"}>
                {limitWindowLabel(w.durationMinutes)} · {left}% left
                {left <= 20 ? " · Low quota" : ""}
              </span>
              <span className="text-muted-foreground">
                Resets{" "}
                {new Date(w.resetsAtMs).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-muted">
              <div
                className={
                  "h-full rounded-full " + (left <= 20 ? "bg-amber-500" : "bg-foreground/70")
                }
                style={{ width: left + "%" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
function Editor({ profile, close }: { profile?: CodexProfile; close: () => void }) {
  const name = useSignal(profile?.name ?? "");
  const color = useSignal(
    profile?.color ?? accountColors[accountView.value.profiles.length % accountColors.length],
  );
  return (
    <form
      className="grid gap-3 rounded-lg border border-border p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          await updateAccounts(profile ? "rename" : "add", profile?.id, "", name.value, color.value)
        ) {
          close();
          if (!profile) {
            const added = accountView.peek().profiles.at(-1);
            if (added) void updateAccounts("login", added.id);
          }
        }
      }}
    >
      <Input
        autoFocus
        aria-label="Account name"
        placeholder="Account name, e.g. Work"
        value={name.value}
        maxLength={40}
        onInput={(e) => {
          name.value = (e.currentTarget as HTMLInputElement).value;
        }}
      />
      <div className="flex flex-wrap items-center gap-1">
        {accountColors.map((c) => (
          <Button
            key={c}
            type="button"
            variant={color.value === c ? "outline" : "ghost"}
            size="icon"
            aria-label={c}
            aria-pressed={color.value === c}
            onClick={() => {
              color.value = c;
            }}
          >
            <Dot color={c} />
          </Button>
        ))}
        <Button className="ml-auto" variant="ghost" size="sm" type="button" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={!name.value.trim() || accountBusy.value}>
          {profile ? "Save" : "Sign in with ChatGPT"}
        </Button>
      </div>
      {!profile && (
        <p className="text-xs text-muted-foreground">
          Codex opens your browser. Confirm the intended account there. Each profile keeps its own
          local settings and sessions.
        </p>
      )}
    </form>
  );
}
function AccountCard({ profile }: { profile: CodexProfile }) {
  const { id, color, name } = profile;
  const view = accountView.value;
  const info = view.status[id] ?? { state: "checking" };
  const folder = accountFolder.value;
  const linked = folder && matchFolder(view, folder)?.id === id;
  const count = view.assignments.filter((a) => a.id === id).length;
  const [mode, setMode] = useState<"idle" | "rename" | "remove" | "logout">("idle");
  const busy = accountBusy.value || ["checking", "logout", "login"].includes(info.state);
  if (mode === "rename") return <Editor profile={profile} close={() => setMode("idle")} />;
  return (
    <section
      aria-label={name}
      className={
        "grid min-w-0 gap-3 rounded-lg border p-3 " +
        (linked ? "border-foreground/50 bg-muted/30" : "border-border")
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Dot color={color} />
        <strong className="truncate text-sm font-medium">{name}</strong>
        <span className="text-xs text-muted-foreground">
          {info.plan ? info.plan + " · " : ""}
          {count} {count === 1 ? "folder" : "folders"}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-1">
          {info.state === "login" ? (
            <Button variant="outline" size="sm" onClick={() => void updateAccounts("cancel", id)}>
              Cancel sign-in
            </Button>
          ) : (
            <>
              <Button size="sm" variant="ghost" onClick={() => setMode("rename")}>
                Edit
              </Button>
              {info.state === "signed-out" ? (
                <Button variant="ghost" size="sm" onClick={() => setMode("remove")}>
                  Remove
                </Button>
              ) : null}
              {info.state === "connected" || info.state === "offline" || info.email ? (
                <Button variant="ghost" size="sm" disabled={busy} onClick={() => setMode("logout")}>
                  Sign out
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => void updateAccounts("login", id)}
                >
                  Sign in
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      {mode === "remove" || mode === "logout" ? (
        <div className="grid gap-2 text-xs">
          <p>
            {mode === "remove"
              ? "Remove this profile from AgentDock? Local Codex files will remain on disk."
              : "Sign out of this profile? Running Codex sessions may need to sign in again."}
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setMode("idle")}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={async () => {
                await updateAccounts(mode, id);
                setMode("idle");
              }}
            >
              Confirm
            </Button>
          </div>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
        <span role="status" className="truncate">
          {info.email ?? tr(labels[info.state])}
        </span>
        {info.limits?.observedAtMs ? (
          <span>Updated {new Date(info.limits.observedAtMs).toLocaleTimeString()}</span>
        ) : null}
      </div>
      {(info.state === "connected" || info.limits) && <Quota reading={info.limits} />}
      {folder && (
        <Button
          variant={linked ? "secondary" : "outline"}
          size="sm"
          disabled={busy || !!linked || info.state !== "connected"}
          onClick={() => void updateAccounts("assign", id, folder)}
        >
          {linked
            ? "Assigned to this folder"
            : say("Use " + name + " for this folder", "Dùng " + name + " cho thư mục này")}
        </Button>
      )}
    </section>
  );
}
export function AccountsSection() {
  const data = accountView.value;
  const folder = accountFolder.value;
  const add = useSignal(false);
  const { snapshot } = useAgentLimits();
  const active = folder ? matchFolder(data, folder) : undefined;
  const selected = data.profiles.find((p) => p.id === active?.id);
  async function pick() {
    try {
      const result = await open({ directory: true, multiple: false });
      if (typeof result === "string") accountFolder.value = result;
    } catch {
      accountError.value = "Could not open the folder picker.";
    }
  }
  return (
    <div className="ui-preset grid min-w-0 gap-3 text-sm text-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          onClick={() => {
            add.value = true;
          }}
        >
          Add account
        </Button>
        <Button variant="outline" size="sm" onClick={() => void pick()}>
          Choose folder…
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          disabled={accountBusy.value}
          onClick={() => void updateAccounts("refresh")}
        >
          Refresh quota
        </Button>
      </div>
      <Dashboard system={snapshot.find((r) => r.agent === "codex")} />
      {accountError.value && (
        <p role="alert" className="text-xs text-destructive">
          {accountError.value}
        </p>
      )}
      {folder ? (
        <div className="grid min-w-0 gap-1 rounded-lg bg-muted/50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-medium" title={folder}>
              {folder}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                accountFolder.value = "";
              }}
            >
              Clear selection
            </Button>
          </div>
          <span className="text-xs text-muted-foreground">
            New terminals use {selected?.name ?? tr("System default")}
            {active && folderKey(active.folder) !== folderKey(folder) ? " (inherited)" : ""}.
            Existing terminals keep their account.
          </span>
          {active && folderKey(active.folder) === folderKey(folder) && (
            <FolderDefaults key={active.folder + active.id} assignment={active} />
          )}
          {selected && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void updateAccounts("assign", "", folder)}
            >
              Use system default
            </Button>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Choose a folder to assign an account to new terminals in that folder and its subfolders.
        </p>
      )}
      {add.value && (
        <Editor
          close={() => {
            add.value = false;
          }}
        />
      )}
      {data.profiles.map((p) => (
        <AccountCard key={p.id} profile={p} />
      ))}
      <section className="grid gap-2 rounded-lg border border-border p-3">
        <div className="flex items-center justify-between text-sm font-medium">
          System default<span className="text-xs font-normal text-muted-foreground">Codex CLI</span>
        </div>
        <Quota reading={snapshot.find((r) => r.agent === "codex")} />
      </section>
      {data.assignments.length > 0 && (
        <div className="grid gap-2">
          <h3 className="text-sm font-medium">Folder assignments</h3>
          {data.assignments.map((a) => (
            <div key={a.folder} className="flex min-w-0 items-center gap-1 text-xs">
              <Button
                variant="ghost"
                size="sm"
                className="min-w-0 flex-1 justify-start"
                onClick={() => {
                  accountFolder.value = a.folder;
                }}
                title={a.folder}
              >
                <span className="truncate">{a.folder}</span>
              </Button>
              <span className="max-w-32 truncate">
                {data.profiles.find((p) => p.id === a.id)?.name ?? tr("System default")}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void updateAccounts("unassign", "", a.folder)}
              >
                Unlink
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export function AccountLink({
  folder = "",
  compact = false,
}: {
  folder?: string | null;
  compact?: boolean;
}) {
  const data = accountView.value;
  const assigned = folder ? matchFolder(data, folder) : undefined;
  const profile = data.profiles.find((p) => p.id === assigned?.id);
  if (compact && !profile) return null;
  const windows = profile ? currentLimitWindows(data.status[profile.id]?.limits, Date.now()) : [];
  const left = windows.length
    ? Math.floor(100 - Math.max(...windows.map((w) => w.usedPercent)))
    : null;
  const text = profile?.name ?? tr(folder ? "System default" : "Accounts");
  return (
    <div
      className={
        "ui-preset ad-account-link flex min-w-0 items-center " +
        (compact ? "ad-account-compact" : "")
      }
    >
      <Button
        variant="ghost"
        size="sm"
        className="h-6 min-w-0 max-w-full gap-2 text-xs text-muted-foreground"
        title={
          say("Codex account for new sessions", "Tài khoản Codex cho phiên mới") + " · " + text
        }
        onClick={() => showAccounts(folder ?? "")}
      >
        {profile ? <Dot color={profile.color} /> : null}
        <span className="truncate">
          {!compact && folder ? "Codex · " : ""}
          {text}
        </span>
        {left !== null ? (
          <span className={left <= 20 ? "ad-balance text-amber-500" : "ad-balance"}>{left}%</span>
        ) : null}
      </Button>
      {folder && (!compact || (left !== null && left <= 20)) && <Suggestion folder={folder} />}
      <Button
        variant="ghost"
        size="sm"
        className="ml-auto h-6 shrink-0 text-xs text-muted-foreground"
        title="Resume Codex across folders and accounts"
        aria-label={compact ? say("Resume Codex", "Tiếp tục Codex") : undefined}
        onClick={(e) => {
          e.stopPropagation();
          openCodexHistory();
        }}
      >
        <DeckIcon icon={ClockCounterClockwise} />
        {!compact && <span>Resume</span>}
      </Button>
    </div>
  );
}
