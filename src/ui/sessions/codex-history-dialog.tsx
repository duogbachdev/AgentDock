import { PushPin, Star, PencilSimple } from "@phosphor-icons/react";
import { useMemo, useEffect, useRef, useState } from "preact/hooks";
import type { SessionEntry } from "../../lib/session-history";
import { codexPickerOpen, loadCodexHistory } from "../../sessions/codex-picker";
import { invoke } from "../../host/bridge";
import { desktop, say, tr } from "../../lib/desktop";
import "./codex-history.css";
type Mark = { name?: string; pin?: boolean; star?: boolean };
const keyFor = (r: SessionEntry) => "ad.mark." + r.codexProfile?.id + ":" + r.sessionId;
function readMark(r: SessionEntry): Mark {
  try {
    const m = JSON.parse(localStorage.getItem(keyFor(r)) ?? "{}");
    return {
      name: typeof m.name === "string" ? m.name : "",
      pin: m.pin === true,
      star: m.star === true,
    };
  } catch {
    return {};
  }
}

type Props = { onResume: (entry: SessionEntry) => Promise<boolean> };

export function CodexHistoryDialog(props: Props) {
  return codexPickerOpen.value ? <Picker {...props} /> : null;
}

function Picker({ onResume }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<SessionEntry[]>([]);
  const [filter, setFilter] = useState("");
  const [max, setMax] = useState(60);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [version, reload] = useState(0);
  const close = () => {
    dialog.current?.close();
    codexPickerOpen.value = false;
  };
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el.querySelector("input")?.focus();
    return () => el.close();
  }, []);
  useEffect(() => {
    let stopped = false;
    setLoading(true);
    setError("");
    void loadCodexHistory(() => stopped, setRows)
      .catch(() => {
        if (!stopped) setError("Could not read local Codex history. Check access and refresh.");
      })
      .finally(() => {
        if (!stopped) setLoading(false);
      });
    return () => {
      stopped = true;
    };
  }, [version]);
  const [pins, refreshMarks] = useState(0);
  const [favorites, starOnly] = useState(false);
  const [edit, setEdit] = useState("");
  const [draft, rename] = useState("");
  const [hits, setHits] = useState<Set<string>>(new Set());
  const [searching, search] = useState(false);
  const [deep, includeMessages] = useState(false);
  const query = filter.trim().toLowerCase();
  const entries = useMemo(
    () =>
      rows
        .map((r) => ({ r, mark: readMark(r) }))
        .sort((a, b) => Number(!!b.mark.pin) - Number(!!a.mark.pin)),
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- pins invalidates readMark when local storage changes without replacing the session rows.
    [rows, pins],
  );
  function markRow(r: SessionEntry, next: Mark) {
    try {
      localStorage.setItem(keyFor(r), JSON.stringify(next));
      refreshMarks((v) => v + 1);
      setEdit("");
    } catch {
      setError(say("Could not save this change.", "Không thể lưu thay đổi."));
    }
  }
  useEffect(() => {
    let active = true;
    setHits(new Set());
    search(!!query && deep);
    if (!query || !deep) return;
    const timer = setTimeout(() => {
      void invoke<string[]>("history_search", { query })
        .then((paths) => {
          if (active) setHits(new Set(paths));
        })
        .catch(() => {
          if (active) setError(say("Search failed.", "Tìm kiếm thất bại."));
        })
        .finally(() => {
          if (active) search(false);
        });
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
      void invoke<string[]>("history_search", { query: "" }).catch(() => {});
    };
  }, [query, deep, version]);
  const found = entries.filter(
    ({ r, mark }) =>
      (!favorites || mark.star) &&
      (!query ||
        hits.has(r.sourcePath) ||
        [r.cwd, r.title, r.sessionId, r.codexProfile?.name, mark.name].some((s) =>
          s?.toLowerCase().includes(query),
        )),
  );
  async function choose(row: SessionEntry) {
    if (busy) return;
    setBusy(true);
    try {
      if (await onResume(row)) {
        close();
        return;
      }
    } catch {
      /* report below */
    }
    setError(
      "Cannot resume. Check that the folder exists and the original profile is still available.",
    );
    setBusy(false);
  }
  return (
    <dialog
      ref={dialog}
      class="ad-history"
      aria-labelledby="ad-history-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          if (!busy) close();
        }
      }}
    >
      <header>
        <h2 id="ad-history-title">Resume Codex</h2>
        {/* raw-control: native dialog header action inherits the dialog button focus and keyboard styles */}
        <button type="button" onClick={() => reload(version + 1)} disabled={loading || busy}>
          Refresh
        </button>
        {/* raw-control: native dialog dismissal shares its local header actions and focus handling */}
        <button type="button" onClick={close} disabled={busy}>
          Close
        </button>
      </header>
      <p>
        Across folders and accounts. Opens a new tab with the original profile. Running sessions
        stay open.
      </p>
      {/* raw-control: native search field supplies the browser clear action and isolates Enter from the PTY */}
      <input
        type="search"
        maxLength={256}
        placeholder="Search titles, folders, profiles or session IDs"
        aria-label="Search Codex history"
        value={filter}
        onInput={(e) => {
          setFilter(e.currentTarget.value);
          setMax(60);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.isComposing && !searching && !loading && found.length === 1)
            void choose(found[0].r);
        }}
      />
      <div class="ad-history-filters">
        <label>
          {/* raw-control: a native checkbox keeps the filter label clickable in this modal */}
          <input type="checkbox" checked={deep} onChange={() => includeMessages(!deep)} />
          {say("Search message content", "Tìm trong nội dung")}
        </label>
        <label>
          {/* raw-control: the second filter matches the native content-search checkbox */}
          <input type="checkbox" checked={favorites} onChange={() => starOnly(!favorites)} />
          {say("Favorites only", "Chỉ mục yêu thích")}
        </label>
      </div>
      <p role="status">
        {searching ? say("Searching… ", "Đang tìm… ") : ""}
        {found.length} conversations{loading ? " · Reading local history…" : ""}
      </p>
      {error && <p role="alert">{error}</p>}
      <div class="ad-history-list">
        {found.slice(0, max).map(({ r: row, mark }) => (
          <div class="ad-history-item" key={row.sourcePath}>
            {edit === keyFor(row) ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  markRow(row, { ...mark, name: draft.trim() });
                }}
              >
                {/* raw-control: the inline rename form uses native submit and autofocus */}
                <input
                  autoFocus
                  value={draft}
                  placeholder={row.title || row.sessionId}
                  maxLength={120}
                  aria-label={say("Local name", "Tên cục bộ")}
                  onInput={(e) => rename(e.currentTarget.value)}
                />
                {/* raw-control: submit the dialog form with Enter or a click */}
                <button type="submit">{say("Save", "Lưu")}</button>
                {/* raw-control: cancel only the rename without dismissing the picker */}
                <button type="button" onClick={() => setEdit("")}>
                  {say("Cancel", "Huỷ")}
                </button>
              </form>
            ) : (
              <>
                {/* raw-control: use the dialog's two-column layout for the conversation row */}
                <button
                  key={row.sourcePath}
                  disabled={busy}
                  title={row.sessionId}
                  onClick={() => void choose(row)}
                >
                  <span>
                    <strong>{mark.name || row.title || row.sessionId}</strong>
                    <small>{row.cwd}</small>
                  </span>
                  <span>
                    <strong>
                      {row.codexProfile?.id === "system"
                        ? tr("System default")
                        : row.codexProfile?.name}
                    </strong>
                    <small>
                      {new Date(row.lastActivityMs).toLocaleString(desktop.value.language)}
                    </small>
                  </span>
                </button>
                <div class="ad-mark">
                  {/* raw-control: pin toggle uses the dialog's local pressed style */}
                  <button
                    title={say("Pin", "Ghim")}
                    aria-pressed={!!mark.pin}
                    onClick={() => markRow(row, { ...mark, pin: !mark.pin })}
                  >
                    <PushPin size={15} weight={mark.pin ? "fill" : "regular"} />
                  </button>
                  {/* raw-control: favorite toggle uses the dialog's local pressed style */}
                  <button
                    title={say("Favorite", "Yêu thích")}
                    aria-pressed={!!mark.star}
                    onClick={() => markRow(row, { ...mark, star: !mark.star })}
                  >
                    <Star size={15} weight={mark.star ? "fill" : "regular"} />
                  </button>
                  {/* raw-control: rename action keeps the same keyboard behavior as adjacent toggles */}
                  <button
                    title={say("Rename locally", "Đổi tên cục bộ")}
                    onClick={() => {
                      setEdit(keyFor(row));
                      rename(mark.name || row.title || "");
                    }}
                  >
                    <PencilSimple size={15} />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
        {found.length > max && (
          // raw-control: pagination occupies a full result row in the scrollable native dialog
          <button onClick={() => setMax(max + 60)}>Show more</button>
        )}
        {!loading && !searching && !found.length && !error && (
          <p>
            {query
              ? "No conversations match this search."
              : "No local conversations found. Check the system Codex home and your added profiles. Other apps may keep separate histories."}
          </p>
        )}
      </div>
    </dialog>
  );
}
