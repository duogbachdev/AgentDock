import { desktop, say, downloadPercent } from "../../../lib/desktop";
import { invoke } from "../../../host/bridge";
import { useEffect } from "preact/hooks";
import type { SignatureStatus } from "../../../lib/signature-status";
import { useSignal } from "@preact/signals";
import { openUrl } from "../../../host/shell-host";
import { appVersion } from "../../../updater/app-version";
import { activeUpdateController } from "../../../updater/active-update-controller";
import { RELEASE_NOTES_URL } from "../../../updater/update-menu-actions";
import { feedbackUrl } from "../../../lib/feedback-url";
import { getDesktopEnvironment } from "../../../lib/platform";
import { ConfigRow } from "../../controls/config-row";
import { reportPersistError } from "../../../chrome/events";
import type { UpdateCheckResult, UpdatePhase } from "../../../updater/update-controller";
import { Button } from "../../controls/button";

/**
 * The pill's word for each phase. Same vocabulary as the chrome action, so a
 * user who has seen one recognises the other — this row is a second door onto
 * one state machine, not a second implementation of it.
 */
const PILL: Readonly<Record<UpdatePhase, string>> = {
  hidden: "check",
  "check-failed": "check failed · retry",
  available: "update",
  downloading: "downloading…",
  downloaded: "install & relaunch",
  "download-failed": "retry",
  installing: "installing…",
  "install-failed": "retry install",
  "relaunch-failed": "relaunch",
};

const CHECK_RESULT_DESC: Readonly<Record<UpdateCheckResult, string>> = {
  available: "An update is ready",
  current: "You're on the latest version",
  failed: "Couldn't reach the update server",
  // A build compiled without the updater public key: no channel to ask.
  unsupported: "This build can't update itself",
};

/**
 * The update action and the line that answers it, shared by the section below and by Command
 * Settings' About rows: both are doors onto the one state machine.
 */
export function useAboutUpdate() {
  const answer = useSignal("");
  const controller = activeUpdateController.value;
  const busy = useSignal(false);
  const lastCheck = useSignal<UpdateCheckResult | null>(null);
  const view = controller?.view.value;
  const phase = view?.phase ?? "hidden";
  const cannotRetry = phase === "install-failed" && view?.installRetryable === false;

  const handleUpdateAction = async (): Promise<void> => {
    if (controller === null || busy.value || cannotRetry) {
      return;
    }
    busy.value = true;
    try {
      switch (phase) {
        case "downloaded":
        case "install-failed":
          await controller.installAndRelaunch();
          break;
        case "relaunch-failed":
          await controller.relaunch();
          break;
        case "available":
        case "download-failed":
          downloadPercent.value = 0;
          await controller.download();
          break;
        default:
          // `hidden` — nothing has been found yet, which is exactly the case
          // the macOS menu item covers and Windows had no way to reach.
          lastCheck.value = await controller.checkNow();
      }
    } finally {
      busy.value = false;
    }
  };

  const working = phase === "downloading" || phase === "installing";
  const version = appVersion.value;
  if (desktop.value.installed && controller) {
    const labels: Record<UpdatePhase, string> = {
      hidden: say("Check", "Kiểm tra"),
      "check-failed": say("Retry", "Thử lại"),
      available: say("Download", "Tải bản mới"),
      downloading: downloadPercent.value + "%",
      downloaded: say("Install & relaunch", "Cài và mở lại"),
      "download-failed": say("Retry download", "Tải lại"),
      installing: say("Installing…", "Đang cài…"),
      "install-failed": cannotRetry
        ? say("Reopen AgentDock", "Mở lại ứng dụng")
        : say("Retry install", "Thử cài lại"),
      "relaunch-failed": say("Relaunch", "Mở lại"),
    };
    const status =
      phase.endsWith("failed") || (phase === "hidden" && lastCheck.value === "failed")
        ? say("Update failed. See release notes.", "Cập nhật thất bại. Xem ghi chú phát hành.")
        : phase === "hidden"
          ? lastCheck.value === "current"
            ? say("Up to date", "Đang dùng bản mới nhất")
            : lastCheck.value === "unsupported"
              ? say("Unavailable", "Không khả dụng")
              : "GitHub"
          : (phase === "downloaded"
              ? say("Ready", "Sẵn sàng")
              : phase === "downloading"
                ? say("Downloading", "Đang tải")
                : say("New version", "Bản mới")) +
            " " +
            view?.availableVersion;
    return {
      desc: "AgentDock " + desktop.value.version + " · " + status,
      label: busy.value && phase === "hidden" ? say("Checking…", "Đang kiểm tra…") : labels[phase],
      disabled: busy.value || working || cannotRetry,
      press: handleUpdateAction,
    };
  }
  if (desktop.value.win) {
    const tag = answer.value.startsWith("v") ? answer.value : "";
    return {
      desc:
        "AgentDock " +
        desktop.value.version +
        " · " +
        (tag
          ? say("Available: ", "Bản mới: ") + tag
          : answer.value === "current"
            ? say("Up to date", "Đang dùng bản mới nhất")
            : answer.value === "error"
              ? say("Cannot reach GitHub", "Không kết nối được GitHub")
              : say("Portable · manual updates", "Bản di động · cập nhật thủ công")),
      label: busy.value
        ? say("Checking…", "Đang kiểm tra…")
        : tag
          ? say("View downloads ↗", "Xem bản tải ↗")
          : say("Check", "Kiểm tra"),
      disabled: busy.value,
      press: async () => {
        if (busy.value) return;
        busy.value = true;
        try {
          if (tag) await openUrl(RELEASE_NOTES_URL + "/tag/" + tag);
          else answer.value = (await invoke<string | null>("desktop_release")) ?? "current";
        } catch {
          answer.value = "error";
        } finally {
          busy.value = false;
        }
      },
    };
  }
  if (controller === null) {
    return {
      desc: version ? `AgentDock ${version} · Manual updates only` : "Manual updates only",
      label: "manual",
      disabled: true,
      press: handleUpdateAction,
    };
  }
  // The outcome of the last check wins over the version line: pressing the
  // pill has to visibly answer, or it reads as a dead button. "currently"
  // stays lowercase after the dash — mid-sentence, not a fresh label (DL-4.4).
  const desc = cannotRetry
    ? "The installer did not take over. Quit and reopen AgentDock, or open Release Notes below for a manual download."
    : phase === "hidden" && lastCheck.value !== null
      ? `${CHECK_RESULT_DESC[lastCheck.value]}${version === "" ? "" : ` — currently ${version}`}`
      : version === ""
        ? ""
        : `Currently ${version}`;
  return {
    desc,
    label: cannotRetry
      ? "install failed"
      : busy.value && (phase === "hidden" || phase === "check-failed")
        ? "checking…"
        : PILL[phase],
    disabled: controller === null || busy.value || working || cannotRetry,
    press: () => void handleUpdateAction(),
  };
}

