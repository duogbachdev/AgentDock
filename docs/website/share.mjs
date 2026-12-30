import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { shareFile } from "./seo.mjs";

// Draw the ribbons at the card's native resolution, behind the live type.
function ribbons() {
  const paths = Array.from({ length: 44 }, (_, i) => {
    const t = i / 43;
    return `<path opacity="${0.16 + 0.66 * (1 - t) ** 4}" d="M -10 ${225 + 318 * t}
      C 230 ${242 + 370 * t}, 257 ${725 - 173 * t}, 670 ${595 + 60 * t}
      S 1010 ${340 - 220 * t}, 1220 ${355 - 94 * t}"/>`;
  }).join("");
  return `<svg viewBox="0 0 1200 630" width="1200" height="630">
    <defs><linearGradient id="flow">
      <stop stop-color="#578aff"/><stop offset=".22" stop-color="#62aeff"/>
      <stop offset=".5" stop-color="#4065ff"/><stop offset=".78" stop-color="#388bfe"/>
      <stop offset="1" stop-color="#6dfff2"/>
    </linearGradient></defs>
    <g fill="none" stroke="url(#flow)" stroke-width="1.5">${paths}</g>
  </svg>`;
}

function artwork(t, icon, win, fonts) {
  return `<!doctype html><meta charset="utf-8"><style>
  ${fonts}
  body {margin:0;height:100vh;color:#fff;text-align:center;font-family:'Inter Variable',sans-serif;
    background:
      radial-gradient(ellipse 53% 62% at 52% -16%,#1a458b96,transparent),
      radial-gradient(ellipse 31% 49% at 104% 68%,#007584ba,transparent),
      radial-gradient(ellipse 35% 54% at -4% 76%,#1047bddd,transparent),
      radial-gradient(ellipse 62% 55% at 50% 118%,#143beeaa,transparent),
      #050c19;}
  aside {position:absolute;inset:0;z-index:-1;background-image:radial-gradient(#93d1ff3b 1px, transparent 1.4px);
    background-size:26px 26px;mask-image:linear-gradient(90deg,black,transparent 38% 62%,black)}
  body>svg {position:absolute;inset:0;z-index:-1;filter:drop-shadow(0 0 10px #008cff)}
  header,footer {display:flex;align-items:center;justify-content:center}
  header {padding-top:130px;gap:21px;font-size:94px;font-weight:735;letter-spacing:-6px}
  header img {filter:drop-shadow(0 10px 24px #1a6dff44)}
  section {margin:30px auto 38px;font-size:53px;font-weight:595;letter-spacing:-2.5px;line-height:1.14}
  b {font-weight:inherit;color:transparent;background:linear-gradient(100deg,#87aaff,#6ad2ff,#73ecde);background-clip:text}
  footer {font-size:25px;color:#c0cfe5;letter-spacing:-.5px;font-weight:490;gap:12px}
  footer svg {color:#81beff}
  i {height:5px;width:5px;border-radius:50%;background:#6380ab;margin:0 6px}
  </style>
  <aside></aside>${ribbons()}
  <header><img width="120" height="120" src="${icon}">AgentDock</header>
  <section>${t.share}<br><b>Codex &amp; Claude Code</b></section>
  <footer><svg width="25" height="25" viewBox="0 0 24 24">${win}</svg>Windows x64<i></i>${t.free}</footer>`;
}

export async function drawCards(assets, translations, win, faces) {
  const data = (file, type) =>
    "data:" + type + ";base64," + fs.readFileSync(path.join(assets, file)).toString("base64");
  const icon = data("icon.svg", "image/svg+xml");
  const fonts = faces.replace(
    /url\(\.\/([^)]*)\)/g,
    (_, file) => 'url("' + data(file, "font/woff2") + '")',
  );
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, offline: true });
    for (const [lang, copy] of Object.entries(translations)) {
      await page.setContent(artwork(copy, icon, win, fonts));
      await page.evaluate(async () => {
        await document.fonts.ready;
        await document.images[0].decode();
        if (![...document.fonts].some((f) => f.status === "loaded"))
          throw Error("Inter not loaded");
      });
      await page.screenshot({ path: path.join(assets, shareFile(lang)) });
    }
    await page.setViewportSize({ width: 192, height: 192 });
    await page.setContent(
      `<style>body{margin:0}</style><img width="192" height="192" src="${icon}">`,
    );
    await page.screenshot({ path: path.join(assets, "icon-192.png"), omitBackground: true });
  } finally {
    await browser.close();
  }
}
