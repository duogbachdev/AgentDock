# AgentDock for Windows

This fork uses a separate Windows identity, `local.agentdock.terminal`, and a separate profile in `%APPDATA%\AgentDock Terminal`. Installed builds from 2.16 use a signed GitHub release manifest. Portable copies keep manual updates. See the [Windows update and SignPath runbook](windows-2.16.vi.md). The app does not initialize Sentry or send usage statistics. The upstream telemetry service, release and landing documentation describe SpaceVibe Deck.

See [Codex accounts](codex-accounts.md) for the AgentDock profile layout, quota windows and launch settings.

## Build locally

1. Install Git and Node.js 22 or 24 with npm on Windows x64.
2. Run `npm ci` in the checkout. Close any copy running from this checkout's output folder.
3. Run `npm run build:windows`. The package uses the Electron and node-pty versions locked by npm. The builder runs with publishing disabled.
   To keep a running older build intact, use `npm run build:windows -- --config.directories.output=dist-electron-app/2.14.1` and look inside the versioned subfolder.
4. Start `dist-electron-app/win-unpacked/AgentDock.exe` or run the unsigned per-user setup file in `dist-electron-app`. Keep all files in the unpacked folder together.

## Windows releases starting with 2.17

Keep Node 24 on the runner. A stable tag such as `v2.17.0` must match both package files and point to a commit reachable from main. Protect main and restrict who can push `v*` tags. The [Windows workflow](../../.github/workflows/windows.yml) builds a draft with commit notes and three Windows assets plus SHA-256 checksums. Main CI runs without requesting signatures. Use the manual signing option for a rehearsal without a draft.

After Foundation approval, import [app.xml](../../.github/signpath/app.xml) and [setup.xml](../../.github/signpath/setup.xml), link GitHub as the trusted builder and permit the intended main and version tag refs. See the [configuration table and local key instructions](windows-2.16.vi.md). Each signing request needs approval. Set `SIGNPATH_ENABLED=true` to request both signatures on releases. Enable `SIGNPATH_REQUIRED=true` after a successful test to require signing on all drafts and reject unsigned assets at publication. A failed request always stops the build. Keep the update key local.

After reviewing the exact draft files, authorize the final installer locally, then attach the matching `latest.yml`. Run **AgentDock Windows publication** from main with the tag and **publish-draft**. It checks the draft, the Windows executable inside the ZIP, installer, publisher, hashes and update authorization before publishing. Keep the five assets unchanged. A manual release via GitHub's web UI bypasses this pre-publication gate. Both publication paths verify assets before updating the two download pages on gh-pages. Use **sync-pages** to retry for the latest stable release without republishing. The workflow needs write access to Contents and Pages and assumes branch-based Pages hosting at the repository root.

**Settings → About** reports the Authenticode status of the running app on Windows. A verification failure is distinct from an unsigned file. This check runs when About opens and does not affect terminal or update behavior.

## Distribute manually

Publish only from [duogbachdev/AgentDock](https://github.com/duogbachdev/AgentDock). Check the remote before tagging. The upstream workflows belong to SpaceVibe Deck.

1. Preserve the MIT license, including the original copyright. Check the release tree for local settings, personal logs, credentials and private screenshots.
2. For subsequent builds, advance the app version and lockfile with `npm version patch --no-git-tag-version`. Keep the application ID and profile stable.
3. Rebuild, test the terminal and verify the version before sharing. Windows may warn about the unsigned publisher.
4. On [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository), create a draft for your own repository and version. Attach the setup EXE and optionally a ZIP of the entire win-unpacked folder. Include SHA-256 hashes and release notes. Only the maintainer publishes the draft.
5. Beginning with 2.16, include the installer blockmap and authorize the final setup with the local maintainer key using `node scripts/authorize-windows.mjs sign <output-directory>`. Attach the resulting `latest.yml` before publishing the stable release. Users choose when to download and install. The build workflow stops at a draft. Use the separate publication workflow for the release gate.

Never distribute a profile or CLI configuration with the app. The executable and installer contain the application, not a copy of the user's CLI tools.
