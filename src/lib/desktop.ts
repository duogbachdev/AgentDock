import { signal } from "@preact/signals";
import { invoke, listen } from "../host/bridge";
import type { DesktopOptions } from "./desktop-options";
import vi from "./vi.json";

export const desktop = signal<DesktopOptions>({
  win: false,
  background: false,
  startup: false,
  setupDone: true,
  language: "en",
  alerts: true,
  version: "",
});
export const setupOpen = signal(false);
export const downloadPercent = signal(0);
export const prefError = signal(false);
export const say = (en: string, vn: string) => (desktop.value.language === "vi" ? vn : en);
const phrases: Record<string, string> = vi;
export function tr(label: string) {
  return desktop.value.language === "vi" && Object.prototype.hasOwnProperty.call(phrases, label)
    ? phrases[label]
    : label;
}
function adopt(value: DesktopOptions) {
  desktop.value = value;
  document.documentElement.lang = value.language;
}
export async function initDesktop(normal: boolean) {
  await listen<DesktopOptions>("desktop-changed", (e) => adopt(e.payload));
  await listen<number>("update-progress", (e) => {
    downloadPercent.value = e.payload;
  });
  const state = await invoke<DesktopOptions>("desktop_options");
  adopt(state);
  setupOpen.value = normal && state.win && !state.setupDone;
}
export async function saveDesktop(patch: Partial<DesktopOptions>) {
  prefError.value = false;
  try {
    const next = await invoke<DesktopOptions>("desktop_options", patch);
    adopt(next);
    if (patch.background && !next.background) throw Error("Tray not available");
    return true;
  } catch {
    prefError.value = true;
    return false;
  }
}
