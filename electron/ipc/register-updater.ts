/**
 * Update IPC handlers.
 *
 * The single-flight below is unchanged: it is what stops peer windows each
 * running the automatic startup check, and the renderer's controller is built
 * around it. What used to be missing is everything else — the check itself was
 * a stub, so "Check for Updates" on this host answered "SpaceVibe Deck is up to
 * date" whether or not an update existed. The lifecycle now lives in
 * `../updater/updater.ts`; this file only supplies it with the host.
 *
 * Gate A is still open — `electron-updater` cannot be proven end to end on
 * macOS until a Developer ID identity signs and notarizes a build, because
 * Squirrel.Mac refuses an unsigned app. Unpackaged and unsigned runs therefore
 * answer `unsupported`, which is an honest answer rather than a false one.
 */
import { app, ipcMain, type IpcMainInvokeEvent } from "electron";
import type { WindowsUpdater } from "../updater/agentdock-windows";
import { CHANNELS } from "./channels";
import {
  createUpdateLifecycle,
  InstallHandoverError,
  type AutoUpdaterLike,
} from "../updater/updater";
import { createUpdaterErrorLog, parseUpdaterError } from "../updater/error-log";
import { UpdateFlight } from "../updater/update-flight";
import type { UpdateCounterKey } from "../telemetry/model";
import type { BusyCensus } from "../quit-flow";

export interface UpdaterDependencies {
  /** Only installed Windows builds and tests provide an updater. */
  windows?: () => WindowsUpdater;
  approve?: (version: string, census: BusyCensus) => boolean;
  provider?: AutoUpdaterLike & { logger: { error(value: unknown): void } | null };
  /** The window a request came from, as every other register module names it. */
  labelOf(event: IpcMainInvokeEvent): string;
  /**
   * Kill the PTYs and flush the stores, in that order — `confirm_quit`'s own
   * sequence. The install exit does not reach main's quit census (see
   * `isInstalling`), so nothing else on that path does this work.
   */
  prepareForInstall(): Promise<void>;
  /** Main-owned census across every window; null means inspection failed. */
  census(): Promise<BusyCensus | null>;
  /** Usage analytics' count of each lifecycle outcome. */
  countOutcome(outcome: UpdateCounterKey): void;
}

export interface UpdaterHandle {
  /**
   * Release the update-check flight this window may be holding.
   *
   * A window that dies between `begin_update_check` and `end_update_check`
   * never sends the release, and every other window is then told another
   * check is in progress for the life of the process.
   */
  forgetWindow(label: string): void;
  /**
   * True while `quitAndInstall` is taking the app down.
   *
   * `quitAndInstall` closes every window and only then emits `before-quit`, so
   * main's close and quit censuses would each raise a prompt the user has
   * already answered — the renderer runs the busy-pane confirmation itself
   * before asking for the install — and the install would deadlock behind them.
   */
  isInstalling(): boolean;
}

export function registerUpdater(deps: UpdaterDependencies): UpdaterHandle {
  const flight = new UpdateFlight();
  let approval: { owner: string; version: string; expires: number } | undefined;
  ipcMain.handle(CHANNELS.updateCensus, async (event) => {
    const owner = deps.labelOf(event);
    const census = await deps.census();
    if (!deps.approve || !census) return census;
    approval = undefined;
    const version = lifecycle.readyVersion();
    const approved = !!version && deps.approve(version, census);
    if (approved && version) approval = { owner, version, expires: Date.now() + 60000 };
    return { ...census, approved };
  });
  ipcMain.handle(CHANNELS.beginUpdateCheck, (event) => flight.tryBegin(deps.labelOf(event)));
  ipcMain.handle(CHANNELS.endUpdateCheck, (event) => {
    const label = deps.labelOf(event);
    if (!flight.finish(label)) {
      // Same answer the Tauri command gives, so the renderer's controller sees
      // one behaviour on both hosts: a stale release from a window that no
      // longer holds the flight must not free a live one.
      throw new Error(`Window ${label} does not hold the update check`);
    }
  });

  const log = createUpdaterErrorLog(app.getPath("userData"), () => lifecycle.operation());
  const lifecycle = createUpdateLifecycle({
    loadUpdater: () => {
      if (deps.windows) {
        const updater = deps.windows();
        updater.logger = log.logger;
        return updater;
      }
      if (!deps.provider) throw new Error("No update provider.");
      deps.provider.logger = log.logger;
      return deps.provider;
    },
    supported: app.isPackaged && !!(deps.provider || deps.windows),
    currentVersion: app.getVersion(),
    prepareForInstall: () => deps.prepareForInstall(),
    countOutcome: (outcome) => deps.countOutcome(outcome),
    report: log.report,
  });

  ipcMain.handle(CHANNELS.updateCheck, () => {
    if (deps.windows && lifecycle.isInstalling()) throw Error("Installation in progress");
    return lifecycle.check();
  });
  ipcMain.handle(CHANNELS.updateDownload, () => lifecycle.download());
  ipcMain.handle(CHANNELS.updateInstall, async (event) => {
    if (deps.approve) {
      const token = approval;
      approval = undefined;
      if (
        !token ||
        token.owner !== deps.labelOf(event) ||
        token.version !== lifecycle.readyVersion() ||
        Date.now() > token.expires
      )
        throw Error("Confirm the update again");
    }
    try {
      await lifecycle.install();
    } catch (error) {
      if (error instanceof InstallHandoverError) {
        // Electron drops custom Error properties when rejecting invoke().
        return { status: "install-failed", retryable: false, message: error.message };
      }
      throw error;
    }
  });
  ipcMain.handle(CHANNELS.updateReportError, (_event, payload: unknown) => {
    log.write(parseUpdaterError(payload));
  });

  return {
    forgetWindow: (label) => flight.forget(label),
    isInstalling: () => lifecycle.isInstalling(),
  };
}
