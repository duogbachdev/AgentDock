import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tagPattern } from "./windows-release.mjs";

const notices = {
  en: [
    "Unsigned Windows x64 build.",
    "Windows x64 app and installer signed by SignPath Foundation.",
  ],
  vi: [
    "Bản Windows x64 chưa ký số.",
    "Ứng dụng và bộ cài Windows x64 được SignPath Foundation ký số.",
  ],
};

export function updatePage(source, lang, tag, hashes, signed) {
  assert(tagPattern.test(tag));
  const version = tag.slice(1);
  const previous = source.match(/"softwareVersion":"(\d+\.\d+\.\d+)"/)?.[1];
  assert(
    previous && previous.localeCompare(version, "en", { numeric: true }) <= 0,
    "Missing version or downgrade",
  );
  const name = "AgentDock-" + version + "-win-x64-";
  const base = "https://github.com/duogbachdev/AgentDock/releases/";
  // Keep historical screenshot URLs intact.
  let html = source
    .replaceAll('"softwareVersion":"' + previous + '"', '"softwareVersion":"' + version + '"')
    .replaceAll("v" + previous, "v" + version)
    .replaceAll("AgentDock-" + previous + "-win-x64-", name);
  let count = 0;
  html = html.replace(/<samp>[a-f0-9]{64}<\/samp>/g, () => {
    const hash = hashes[count++];
    assert(/^[a-f0-9]{64}$/.test(hash));
    return "<samp>" + hash + "</samp>";
  });
  assert.equal(count, 2, "Unexpected download verification layout");
  const [plain, verified] = notices[lang];
  assert(html.includes(plain) || html.includes(verified), "Missing Windows signature notice");
  html = html.replace(signed ? plain : verified, signed ? verified : plain);
  for (const suffix of [name + "setup.exe", name + "portable.zip", "SHA256SUMS.txt"]) {
    assert(
      html.includes('href="' + base + "download/" + tag + "/" + suffix + '"'),
      "Missing " + suffix,
    );
  }
  assert(html.includes('href="' + base + "tag/" + tag + '"'));
  return html;
}

if (import.meta.main) {
  const [root, report] = process.argv.slice(2);
  const { tag, hashes, signed } = JSON.parse(readFileSync(report, "utf8"));
  assert.equal(typeof signed, "boolean");
  const pages = [
    ["index.html", "en"],
    ["vi/index.html", "vi"],
  ].map(([file, lang]) => {
    const path = join(root, file);
    return [path, updatePage(readFileSync(path, "utf8"), lang, tag, hashes, signed)];
  });
  for (const [path, html] of pages) writeFileSync(path, html);
}
