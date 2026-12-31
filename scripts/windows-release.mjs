import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

export const tagPattern = /^v(?:0|[1-9]\d{0,7})(?:\.(?:0|[1-9]\d{0,7})){2}$/;
export const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
export function flag(value) {
  const normalized = (value || "false").toLowerCase();
  assert(["true", "false"].includes(normalized), "Expected true or false");
  return normalized === "true";
}
export function plan(version, env) {
  const tag = "v" + version;
  assert(tagPattern.test(tag), "Expected a stable version");
  const tagged = env.GITHUB_REF === "refs/tags/" + tag;
  assert(tagged || env.GITHUB_REF === "refs/heads/main", "Tag must match package.json or use main");
  const manual = env.GITHUB_EVENT_NAME === "workflow_dispatch";
  const draft = tagged || (manual && flag(env.DRAFT));
  const required = flag(env.SIGNPATH_REQUIRED);
  const enabled = flag(env.SIGNPATH_ENABLED);
  const sign = (manual && flag(env.SIGN_REQUESTED)) || (draft && (enabled || required));
  return { version, draft, sign };
}
export function notes(history, signed) {
  const changes = history
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [id, ...subject] = line.split(" ");
      assert(/^[0-9a-f]{40}$/.test(id));
      const text = subject
        .join(" ")
        .replace(/[@<>]/g, (char) => "&#" + char.charCodeAt(0) + ";")
        .replace(/[\x00-\x1f]/g, " ")
        .slice(0, 250);
      return "- " + text + " (" + id.slice(0, 10) + ")";
    });
  return [
    "## Windows x64",
    "",
    signed
      ? "The application and installer have verified Windows signatures."
      : "This build is unsigned. Check SHA256SUMS.txt before running it.",
    "Use the installer for in-app updates or extract the portable ZIP for manual updates.",
    "",
    "## Changes",
    "",
    ...changes.slice(0, 150),
    "",
  ].join("\n");
}

if (import.meta.main) {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
  const config = plan(pkg.version, process.env);
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[""].version, pkg.version);
  if (config.draft) {
    git("merge-base", "--is-ancestor", "HEAD", "origin/main");
    const existing = git("tag", "--list", "v" + pkg.version);
    if (existing)
      assert.equal(
        git("rev-parse", existing + "^{commit}"),
        git("rev-parse", "HEAD"),
        "Tag already points elsewhere",
      );
    const previous = git("tag", "--merged", "HEAD", "--sort=-version:refname")
      .split("\n")
      .find((tag) => tagPattern.test(tag) && tag !== "v" + pkg.version);
    if (previous)
      assert(
        pkg.version.localeCompare(previous.slice(1), "en", { numeric: true }) > 0,
        "Stale release",
      );
    const history = git(
      "log",
      "--no-merges",
      "--format=%H %s",
      previous ? previous + "..HEAD" : "HEAD",
    );
    writeFileSync("release-notes.md", notes(history, config.sign));
  }
  for (const [k, v] of Object.entries(config))
    appendFileSync(process.env.GITHUB_OUTPUT, k + "=" + v + "\n");
}
