import { matchFolder, type AccountsData } from "../../src/lib/codex-accounts";
import path from "node:path";
let read: () => AccountsData = () => ({ profiles: [], assignments: [] });
let base = "";
export function connectDirectories(root: string, source: () => AccountsData) {
  base = root;
  read = source;
}
export function profileDirectory(root: string, id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id))
    throw Error("Invalid profile");
  return path.join(root, id);
}
export function accountHome(folder: string | null) {
  if (!folder) return undefined;
  const data = read();
  const id = matchFolder(data, folder)?.id;
  if (!id) return undefined;
  if (!data.profiles.some((p) => p.id === id)) throw Error("Codex profile unavailable.");
  return profileDirectory(base, id);
}
export function codexDirectories(home: string) {
  return [
    process.env.CODEX_HOME && base ? process.env.CODEX_HOME : path.join(home, ".codex"),
    ...read().profiles.map((p) => profileDirectory(base, p.id)),
  ];
}
