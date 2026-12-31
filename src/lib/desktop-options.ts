export interface DesktopOptions {
  win: boolean;
  installed?: boolean;
  checkUpdates?: boolean;
  updateAlerts?: boolean;
  language: "en" | "vi";
  background: boolean;
  setupDone: boolean;
  alerts: boolean;
  startup: boolean;
  version: string;
}
// Only stable numeric tags are supported. Never trust an asset URL from release metadata.
export function newerRelease(current: string, tag: unknown): string | null {
  if (typeof tag !== "string" || !/^v\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(tag))
    throw Error("Invalid release");
  const local = current.split(".").map(Number),
    next = tag.slice(1).split(".").map(Number);
  for (const [i, part] of next.entries())
    if (part !== local[i]) return part > local[i] ? tag : null;
  return null;
}
