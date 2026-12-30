# AgentDock website

The website is served at [AgentDock](https://duogbachdev.github.io/AgentDock/) from the root of the `gh-pages` branch. English is at `/` relative to the project and Vietnamese at `vi/`. Browsers set to Vietnamese open Vietnamese on the first visit. The language menu saves the visitor's preference locally. No analytics or third-party scripts are loaded.

## Build and preview

Use Node.js 22 or 24 with npm. Run `npm ci` in the root of the main checkout if needed. Run these commands there.

```powershell
node docs/website/build.mjs
node docs/website/check.cjs
```

The build outputs a static site in `docs/website/dist`. Preview checks use Chrome and Playwright, a temporary localhost server, and isolated browser contexts. Screenshots go to the ignored `dist-electron-app/page-checks` directory. To run against the public site pass the URL including its trailing slash as the first argument to the check.

Edit `copy.mjs` for translations, `build.mjs` for markup, and `site.css` and `site.js` for styling and interaction. Real screenshots come from `docs/images`. The interactive terminal in the hero uses sample project data and never executes commands. The build copies bundled Inter font files and the license.

## Update after a Windows release

The site is pinned to the application version in the root package.json. First publish the corresponding installer, ZIP and SHA256SUMS.txt to GitHub Releases. Replace this directory's `SHA256SUMS.txt` with the published file and check the two digests against the release assets. The build refuses missing entries. Rebuild, test both languages, and commit the source changes to main.

Use a dedicated worktree for the published files. If it does not exist, create it once with `git worktree add ../AgentDock-Pages gh-pages`. Check for stale files or other edits before committing. Keep the Pages branch limited to these generated files, the empty .nojekyll marker and any domain configuration intentionally set by the owner.

```powershell
git -C ../AgentDock-Pages pull --ff-only
Get-ChildItem -LiteralPath docs/website/dist -Force | Copy-Item -Destination ../AgentDock-Pages -Recurse -Force
git -C ../AgentDock-Pages add -- .nojekyll robots.txt index.html vi/index.html assets
git -C ../AgentDock-Pages diff --cached --stat
git -C ../AgentDock-Pages commit -m "Refresh AgentDock website"
git -C ../AgentDock-Pages push origin gh-pages
```

Keep the GitHub Pages source set to **Deploy from a branch → gh-pages → / (root)**. This site does not need a backend, DNS change or deployment token. If moving to a custom domain, follow [GitHub's domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) and update the public URL in the build and repository metadata.
