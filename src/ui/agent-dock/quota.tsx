import { useState } from "preact/hooks";
import { FlashIcon } from "@hugeicons/core-free-icons";
import { DeckIcon } from "../controls/deck-icon";
import { Button } from "../controls/button";
import { currentLimitWindows, type AgentLimitReading } from "../../lib/agent-limits";
import { remaining, suggest } from "../../lib/quota";
import { desktop, say, saveDesktop } from "../../lib/desktop";
import {
  accountView,
  accountBusy,
  accountFolder,
  showAccounts,
  updateAccounts,
} from "./account-store";
import "./quota.css";

function duration(minutes: number) {
  if (minutes === 10080) return say("Week", "Tuần");
  if (minutes % 60 === 0) return minutes / 60 + say("h", " giờ");
  return minutes + say("m", " phút");
}
export function Suggestion({ folder }: { folder: string }) {
  const best = suggest(accountView.value, folder, Date.now());
  if (!best) return null;
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-6 min-w-0 gap-1 text-xs text-muted-foreground"
      title={
        say("Suggested for new terminals: ", "Gợi ý cho terminal mới: ") +
        best.name +
        " · " +
        best.left +
        "%"
      }
      onClick={() => showAccounts(folder)}
    >
      <DeckIcon icon={FlashIcon} />
      <span className="ad-suggestion-name truncate">
        {best.name} · {best.left}%
      </span>
    </Button>
  );
}
function Meter({ value, reset }: { value: number; reset: number }) {
  const min = Math.max(1, Math.ceil((reset - Date.now()) / 60000));
  const until =
    min >= 1440
      ? Math.floor(min / 1440) + say("d ", " ngày ") + (Math.floor(min / 60) % 24) + "h"
      : Math.floor(min / 60) + "h " + (min % 60) + "m";
  return (
    <div class="ad-meter" title={new Date(reset).toLocaleString(desktop.value.language)}>
      <span>{value}%</span>
      <small>
        {say("in ", "sau ")}
        {until}
      </small>
      <div>
        <i
          style={{
            width: value + "%",
            background: value <= 10 ? "#ef6565" : value <= 20 ? "#e6aa44" : "#42b798",
          }}
        />
      </div>
    </div>
  );
}
export function Dashboard({ system }: { system?: AgentLimitReading }) {
  const view = accountView.value,
    folder = accountFolder.value;
  const [confirm, setConfirm] = useState("");
  const now = Date.now(),
    best = suggest(view, folder, now);
  const rows = [
    ...view.profiles.map((p) => ({ id: p.id, name: p.name, limits: view.status[p.id]?.limits })),
    { id: "", name: say("System default", "Mặc định hệ thống"), limits: system },
  ].map((p) => ({ ...p, windows: currentLimitWindows(p.limits, now) }));
  const periods = [
    ...new Set([300, 10080, ...rows.flatMap((p) => p.windows.map((w) => w.durationMinutes))]),
  ].sort((a, b) => a - b);
  const choice = folder + "#" + best?.id;
  return (
    <section class="ad-dashboard rounded-lg border border-border p-3">
      <header>
        <strong>{say("Quota dashboard", "Tổng quan hạn mức")}</strong>
        <label>
          {/* raw-control: the inline notification checkbox uses the native label hit area in the table heading. */}
          <input
            type="checkbox"
            checked={desktop.value.alerts}
            onChange={() => void saveDesktop({ alerts: !desktop.value.alerts })}
          />{" "}
          {say("Alerts at 20%, 10%, 5% and reset", "Báo khi còn 20%, 10%, 5% và khi đặt lại")}
        </label>
      </header>
      <div class="ad-quota-scroll">
        <table>
          <thead>
            <tr>
              <th>{say("Account", "Tài khoản")}</th>
              {periods.map((d) => (
                <th key={d}>{duration(d)}</th>
              ))}
              <th>{say("Folders", "Thư mục")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td title={r.name}>{r.name}</td>
                {periods.map((d) => {
                  const w = r.windows.find((w) => w.durationMinutes === d);
                  return (
                    <td key={d}>{w ? <Meter value={remaining(w)} reset={w.resetsAtMs} /> : "—"}</td>
                  );
                })}
                <td>{view.assignments.filter((a) => a.id === r.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small>
        {say(
          "Remaining allowance · Reset countdown · — No recent reading",
          "Hạn mức còn lại · Thời gian tới lần đặt lại · — Chưa có dữ liệu mới",
        )}
      </small>
      {best && (
        <div class="ad-suggest">
          <span>
            {say("Suggested for new terminals", "Gợi ý cho terminal mới")} · <b>{best.name}</b> ·{" "}
            {best.left}%
          </span>
          {confirm === choice ? (
            <>
              <span>
                {say(
                  "Assign this account to the selected folder? Existing terminals keep their accounts.",
                  "Gán tài khoản này cho thư mục đã chọn? Các terminal đang mở vẫn giữ tài khoản cũ.",
                )}
              </span>
              <Button size="sm" variant="outline" onClick={() => setConfirm("")}>
                {say("Cancel", "Huỷ")}
              </Button>
              <Button
                size="sm"
                disabled={accountBusy.value}
                onClick={async () => {
                  if (await updateAccounts("assign", best.id, folder)) setConfirm("");
                }}
              >
                {say("Confirm", "Xác nhận")}
              </Button>
            </>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setConfirm(choice)}>
              {say("Use account…", "Dùng tài khoản…")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
