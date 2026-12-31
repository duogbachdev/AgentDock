import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { en, vi } from "./copy.mjs";
import { metadata, robots, sitemap } from "./seo.mjs";
import { drawCards } from "./share.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"))).version;
const repo = "https://github.com/duogbachdev/AgentDock";
const release = repo + "/releases/tag/v" + version;
const dl = repo + "/releases/download/v" + version + "/";
const files = [
  "AgentDock-" + version + "-win-x64-setup.exe",
  "AgentDock-" + version + "-win-x64-portable.zip",
];
const hashes = fs
  .readFileSync(path.join(here, "SHA256SUMS.txt"), "utf8")
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split(/\s+/));
const out = path.resolve(here, "dist");
const assets = path.join(out, "assets");
fs.mkdirSync(path.join(out, "vi"), { recursive: true });
fs.mkdirSync(assets, { recursive: true });
const write = (name, value) => fs.writeFileSync(path.join(out, name), value);
const copy = (src, dest) =>
  fs.copyFileSync(path.join(root, src), path.join(assets, dest ?? path.basename(src)));
copy(".github/assets/icon.svg");
const gallery = ["notifications", "background", "quota", "history"];
const screenshot = (key, lang) => key + "-" + lang + "-" + version + ".png";
for (const lang of ["en", "vi"]) {
  for (const key of gallery)
    copy("docs/images/" + version + "/" + key + "-" + lang + ".png", screenshot(key, lang));
}
for (const key of ["codex", "claude", "gemini", "opencode", "copilot"])
  copy("src/assets/agent-" + key + ".svg", key + ".svg");
for (const key of ["latin", "vietnamese", "latin-ext"])
  copy("node_modules/@fontsource-variable/inter/files/inter-" + key + "-wght-normal.woff2");
copy("node_modules/@fontsource-variable/inter/LICENSE", "Inter-LICENSE.txt");
copy("LICENSE", "MIT.txt");
const fonts = fs
  .readFileSync(path.join(root, "node_modules/@fontsource-variable/inter/index.css"), "utf8")
  .split("/* inter-vietnamese-wght-normal */")[1];
