const { chromium } = require("playwright-core"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const dir = "dist-electron-app/page-checks";
fs.mkdirSync(dir, { recursive: true });
const root = path.resolve("docs/website/dist");
const server = require("node:http").createServer((req, res) => {
  let f = decodeURIComponent(req.url.split("?")[0]).replace(/^\/AgentDock\//, "");
  if (f.endsWith("/") || !f) f += "index.html";
  const file = path.resolve(root, f);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      ".html": "text/html;charset=utf-8",
      ".css": "text/css",
      ".js": "text/javascript",
      ".svg": "image/svg+xml",
      ".woff2": "font/woff2",
      ".png": "image/png",
      ".xml": "application/xml",
    }[path.extname(file)] || "text/plain",
  );
  res.end(fs.readFileSync(file));
});
// Parse the server response without running site.js, as a link preview crawler would.
async function checkDiscovery(browser, base) {
  const home = "https://agentdock.duogbach.tech/";
  const pages = { en: home, vi: home + "vi/" };
  const ctx = await browser.newContext({ javaScriptEnabled: false, locale: "vi-VN" });
  try {
    const page = await ctx.newPage();
    const robots = await ctx.request.get(base + "robots.txt");
    assert.equal(robots.status(), 200);
    assert((await robots.text()).includes("Sitemap: " + home + "sitemap.xml"));
    const map = await ctx.request.get(base + "sitemap.xml");
    assert.equal(map.status(), 200);
    const locations = await page.evaluate(
      (xml) => {
        const doc = new DOMParser().parseFromString(xml, "application/xml");
        if (doc.querySelector("parsererror")) throw Error("Invalid XML");
        return [...doc.querySelectorAll("urlset > url > loc")].map((el) => el.textContent);
      },
      await map.text(),
    );
    assert.deepEqual(locations, Object.values(pages));
    const images = new Set();
    for (const [lang, canonical] of Object.entries(pages)) {
      const response = await page.goto(base + canonical.slice(home.length));
      assert.equal(response.status(), 200);
      const content = (key) =>
        page
          .locator('meta[property="' + key + '"],meta[name="' + key + '"]')
          .getAttribute("content", { timeout: 2000 });
      assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), canonical);
      for (const [code, url] of Object.entries({ ...pages, "x-default": home })) {
        assert.equal(await page.locator('link[hreflang="' + code + '"]').getAttribute("href"), url);
      }
      assert.equal(await content("og:url"), canonical);
      assert.equal(await content("og:locale"), lang === "vi" ? "vi_VN" : "en_US");
      assert.equal(await content("og:title"), await page.title());
      assert.equal(await content("og:description"), await content("description"));
      assert.equal(await content("twitter:card"), "summary_large_image");
      const image = await content("og:image");
      assert(image.startsWith(home + "assets/"));
      assert.equal(await content("twitter:image"), image);
      assert.equal(await content("og:image:width"), "1200");
      assert.equal(await content("og:image:height"), "630");
      const png = await ctx.request.get(base + image.slice(home.length));
      assert.equal(png.status(), 200);
      assert.match(png.headers()["content-type"], /^image\/png/);
      const data = await png.body();
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [1200, 630]);
      images.add(image);
      const graph = JSON.parse(
        await page.locator('script[type="application/ld+json"]').textContent(),
      )["@graph"];
      const app = graph.find((obj) => obj["@type"] === "SoftwareApplication");
      assert.equal(app.softwareVersion, require("../../package.json").version);
      assert.equal(app.downloadUrl, await page.locator(".actions a").first().getAttribute("href"));
      assert.equal(app.image, image);
      const screenshots = await page
        .locator(".choice")
        .evaluateAll((nodes) =>
          nodes.map((b) => new URL(b.dataset.src, document.baseURI).pathname.split("/").pop()),
        );
      assert.deepEqual(
        app.screenshot,
        screenshots.map((name) => home + "assets/" + name),
      );
      assert.equal(screenshots.length, 4);
      const file = await ctx.request.get(base + "assets/" + screenshots[0]);
      assert.equal(file.status(), 200);
      assert.equal((await file.body()).readUInt32BE(16), 1200);
    }
    assert.equal(images.size, 2);
    console.log("Sitemap, canonical URLs, alternate languages, app data and both social cards OK");
  } finally {
    await ctx.close();
  }
}

(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port;
  const local = process.argv[2] || origin + "/AgentDock/";
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await checkDiscovery(browser, local);
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 980 },
      locale: "en-US",
      reducedMotion: "reduce",
      permissions: ["clipboard-write", "clipboard-read"],
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url() + " " + r.status());
    });
    const snap = async (name, fullPage = false) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(180);
      await page.screenshot({ path: dir + "/" + name + ".png", fullPage });
    };
    await page.goto(local);
    await snap("en");
    await page.locator("#features").scrollIntoViewIfNeeded();
    await snap("features");
    await page.goto(local + "vi/");
    await page.setViewportSize({ width: 393, height: 850 });
    await snap("vi");
    for (const locale of ["en", "vi"]) {
      const target = local + (locale === "vi" ? "vi/" : "");
      for (const width of [320, 375, 430, 580, 768, 830, 1024, 1366, 1600]) {
        await page.setViewportSize({ width, height: 800 });
        if (page.url() !== target) await page.goto(target);
        await page.evaluate(() => document.fonts.ready);
        const px = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.equal(px, 0, "overflow " + locale + " " + width);
      }
      assert.equal(await page.locator("html").getAttribute("lang"), locale);
      for (const [id, key] of ["notifications", "background", "quota", "history"].entries()) {
        await page.locator(".choice").nth(id).click();
        await page.locator("#shot img").evaluate((el) => el.decode());
        assert(
          (await page.locator("#shot img").getAttribute("src")).endsWith(
            key + "-" + locale + "-" + require("../../package.json").version + ".png",
          ),
        );
        await page.locator("#shot").click();
        assert(await page.locator("#zoom").isVisible());
        await page.keyboard.press("Escape");
      }
      await page.locator(".project").nth(1).click();
      assert((await page.locator(".session:visible").innerText()).includes("Claude Code"));
      await page.locator(".verify").first().click();
      assert(await page.locator("#hash").isVisible());
      assert.equal((await page.locator("#hash samp").allTextContents()).length, 2);
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: async (text) => {
              window.copiedCommand = text;
            },
          },
        }),
      );
      await page.locator(".command button").first().click();
      assert.equal(
        await page.evaluate(() => window.copiedCommand),
        await page.locator(".command code").first().textContent(),
      );
      await page.locator("#hash .close").click();
      await page.locator(".faq summary").first().click();
      assert(await page.locator(".faq details[open]").isVisible());
      const links = await page.locator(".actions a").evaluateAll((els) => els.map((el) => el.href));
      assert.equal(links.length, 4);
      const v = require("../../package.json").version;
      assert(
        links.every((l) =>
          l.startsWith(
            "https://github.com/duogbachdev/AgentDock/releases/download/v" +
              v +
              "/AgentDock-" +
              v +
              "-win-x64-",
          ),
        ),
      );
      console.log(locale, "OK, 9 widths, 4 screenshots, demo, checksum, FAQ, downloads");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator(".hamburger").click();
    await page.locator("nav a").first().click();
    await page.locator(".lang summary").click();
    await page.locator(".lang [lang=en]").click();
    await page.waitForURL(local + "#features");
    await page.locator(".lang summary").click();
    await page.locator(".lang [lang=vi]").click();
    await page.waitForURL(local + "vi/#features");
    assert.equal(await page.locator("html").getAttribute("lang"), "vi");
    console.log("Language menu OK", errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
