import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { listCodexFiles } from "../resume/codex";

export function matchesMessage(line: string, needle: string) {
  if (!line.includes("message")) return false;
  try {
    const { type, payload: p } = JSON.parse(line);
    const has = (s: unknown) => typeof s === "string" && s.toLowerCase().includes(needle);
    if (type === "event_msg" && (p.type === "user_message" || p.type === "agent_message"))
      return has(p.message);
    if (type !== "response_item" || p.type !== "message" || !["user", "assistant"].includes(p.role))
      return false;
    if (has(p.content)) return true;
    return (
      Array.isArray(p.content) &&
      p.content.some(
        (v: { type: string; text: string }) =>
          ["input_text", "output_text"].includes(v?.type) && has(v.text),
      )
    );
  } catch {
    return false;
  }
}
const pending = new WeakMap<object, AbortController>();
// Return only paths already eligible for the local picker. No tool results or excerpts cross IPC.
export async function searchMessages(home: string, owner: object, query: unknown) {
  pending.get(owner)?.abort();
  if (typeof query !== "string" || !query.trim() || query.length > 256) return [];
  const task = new AbortController();
  pending.set(owner, task);
  const needle = query.trim().toLowerCase();
  const hits: string[] = [];
  try {
    const files = listCodexFiles(home, false);
    let index = 0;
    async function scan() {
      while (!task.signal.aborted && index < files.length) {
        const file = files[index++].filePath;
        const input = createReadStream(file, { encoding: "utf8" });
        const lines = createInterface({ input, crlfDelay: Infinity });
        const stop = () => {
          lines.close();
          input.destroy();
        };
        task.signal.addEventListener("abort", stop, { once: true });
        try {
          for await (const line of lines) {
            if (task.signal.aborted) break;
            if (matchesMessage(line, needle)) {
              hits.push(file);
              break;
            }
          }
        } catch {
          /* A rollout may have been moved since discovery. */
        } finally {
          task.signal.removeEventListener("abort", stop);
          lines.close();
          input.destroy();
        }
      }
    }
    await Promise.all([scan(), scan(), scan()]);
    return hits;
  } finally {
    if (pending.get(owner) === task) pending.delete(owner);
  }
}
