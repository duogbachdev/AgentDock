import { Bell } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "preact/hooks";
import { useSignalEffect } from "@preact/signals";
import {
  centerOpen,
  notices,
  markRead,
  postNotice,
  unread,
  type Notice,
  type NoticeKind,
} from "../../lib/notice-center";
import { desktop, say } from "../../lib/desktop";
import { sendAgentNotification } from "../../lib/native-notification";
import { activeUpdateController } from "../../updater/active-update-controller";
import { tabViews } from "../../terminal/tabs-store";
import { openSettingsAt } from "../settings/settings-focus-store";
import { showAccounts } from "../agent-dock/account-store";
import { Button } from "../controls/button";
import { DeckIcon, RAIL_ICON } from "../controls/deck-icon";
import { useAboutUpdate } from "../settings/sections/about-section";
import "./notification-center.css";

function phrase(kind: NoticeKind) {
  return {
    completed: say("Finished", "Đã hoàn thành"),
    requested: say("Needs your input", "Cần bạn xác nhận"),
    error: say("Terminal error", "Lỗi terminal"),
    quota: say("Codex quota", "Hạn mức Codex"),
    available: say("Update available", "Có bản cập nhật"),
    downloaded: say("Ready to install", "Sẵn sàng cài đặt"),
    failed: say("Update failed", "Cập nhật thất bại"),
  }[kind];
}
export function NotificationBell() {
  if (!desktop.value.win) return null;
  const label = say("Notification center", "Trung tâm thông báo");
  return (
    <span class="ui-preset ad-bell">
      <Button
        variant="ghost"
        size="icon-sm"
        title={label}
        aria-label={label + (unread.value ? " (" + unread.value + ")" : "")}
        aria-haspopup="dialog"
        onClick={() => {
          centerOpen.value = true;
        }}
      >
        <DeckIcon icon={Bell} size={RAIL_ICON} />
        {unread.value > 0 && <span class="ad-dot" aria-hidden="true" />}
      </Button>
    </span>
  );
}
export function NotificationCenter({ focus }: { focus: (index: number, id: number) => boolean }) {
  const previous = useRef("");
  useSignalEffect(() => {
    const view = activeUpdateController.value?.view.value;
    if (!view) return;
    const kind =
      view.phase === "available" || view.phase === "downloaded"
        ? view.phase
        : view.phase.endsWith("-failed")
          ? "failed"
          : null;
    if (!kind) return;
    const key = view.phase + view.availableVersion;
    if (previous.current === key) return;
    previous.current = key;
    if (desktop.peek().updateAlerts === false) return;
    const title = "AgentDock " + (view.availableVersion || desktop.peek().version);
    postNotice(kind, title);
    if (kind === "available" && !document.hasFocus())
      void sendAgentNotification({ title, body: phrase(kind) });
  });
  return centerOpen.value ? <Panel focus={focus} /> : null;
}

function Panel({ focus }: { focus: (index: number, id: number) => boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [filter, setFilter] = useState(false);
  const update = useAboutUpdate();
  const close = () => {
    centerOpen.value = false;
  };
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const list = notices.value.filter((n) => !filter || !n.read);
  function go(n: Notice) {
    markRead(n.id);
    if (n.paneId !== undefined) {
      const i = tabViews.peek().findIndex((tab) => tab.panes?.some((p) => p.paneId === n.paneId));
      if (i === -1) return;
      ref.current?.close();
      close();
      focus(i, n.paneId);
    } else {
      close();
      if (n.kind === "quota") showAccounts();
      else openSettingsAt("about");
    }
  }
  return (
    <dialog
      ref={ref}
      class="ui-preset ad-wizard ad-inbox"
      aria-labelledby="ad-inbox-title"
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <strong id="ad-inbox-title">
          {say("Notifications", "Thông báo")} · {unread.value}
        </strong>
        <Button size="sm" variant="ghost" onClick={close}>
          {say("Close", "Đóng")}
        </Button>
      </header>
      <div class="ad-update-row">
        <span>{update.desc}</span>
        <Button size="sm" variant="outline" disabled={update.disabled} onClick={update.press}>
          {update.label}
        </Button>
      </div>
      <div class="ad-inbox-tools">
        <Button
          size="sm"
          variant={filter ? "secondary" : "ghost"}
          aria-pressed={filter}
          onClick={() => setFilter(!filter)}
        >
          {say("Unread only", "Chưa đọc")}
        </Button>
        <Button size="sm" variant="ghost" disabled={!unread.value} onClick={() => markRead()}>
          {say("Mark all read", "Đọc tất cả")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={!notices.value.length}
          onClick={() => {
            notices.value = [];
          }}
        >
          {say("Clear", "Xóa hết")}
        </Button>
      </div>
      {!list.length && (
        <p class="ad-empty">
          {filter
            ? say("All caught up", "Bạn đã đọc hết thông báo")
            : say("No notifications yet", "Chưa có thông báo")}
        </p>
      )}
      {list.map((n) => {
        const closed =
          n.paneId !== undefined &&
          !tabViews.value.some((tab) => tab.panes?.some((p) => p.paneId === n.paneId));
        return (
          <div key={n.id} class={"ad-inbox-row" + (n.read ? "" : " is-new")}>
            <Button
              variant="ghost"
              className="ad-inbox-entry"
              title={n.title + (n.detail ? " · " + n.detail : "")}
              onClick={() => (closed ? markRead(n.id) : go(n))}
            >
              <span>
                <strong>{phrase(n.kind)}</strong> ·{" "}
                {new Date(n.at).toLocaleTimeString(desktop.value.language, {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {closed ? say(" · Closed", " · Đã đóng") : ""}
              </span>
              <span>
                {n.title}
                {n.detail ? " · " + n.detail : ""}
              </span>
            </Button>
            {!n.read && (
              <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                {say("Mark read", "Đã đọc")}
              </Button>
            )}
          </div>
        );
      })}
    </dialog>
  );
}
