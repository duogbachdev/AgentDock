import { useEffect, useRef, useState } from "preact/hooks";
import type { SessionEntry } from "../../lib/session-history";
import { codexPickerOpen, loadCodexHistory } from "../../sessions/codex-picker";
import "./codex-history.css";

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
  const query = filter.trim().toLowerCase();
  const found = query
    ? rows.filter((r) =>
        [r.cwd, r.title, r.sessionId, r.codexProfile?.name].some((s) =>
          s?.toLowerCase().includes(query),
        ),
      )
    : rows;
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
        placeholder="Search titles, folders, profiles or session IDs"
        aria-label="Search Codex history"
        value={filter}
        onInput={(e) => {
          setFilter(e.currentTarget.value);
          setMax(60);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.isComposing && found.length === 1) void choose(found[0]);
        }}
      />
      <p role="status">
        {found.length} conversations{loading ? " · Reading local history…" : ""}
      </p>
      {error && <p role="alert">{error}</p>}
      <div class="ad-history-list">
        {found.slice(0, max).map((row) => (
          // raw-control: a single two-column result row with title, folder, account and date
          <button
            key={row.sourcePath}
            disabled={busy}
            title={row.sessionId}
            onClick={() => void choose(row)}
          >
            <span>
              <strong>{row.title || row.sessionId}</strong>
              <small>{row.cwd}</small>
            </span>
            <span>
              <strong>{row.codexProfile?.name}</strong>
              <small>{new Date(row.lastActivityMs).toLocaleString()}</small>
            </span>
          </button>
        ))}
        {found.length > max && (
          // raw-control: pagination occupies a full result row in the scrollable native dialog
          <button onClick={() => setMax(max + 60)}>Show more</button>
        )}
        {!loading && !found.length && !error && (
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
