import { app, BrowserWindow, ipcMain, Menu, net, Tray } from "electron";
import { inspectWindowsSignature } from "./windows-signature";
import { join } from "node:path";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { CHANNELS, EVENTS } from "./ipc/channels";
import { discoverAgentsWindows } from "./agents";
import { newerRelease } from "../src/lib/desktop-options";

const win = process.platform === "win32";
const version = () =>
  app.isPackaged
    ? app.getVersion()
    : (JSON.parse(readFileSync(join(__dirname, "../../package.json"), "utf8")).version as string);
export function desktopService(windows: Map<string, BrowserWindow>) {
  const path = join(app.getPath("userData"), "desktop-options.json");
  const installed =
    win && app.isPackaged && existsSync(join(process.resourcesPath, "agentdock-nsis.txt"));
  let tray: Tray | undefined;
  let exiting = false;
  let prefs = {
    language: "en",
    background: win,
    setupDone: false,
    alerts: true,
    checkUpdates: true,
    updateAlerts: true,
  };
  function show() {
    const window = [...windows.values()].find((w) => !w.isVisible()) ?? [...windows.values()][0];
    if (!window || window.isDestroyed()) return;
    if (window.isMinimized()) window.restore();
    window.show();
    window.focus();
  }
  function menu() {
    const vi = prefs.language === "vi";
    tray?.setContextMenu(
      Menu.buildFromTemplate([
        { label: vi ? "Mở AgentDock" : "Open AgentDock", click: show },
        { type: "separator" },
        {
          label: vi ? "Thoát AgentDock" : "Quit AgentDock",
          click: () => {
            show();
            app.quit();
          },
        },
      ]),
    );
  }
  function refreshTray() {
    if (!win) return;
    if (!prefs.background) {
      tray?.destroy();
      tray = undefined;
      return;
    }
    if (!tray) {
      try {
        const icon = app.isPackaged
          ? join(process.resourcesPath, "agentdock.ico")
          : join(__dirname, "../../build/icon.ico");
        tray = new Tray(icon);
        tray.setToolTip("AgentDock");
        tray.on("click", show);
      } catch {
        console.warn("Cannot create AgentDock tray icon. Using normal window close.");
        tray?.destroy();
        tray = undefined;
        prefs.background = false;
        return;
      }
    }
    menu();
  }
  function snapshot() {
    return {
      ...prefs,
      win,
      installed,
      startup:
        win &&
        app.isPackaged &&
        app.getLoginItemSettings({ path: process.execPath, args: [] }).openAtLogin,
      version: version(),
    };
  }
  function start() {
    prefs.language = app.getLocale().startsWith("vi") ? "vi" : "en";
    if (existsSync(path)) {
      try {
        const p = JSON.parse(readFileSync(path, "utf8"));
        prefs = {
          language: p.language === "vi" ? "vi" : "en",
          background: win && p.background !== false,
          setupDone: p.setupDone === true,
          alerts: p.alerts !== false,
          checkUpdates: p.checkUpdates !== false,
          updateAlerts: p.updateAlerts !== false,
        };
      } catch {
        prefs.background = false;
      }
    }
    refreshTray();
    ipcMain.handle(CHANNELS.desktopOptions, (_event, patch: unknown) => {
      if (patch === undefined || patch === null) return snapshot();
      if (typeof patch !== "object") throw Error("Invalid preferences");
      const p = patch as Record<string, unknown>;
      if (typeof p.startup === "boolean" && win && app.isPackaged) {
        app.setLoginItemSettings({ openAtLogin: p.startup, path: process.execPath, args: [] });
        if (snapshot().startup !== p.startup) throw Error("Startup setting not applied");
      }
      const next = { ...prefs };
      if (typeof p.checkUpdates === "boolean") next.checkUpdates = p.checkUpdates;
      if (typeof p.updateAlerts === "boolean") next.updateAlerts = p.updateAlerts;
      if (p.language === "vi" || p.language === "en") next.language = p.language;
      if (typeof p.background === "boolean" && win) next.background = p.background;
      if (typeof p.setupDone === "boolean") next.setupDone = p.setupDone;
      if (typeof p.alerts === "boolean") next.alerts = p.alerts;
      writeFileSync(path + ".tmp", JSON.stringify(next));
      renameSync(path + ".tmp", path);
      prefs = next;
      refreshTray();
      const state = snapshot();
      for (const w of windows.values())
        if (!w.isDestroyed()) w.webContents.send(EVENTS.desktopChanged, state);
      return state;
    });
    ipcMain.handle(CHANNELS.desktopTools, () =>
      win ? discoverAgentsWindows(["git", "codex", "claude"]).map((x) => x.name) : [],
    );
    let pending: ReturnType<typeof inspectWindowsSignature> | undefined;
    ipcMain.handle(CHANNELS.desktopSignature, () => {
      if (!win || !app.isPackaged) return "unknown";
      return (pending ??= inspectWindowsSignature().finally(() => {
        pending = undefined;
      }));
    });
    ipcMain.handle(CHANNELS.desktopRelease, async () => {
      const res = await net.fetch(
        "https://api.github.com/repos/duogbachdev/AgentDock/releases/latest",
        {
          headers: { Accept: "application/vnd.github+json" },
          credentials: "omit",
          redirect: "error",
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
        },
      );
      if (!res.ok) throw Error("GitHub unavailable");
      const release = (await res.json()) as {
        tag_name?: unknown;
        draft?: boolean;
        prerelease?: boolean;
      };
      if (release.draft || release.prerelease) throw Error("Not a stable release");
      return newerRelease(version(), release.tag_name);
    });
  }
  return {
    start,
    show,
    installed,
    vietnamese: () => prefs.language === "vi",
    exit: () => {
      exiting = true;
    },
    minimize(window: BrowserWindow) {
      if (
        exiting ||
        !tray ||
        tray.isDestroyed() ||
        windows.size !== 1 ||
        window.webContents.isCrashed()
      )
        return false;
      window.hide();
      return true;
    },
  };
}