if (!fonts) throw Error("Review Inter font ranges");
write(
  "assets/site.css",
  fonts.replaceAll("./files/", "./") + fs.readFileSync(path.join(here, "site.css"), "utf8"),
);
copy("docs/website/site.js");
write(".nojekyll", "");
write("robots.txt", robots);
write("sitemap.xml", sitemap);
const icons = {
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21a2.8 2.8 0 0 0 4 0"/>',
  git: '<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.16c-3.22.7-3.9-1.36-3.9-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.09 1.77 1.2 1.77 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.58-.3-5.28-1.28-5.28-5.73 0-1.27.45-2.3 1.19-3.12-.12-.3-.52-1.47.11-3.08 0 0 .97-.31 3.18 1.19a11 11 0 0 1 5.8 0c2.22-1.5 3.19-1.19 3.19-1.19.63 1.61.23 2.78.11 3.08.74.82 1.19 1.85 1.19 3.12 0 4.46-2.72 5.43-5.29 5.72.42.36.78 1.06.78 2.14v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/>',
  win: '<path fill="currentColor" stroke="none" d="M1 1h10v10H1zm12 0h10v10H13zM1 13h10v10H1zm12 0h10v10H13z"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.4" ry="9.5"/><path d="M3 12h18"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>',
  panels:
    '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 4v16M5 9l2 2-2 2m10 0h3"/>',
  user: '<circle cx="9" cy="8" r="4"/><path d="M2 20v-2a5 5 0 0 1 5-4h4a5 5 0 0 1 5 4v2m0-16q6 4 0 8m2 2q5 1 4 6"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l4 2"/>',
  folder:
    '<path d="M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/>',
  branch:
    '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 15V3m0 12q12 0 12-6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  x: '<path d="M5 5l14 14M5 19 19 5"/>',
  menu: '<path d="M3 7h18M3 17h18"/>',
  expand: '<path d="M14 4h6v6M4 14v6h6M20 4l-6 6m-4 4-6 6"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
  check: '<path d="m4 12 5 5 11-11"/>',
  grid: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/>',
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[n] +
  "</svg>";
const demos = [
  [
    "atlas-web",
    "main",
    "Studio",
    "74%",
    "codex",
    "Codex",
    "Add a dark theme to the dashboard.",
    "I’ll use the existing theme provider and save the preference locally.",
    "src/theme.ts",
    'const theme = readPreference() ?? "system"',
    "applyTheme(theme)",
    "Theme preference persists across reloads.",
    "npm test",
    "theme.test.ts",
    "toolbar.test.tsx",
    "dashboard.test.tsx",
  ],
  [
    "orbit-api",
    "feat/cache",
    "Personal",
    "82%",
    "claude",
    "Claude Code",
    "Add caching to the product API.",
    "I’ll cache successful responses for one minute and clear them on updates.",
    "src/products.ts",
    "const items = await loadProducts()",
    "cache.set(key, items, 60)",
    "Cached responses expire after 60 seconds.",
    "pnpm test",
    "cache.test.ts",
    "products.test.ts",
    "routes.test.ts",
  ],
  [
    "pocket-notes",
    "feat/search",
    "Studio",
    "74%",
    "codex",
    "Codex",
    "Make note search case insensitive.",
    "I’ll normalize the query and the note title before comparing them.",
    "src/search.ts",
    "const term = query.toLowerCase()",
    "return title.toLowerCase().includes(term)",
    "Search now ignores capitalization.",
    "npm run test",
    "notes.test.ts",
    "filter.test.ts",
    "search.test.ts",
  ],
];
const langName = (t, english, vietnamese) => (t === vi ? vietnamese : english);
function preview(t, a) {
  const panel = (d, i) => `<div class="session" id="session-${i}" ${i ? "hidden" : ""}>
 <div class="console"><div class="bar"><img src="${a}${d[4]}.svg" alt="">${d[5]}<span>•••</span></div>
 <div class="lines"><div><b>›</b> <strong>${d[6]}</strong></div><p><b>●</b> ${d[7]}</p>
 <div class="diff"><strong>${d[8]}</strong> <em>+2</em><br><em>+ ${d[9]}<br>+ ${d[10]}</em></div>
 <p><em>✓</em> ${d[11]}</p>
 <div class="prompt">› <span></span></div></div></div>
 <div class="console"><div class="bar">${icon("terminal")}Terminal<span>•••</span></div>
 <div class="lines"><div><em>➜</em> <b>${d[0]}</b> <i>git:(${d[1]})</i> ${d[12]}</div>
 <p><i> RUN </i> v4.1.1</p>
 ${d
   .slice(13)
   .map((s, k) => `<div><em>✓</em> tests/${s} <small>(${6 + k} tests)</small></div>`)
   .join("")}
 <p>Test Files &nbsp;<em>3 passed</em> (3)<br>Tests &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <em>21 passed</em> (21)<br>Duration &nbsp;&nbsp; 1.42s</p>
 <div><em>➜</em> <b>${d[0]}</b> <i>git:(${d[1]})</i> <span class="cursor"></span></div></div></div></div>`;
  return `<figure class="demo" aria-label="${t.demo}"><div class="app">
 <div class="winbar"><img src="${a}icon.svg" alt="">AgentDock <small>v${version}</small><span>—　□　×</span></div>
 <div class="desk"><aside aria-label="${t.projects}"><div class="tools"><span>${icon("branch")} Worktree</span><span>${icon("folder")} ${langName(t, "Folder", "Thư mục")}</span><span>${icon("plus")} ${langName(t, "Agent", "Trợ lý")}</span></div>
 ${demos.map((d, i) => `<button class="project" aria-pressed="${i === 0}" aria-controls="session-${i}">${icon("folder")}${d[0]}<small>${icon("branch")}${d[1]}</small><small><u></u>${d[2]} <b>${d[3]}</b></small></button>`).join("")}</aside>
 ${demos.map(panel).join("")}</div></div><figcaption>${t.demo}</figcaption></figure>`;
}

function render(t, lang) {
  const v = lang === "vi",
    base = v ? "../" : "./",
    a = base + "assets/";
  const docs = v ? repo + "/blob/main/README.vi.md" : repo + "#readme";
  const language = v ? "VI" : "EN";
  const logo = `<a class="brand" href="#home"><img width="38" height="38" src="${a}icon.svg" alt="">AgentDock</a>`;
  const links = t.nav
    .map((n, i) => `<a href="#${["features", "start", "faq"][i]}">${n}</a>`)
    .join("");
  const buttons = `<div class="actions"><a class="btn main" href="${dl + files[0]}">${icon("win")}${t.get}</a><a class="btn second" href="${dl + files[1]}">${icon("download")}${t.portable}</a></div>`;
  const verify = `<button class="verify">${t.verify} ${icon("arrow")}</button>`;
  return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${metadata(t, lang, { version, repo, installer: dl + files[0], release, shots: gallery.map((key) => screenshot(key, lang)) })}
<meta name="theme-color" content="#060910">
<link rel="icon" type="image/png" sizes="192x192" href="${a}icon-192.png">
<link rel="apple-touch-icon" href="${a}icon-192.png">
<link rel="icon" href="${a}icon.svg">
<link rel="preload" href="${a}inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a}site.css">
<script defer src="${a}site.js"></script>
</head>
<body id="home"><a class="skip" href="#main">${t.skip}</a>
<header><div class="wrap nav">${logo}<nav id="nav">${links}</nav>
<div class="utilities">
<details class="lang"><summary aria-label="${t.language} · ${language}">${icon("globe")}${language}${icon("down")}</summary><div>
<a lang="en" hreflang="en" href="${base}" ${v ? "" : 'aria-current="page"'}>English ${v ? "" : icon("check")}</a>
<a lang="vi" hreflang="vi" href="${base}vi/" ${v ? 'aria-current="page"' : ""}>Tiếng Việt ${v ? icon("check") : ""}</a>
</div></details>
<a class="github" aria-label="GitHub" href="${repo}">${icon("git")}<span>GitHub</span>${icon("arrow")}</a>
<button class="hamburger" aria-controls="nav" aria-expanded="false" aria-label="${t.menu}">${icon("menu")}</button>
</div></div></header>
<main id="main">
<section class="hero">
<div class="sky" aria-hidden="true"><canvas></canvas></div>
<div class="wrap">
<a class="version" href="${release}"><u></u> v${version} <span></span> ${t.new} ${icon("arrow")}</a>
<h1>${t.headline[0]}<br><span>${t.headline[1]}</span></h1>
<p class="intro">${t.intro}</p>
${buttons}
<div class="trust">Windows x64 <span>·</span> ${t.free} <span>·</span> ${verify}</div>
${preview(t, a)}
</div></section>
<section class="wrap support">
<h2>${t.agents}</h2><div>${[
    ["codex", "Codex"],
    ["claude", "Claude Code"],
    ["gemini", "Gemini CLI"],
    ["opencode", "OpenCode"],
    ["copilot", "GitHub Copilot"],
  ]
    .map(
      ([key, name]) =>
        `<span><img src="${a + key}.svg" width="23" height="23" alt="">${name}</span>`,
    )
    .join("")}</div>
</section>
<section id="features" class="wrap section"><div class="eyebrow">${t.features} · v${version}</div><h2>${t.featuresTitle}</h2>
<div class="explore"><div class="choices">
${t.cards.map(([symbol, label, detail], i) => `<button class="choice" aria-pressed="${i === 0}" aria-controls="shot" data-alt="${t.cards[i][3]}" data-src="${a + screenshot(gallery[i], lang)}">${icon(symbol)}<span><strong>${label}</strong><span>${detail}</span></span></button>`).join("")}</div>
<figure class="shot"><button id="shot" aria-label="${t.zoom}"><img src="${a + screenshot(gallery[0], lang)}" alt="${t.cards[0][3]}" loading="lazy"><span>${icon("expand")}</span></button><figcaption>${t.data} · ${t.zoom}</figcaption></figure>
</div></section>
<section class="start" id="start"><div class="wrap section"><div class="eyebrow">${t.nav[1]}</div>
<h2>${t.stepsTitle}</h2>
<ol>${t.steps.map(([label, desc], i) => `<li><div class="num">0${i + 1}</div><h3>${label}</h3><p>${desc}</p>${!i ? verify : ""}</li>`).join("")}</ol></div></section>
<section id="faq" class="wrap section faq"><div><div class="eyebrow">${t.nav[2]}</div><h2>${t.faqTitle}</h2><a class="more" href="${docs}">${t.docs} ${icon("arrow")}</a></div>
<div>${t.faqs.map(([q, answer]) => `<details><summary>${q}${icon("plus")}</summary><p>${answer}</p></details>`).join("")}</div></section>
<section class="finish"><div class="wrap"><img src="${a}icon.svg" width="62" height="62" alt=""><h2>${t.bottom}</h2>${buttons}<p>${t.note} ${verify}</p></div></section>
</main>
<footer class="wrap"><div>${logo}<span>${t.credit} <a href="https://github.com/mxrsv/spacevibe-deck">SpaceVibe Deck</a>.</span></div>
<div><a href="${release}">${t.last}</a><a href="${docs}">${t.docs}</a><a href="${repo}/issues">${t.issues}</a><a href="${repo}/blob/main/LICENSE">${t.copyright}</a></div></footer>
<dialog id="zoom" aria-label="${t.zoom}"><button class="close" aria-label="${t.close}">${icon("x")}</button><img alt=""></dialog>
<dialog id="hash" aria-labelledby="verify-title"><button class="close" aria-label="${t.close}">${icon("x")}</button><h2 id="verify-title">${t.checksum}</h2><p>${t.verifyBody}</p>
${files
  .map((f, i) => {
    const sha = hashes.find((h) => h[1] === f)?.[0];
    if (!/^[a-f0-9]{64}$/.test(sha)) throw Error("Verify SHA256SUMS for " + f);
    return `<h3>${i ? t.portable : t.installer}</h3><div class="command"><code>Get-FileHash .\\${f} -Algorithm SHA256</code><button data-copied="${t.copied}">${t.copy}</button></div><samp>${sha}</samp>`;
  })
  .join("")}
<a class="more" href="${dl}SHA256SUMS.txt">${t.hashLink} ${icon("arrow")}</a></dialog>
</body></html>`;
}
write("index.html", render(en, "en"));
write("vi/index.html", render(vi, "vi"));
await drawCards(assets, { en, vi }, icons.win, fonts.replaceAll("./files/", "./"));
