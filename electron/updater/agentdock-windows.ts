import { app, net } from "electron";
import { NsisUpdater, Provider, type UpdateInfo } from "electron-updater";
import type { ProviderRuntimeOptions } from "electron-updater/out/providers/Provider";
import { latest, releases, verifyFeed, stableTag, checkInstaller } from "./agentdock-feed";

async function json(url: string, asset = false) {
  const res = await net.fetch(url, {
    cache: "no-store",
    credentials: "omit",
    redirect: asset ? "follow" : "error",
    signal: AbortSignal.timeout(18000),
  });
  if (!res.ok || !res.body) throw Error("Cannot read AgentDock release");
  const reader = res.body.getReader();
  const chunks: Buffer[] = [];
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > (asset ? 16384 : 1024 * 1024)) {
      await reader.cancel();
      throw Error("Release metadata too large");
    }
    chunks.push(Buffer.from(value));
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
}

// Give electron-updater only reconstructed, authenticated fields. Never accept a remote
// executable URL, package, command line, channel or publisher from release metadata.
class AgentDockFeed extends Provider<UpdateInfo> {
  constructor(
    _options: unknown,
    private owner: WindowsUpdater,
    runtime: ProviderRuntimeOptions,
  ) {
    super({ ...runtime, isUseMultipleRangeRequest: false });
  }
  async getLatestVersion(): Promise<UpdateInfo> {
    const current = app.getVersion();
    const tag = stableTag(current, await json(latest));
    if (!tag) return { version: current, files: [], path: "", sha512: "", releaseDate: "" };
    const info = verifyFeed(tag, await json(releases + tag + "/latest.yml", true));
    this.owner.remember(info.version, info.sha512);
    return { ...info, releaseDate: "" };
  }
  resolveFiles(info: UpdateInfo) {
    const file = info.files[0];
    return [{ url: new URL(releases + "v" + info.version + "/" + file.url), info: file }];
  }
}
export class WindowsUpdater extends NsisUpdater {
  private trusted = new Map<string, string>();
  constructor(progress: (percent: number) => void) {
    super();
    this.autoDownload = false;
    this.autoInstallOnAppQuit = false;
    this.allowDowngrade = false;
    this.allowPrerelease = false;
    this.disableWebInstaller = true;
    this.setFeedURL({ provider: "custom", updateProvider: AgentDockFeed });
    this.on("download-progress", (p) =>
      progress(Math.max(0, Math.min(100, Math.floor(p.percent)))),
    );
  }
  remember(version: string, digest: string) {
    const previous = this.trusted.get(version);
    if (previous && previous !== digest) throw Error("Release changed, restart AgentDock");
    this.trusted.set(version, digest);
  }
  async verifyInstaller(version: string) {
    const file = this.installerPath;
    const digest = this.trusted.get(version);
    if (!file || !digest) throw Error("No authorized installer");
    await checkInstaller(file, digest);
  }
  override quitAndInstall() {
    super.quitAndInstall(true, true);
  }
}
