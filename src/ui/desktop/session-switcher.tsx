import { Search01Icon } from "@hugeicons/core-free-icons";
import { signal } from "@preact/signals";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { desktop, say } from "../../lib/desktop";
import { workspaceLabel } from "../../lib/workspace-label";
import { tabViews, activeTabIndex, type PaneView } from "../../terminal/tabs-store";
import { displayAgent } from "../agent-rail-card-model";
import { paneSignal } from "../agent-rail-model";
import { Button } from "../controls/button";
import { DeckIcon, RAIL_ICON } from "../controls/deck-icon";
import "../sessions/codex-history.css";
import "./session-switcher.css";

const visible = signal(false);
const title = () => say("Switch terminal", "Chuyển terminal");
type Props = { focus: (index: number, paneId: number) => boolean };

export function SessionSearchButton() {
  if (!desktop.value.win || !tabViews.value.some((t) => t.panes?.length)) return null;
  return (
    <span class="ui-preset ad-session-trigger">
      <Button
        variant="ghost"
        size="icon-sm"
        title={title()}
        aria-label={title()}
        aria-haspopup="dialog"
        onClick={() => {
          visible.value = true;
        }}
      >
        <DeckIcon icon={Search01Icon} size={RAIL_ICON} />
      </Button>
    </span>
  );
}

export function SessionSwitcher(props: Props) {
  return visible.value ? <Picker {...props} /> : null;
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replaceAll("\\", "/")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d");

function status(pane: PaneView) {
  if (!pane.agent && pane.attention === "none" && pane.phase === "unknown")
    return say("Shell", "Dòng lệnh");
  const { state, confidence } = paneSignal(pane);
  const label = {
    asked:
      pane.attention === "completed"
        ? say("Finished", "Đã xong")
        : say("Needs attention", "Cần xem"),
    failed: say("Error", "Lỗi"),
    ended: say("Agent exited", "Agent đã thoát"),
    working: say("Working", "Đang chạy"),
    done: say("Finished", "Đã xong"),
    idle: say("Idle", "Đang chờ"),
  }[state];
  if (confidence === "unknown" && pane.phase === "unknown" && pane.attention === "none")
    return say("No signal", "Chưa có tín hiệu");
  return confidence === "inferred" ? label + say(" (inferred)", " (ước tính)") : label;
}

function Picker({ focus }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [attention, setAttention] = useState(false);
  const [selected, select] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const terms = normalize(query).trim().split(/\s+/);
  const rows = tabViews.value.flatMap((tab, index) => {
    const path = tab.workspacePath ?? "";
    const project = path ? workspaceLabel(path) : say("No folder", "Chưa có thư mục");
    return (tab.panes ?? []).flatMap((pane, i) => {
      if (attention && pane.attention === "none") return [];
      const agent = pane.agent ? displayAgent(pane.agent) : "Terminal";
      const name = [project, tab.name, agent].filter(Boolean).join(" · ");
      const position = say("Tab ", "Thẻ ") + (index + 1) + " / " + (i + 1);
      const state = status(pane);
      const match = normalize([name, path, pane.agent, position, state].join(" "));
      if (!terms.every((term) => match.includes(term))) return [];
      return [
        {
          key: tab.key,
          id: pane.paneId,
          name,
          path,
          state,
          position,
          current: activeTabIndex.value === index && (pane.focused || tab.panes?.length === 1),
        },
      ];
    });
  });
  const current = selected === null ? rows[0] : rows.find((row) => row.id === selected);
  useLayoutEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector("input")?.focus();
    return () => d.close();
  }, []);
  useLayoutEffect(() => {
    ref.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [current?.id, query, attention]);
  function close() {
    ref.current?.close();
    visible.value = false;
  }
  function choose(row: typeof current) {
    if (!row) return;
    // Tabs may move or disappear while the picker is open.
    const index = tabViews
      .peek()
      .findIndex((tab) => tab.key === row.key && tab.panes?.some((p) => p.paneId === row.id));
    if (index === -1) {
      setError(true);
      return;
    }
    ref.current?.close();
    if (focus(index, row.id)) {
      visible.value = false;
      return;
    }
    ref.current?.showModal();
    setError(true);
  }
  const hint = say(
    "Search projects, paths, tabs or agents",
    "Tìm dự án, đường dẫn, thẻ hoặc agent",
  );
  return (
    <dialog
      ref={ref}
      class="ad-history ad-switcher"
      aria-labelledby="ad-switch-title"
      onCancel={close}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape" && !e.isComposing) {
          e.preventDefault();
          close();
        }
      }}
    >
      <header>
        <h2 id="ad-switch-title">{title()}</h2>
        <Button variant="ghost" size="sm" onClick={close}>
          {say("Close", "Đóng")}
        </Button>
      </header>
      {/* raw-control: native search field owns combobox focus and IME composition. */}
      <input
        type="search"
        role="combobox"
        aria-label={hint}
        placeholder={hint}
        value={query}
        aria-controls="ad-open-panes"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-activedescendant={current ? "ad-open-pane-" + current.id : undefined}
        onInput={(e) => {
          setQuery(e.currentTarget.value);
          select(null);
          setError(false);
        }}
        onKeyDown={(e) => {
          if (e.isComposing || !rows.length) return;
          if (e.key === "Enter") {
            e.preventDefault();
            choose(current);
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const delta = e.key === "ArrowDown" ? 1 : -1;
            select(
              rows[
                ((current ? rows.indexOf(current) : delta === 1 ? -1 : 0) + delta + rows.length) %
                  rows.length
              ].id,
            );
          }
        }}
      />
      <div class="ad-history-filters">
        <label>
          {/* raw-control: match the native filter checkbox in the adjacent Codex history dialog. */}
          <input
            type="checkbox"
            checked={attention}
            onChange={(e) => {
              setAttention(e.currentTarget.checked);
              select(null);
              setError(false);
            }}
          />
          {say("Needs attention only", "Chỉ hiện phiên cần xem")}
        </label>
        <small aria-live="polite">
          {say("Results", "Kết quả")} · {rows.length}
        </small>
      </div>
      {error && (
        <p role="alert">
          {say("Unable to switch to this terminal.", "Không thể chuyển đến terminal này.")}
        </p>
      )}
      <div class="ad-history-list" role="listbox" id="ad-open-panes" aria-label={title()}>
        {rows.map((row) => (
          // raw-control: two-line listbox option with focus retained in the search field.
          <button
            key={row.id}
            id={"ad-open-pane-" + row.id}
            role="option"
            tabIndex={-1}
            aria-selected={row === current}
            title={row.path}
            onClick={() => choose(row)}
          >
            <span>
              <strong>{row.name}</strong>
              <small>{row.path}</small>
            </span>
            <span>
              <strong>{row.state}</strong>
              <small>
                {row.current ? say("Current · ", "Hiện tại · ") : ""}
                {row.position}
              </small>
            </span>
          </button>
        ))}
      </div>
      {!current && rows.length > 0 && (
        <p role="status">
          {say(
            "Selection no longer available. Select another terminal.",
            "Phiên đã chọn không còn trong danh sách. Hãy chọn phiên khác.",
          )}
        </p>
      )}
      {rows.length === 0 && <p>{say("No matching terminals.", "Không có terminal phù hợp.")}</p>}
      <small>
        {say(
          "↑ ↓ Select   ·   Enter Switch   ·   Esc Close",
          "↑ ↓ Chọn   ·   Enter Chuyển   ·   Esc Đóng",
        )}
      </small>
    </dialog>
  );
}
