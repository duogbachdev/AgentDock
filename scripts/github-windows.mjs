import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tagPattern, git } from "./windows-release.mjs";
const { TAG, MODE, GITHUB_REPOSITORY } = process.env;
const gh = (...args) =>
  execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
assert.equal(GITHUB_REPOSITORY, "duogbachdev/AgentDock");
assert(tagPattern.test(TAG));
const draft = MODE === "publish-draft";
const ref = "refs/tags/" + TAG;

const r = JSON.parse(
  gh("release", "view", TAG, "--json", "id,isDraft,isPrerelease,assets,tagName,targetCommitish"),
);
// A draft created manually on main has a pinned target but may not have a tag yet.
const tagged = git("tag", "--list", TAG);
if (!tagged)
  assert(draft && /^[a-f0-9]{40}$/.test(r.targetCommitish), "Missing tag or exact draft commit");
const commit = tagged ? git("rev-parse", ref + "^{commit}") : r.targetCommitish;
git("merge-base", "--is-ancestor", commit, "HEAD");
assert.equal(JSON.parse(git("show", commit + ":package.json")).version, TAG.slice(1));
const prefix = "AgentDock-" + TAG.slice(1) + "-win-x64-";
assert.equal(r.tagName, TAG);
assert.equal(r.isPrerelease, false);
assert.equal(r.isDraft, draft);
const files = [
  prefix + "setup.exe",
  prefix + "setup.exe.blockmap",
  prefix + "portable.zip",
  "SHA256SUMS.txt",
  "latest.yml",
].sort();
assert.deepEqual(r.assets.map((a) => a.name).sort(), files);
const identity = {
  release: r.id,
  commit,
  target: r.targetCommitish,
  assets: r.assets.map((a) => [a.name, a.id, a.size, a.updatedAt]).sort(),
};
if (process.argv[2] === "download") {
  writeFileSync("release.json", JSON.stringify(identity));
  gh("release", "download", TAG, "--dir", "assets", ...files.flatMap((f) => ["--pattern", f]));
} else {
  assert.equal(process.argv[2], "publish");
  assert(draft && process.env.GITHUB_EVENT_NAME === "workflow_dispatch");
  assert.deepEqual(identity, JSON.parse(readFileSync("release.json", "utf8")));
  const latest = gh("api", "repos/" + GITHUB_REPOSITORY + "/releases/latest", "--jq", ".tag_name");
  assert(
    tagPattern.test(latest) && TAG.localeCompare(latest, "en", { numeric: true }) > 0,
    "Refusing to downgrade",
  );
  gh("release", "edit", TAG, "--draft=false", "--latest");
}
