import { app } from "electron";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";

// A redirected or new Windows profile may not yet have its Roaming folder.
// Resolve it before loading stores or initializing the agent limits service.
function roamingDirectory(): string {
  try {
    return app.getPath("appData");
  } catch {
    const configured = process.env.APPDATA;
    const directory =
      configured && isAbsolute(configured) ? configured : join(homedir(), "AppData", "Roaming");
    mkdirSync(directory, { recursive: true });
    app.setPath("appData", directory);
    return directory;
  }
}

if (process.platform === "win32") {
  const roaming = roamingDirectory();
  // The management app owns the default AgentDock profile. Respect explicit
  // test profiles and isolate both Chromium data and the single-instance lock.
  if (app.isPackaged && !app.commandLine.hasSwitch("user-data-dir")) {
    const profile = join(roaming, "AgentDock Terminal");
    mkdirSync(profile, { recursive: true });
    app.setPath("userData", profile);
    app.setPath("sessionData", profile);
  }
}
