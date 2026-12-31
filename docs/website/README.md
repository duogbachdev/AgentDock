# AgentDock website

The website is served at [AgentDock](https://agentdock.duogbach.tech/) from the root of the `gh-pages` branch. English is at `/` relative to the project and Vietnamese at `vi/`. Both URLs always open the linked language. The language menu preserves the current section. No analytics or third-party scripts are loaded.

## Build and preview

Use Node.js 22 or 24 with npm and Google Chrome. Run `npm ci` in the root of the main checkout if needed. Run these commands there.

```powershell
node docs/website/build.mjs
node docs/website/check.cjs
```

The build outputs a static site in `docs/website/dist`. Preview checks use Chrome and Playwright, a temporary localhost server, and isolated browser contexts. Screenshots go to the ignored `dist-electron-app/page-checks` directory. To run against the public site pass the URL including its trailing slash as the first argument to the check.

Edit `copy.mjs` for translations, `build.mjs` for markup, and `site.css` and `site.js` for styling and interaction. The interactive gallery uses localized screenshots from `docs/images/<version>` with the suffixes `-en.png` and `-vi.png`. Capture both languages on an isolated profile with sample data before changing versions. The build copies each shot to a versioned asset URL. The interactive terminal in the hero uses sample project data and never executes commands. The build copies bundled Inter font files and the license.

## Search and link previews

The build writes canonical URLs, language alternates, Open Graph, Twitter cards and JSON-LD into the HTML. Keep the public origin in `seo.mjs` aligned with the Pages domain. Both languages are listed in [sitemap.xml](https://agentdock.duogbach.tech/sitemap.xml), linked from robots.txt.

The build renders two 1200 × 630 PNG cards and a square icon offline in headless Chrome using local fonts and the app logo. Edit the artwork in `share.mjs` and the wording in `copy.mjs`. Increment the image filename version in `shareFile` when changing a published card so crawlers can download the new image. Check the generated artwork and run `node docs/website/check.cjs https://agentdock.duogbach.tech/` after publishing.

## Update after a Windows release

The site is pinned to the application version in the root package.json. First publish the corresponding installer, ZIP and SHA256SUMS.txt to GitHub Releases. Replace this directory's `SHA256SUMS.txt` with the published file and check the two digests against the release assets. The build refuses missing entries. Rebuild, test both languages, and commit the source changes to main.

Use a dedicated worktree for the published files. If it does not exist, create it once with `git worktree add ../AgentDock-Pages gh-pages`. Check for stale files or other edits before committing. Keep the Pages branch limited to these generated files, the empty .nojekyll marker and any domain configuration intentionally set by the owner.

```powershell
git -C ../AgentDock-Pages pull --ff-only
Get-ChildItem -LiteralPath docs/website/dist -Force | Copy-Item -Destination ../AgentDock-Pages -Recurse -Force
git -C ../AgentDock-Pages add -- .nojekyll robots.txt sitemap.xml index.html vi/index.html assets
git -C ../AgentDock-Pages diff --cached --stat
git -C ../AgentDock-Pages commit -m "Refresh AgentDock website"
git -C ../AgentDock-Pages push origin gh-pages
```

Keep the GitHub Pages source set to **Deploy from a branch → gh-pages → / (root)**. Keep the CNAME file in the gh-pages branch set to `agentdock.duogbach.tech`, the DNS CNAME for `agentdock` pointing to `duogbachdev.github.io`, and **Enforce HTTPS** enabled.