export async function openReleaseNotes(): Promise<void> {
  try {
    await openUrl(RELEASE_NOTES_URL);
  } catch {
    reportPersistError("Couldn't open Release Notes in your browser.");
  }
}

export async function openFeedback(): Promise<void> {
  try {
    await openUrl(feedbackUrl(appVersion.value, getDesktopEnvironment().platform));
  } catch {
    reportPersistError("Couldn't open the feedback page in your browser.");
  }
}

/**
 * Where Deck says which version it is and offers the two update actions.
 *
 * It exists because the macOS menu bar is the only place `Check for Updates…`
 * and `Release Notes…` live, and `src-tauri/src/menu.rs` builds no menu off
 * macOS — so on Windows both were unreachable, and the chrome button only
 * appears once an update has already been found.
 */
export function useSignatureNote() {
  const win = desktop.value.win;
  const state = useSignal<SignatureStatus | "checking">("checking");
  useEffect(() => {
    if (!win) return;
    let active = true;
    void invoke<SignatureStatus>("desktop_signature")
      .catch(() => "unknown" as const)
      .then((result) => {
        if (active) state.value = result;
      });
    return () => {
      active = false;
    };
  }, [win, state]);
  if (!win) return null;
  switch (state.value) {
    case "valid":
      return say("Valid Windows signature", "Chữ ký Windows hợp lệ");
    case "unsigned":
      return say("Unsigned Windows app", "Ứng dụng Windows chưa ký số");
    case "invalid":
      return say("Invalid Windows signature", "Chữ ký Windows không hợp lệ");
    case "checking":
      return say("Checking Windows signature…", "Đang kiểm tra chữ ký Windows…");
    default:
      return say("Cannot verify Windows signature", "Không thể xác minh chữ ký Windows");
  }
}

export function AboutSection() {
  const signature = useSignatureNote();
  const update = useAboutUpdate();
  return (
    <>
      <ConfigRow label="Check for updates" desc={update.desc} note={signature}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={update.disabled}
          onClick={update.press}
        >
          {update.label}
        </Button>
      </ConfigRow>
      <ConfigRow label="Release notes" desc="What changed in each version">
        <Button type="button" variant="outline" size="sm" onClick={() => void openReleaseNotes()}>
          open …
        </Button>
      </ConfigRow>
      <ConfigRow label="Feedback" desc="Report a bug or suggest an idea">
        <Button type="button" variant="outline" size="sm" onClick={() => void openFeedback()}>
          open …
        </Button>
      </ConfigRow>
    </>
  );
}
