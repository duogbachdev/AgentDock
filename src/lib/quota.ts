import { currentLimitWindows, type LimitWindow } from "./agent-limits";
import { matchFolder, type AccountView } from "./codex-accounts";

export function remaining(w: LimitWindow) {
  return Math.floor(100 - w.usedPercent);
}
export function quotaRank(view: AccountView, now: number) {
  return view.profiles
    .flatMap((profile) => {
      const status = view.status[profile.id];
      if (status?.state !== "connected") return [];
      const windows = currentLimitWindows(status.limits, now);
      if (!windows.length) return [];
      return [
        {
          ...profile,
          email: status.email?.trim().toLowerCase(),
          windows,
          left: Math.min(...windows.map(remaining)),
        },
      ];
    })
    .sort((a, b) => b.left - a.left);
}
export function suggest(view: AccountView, folder: string, now: number) {
  if (!folder) return;
  const ranked = quotaRank(view, now);
  const current = matchFolder(view, folder)?.id;
  const assigned = ranked.find((p) => p.id === current);
  // A missing or stale reading never justifies replacing an existing assignment.
  if (current && !assigned) return;
  const best = ranked.find(
    (p) => p.id !== current && (!assigned?.email || assigned.email !== p.email) && p.left > 0,
  );
  if (best && (!assigned || best.left > assigned.left)) return best;
}
export function alertLevel(left: number) {
  return left <= 5 ? 5 : left <= 10 ? 10 : left <= 20 ? 20 : 100;
}
export function quotaEvent(prev: LimitWindow | undefined, next: LimitWindow, now: number) {
  if (
    prev &&
    now >= prev.resetsAtMs &&
    next.resetsAtMs > prev.resetsAtMs &&
    remaining(next) > remaining(prev)
  )
    return "reset";
  const level = alertLevel(remaining(next));
  if (level < 100 && (!prev || level < alertLevel(remaining(prev)) || prev.resetsAtMs <= now))
    return "low";
}
