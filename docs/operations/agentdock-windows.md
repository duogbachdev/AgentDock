# AgentDock for Windows

This fork uses a separate Windows identity, `local.agentdock.terminal`, and a separate profile in `%APPDATA%\AgentDock Terminal`. Installed builds from 2.16 use a signed GitHub release manifest. Portable copies keep manual updates. See the [Windows update and SignPath runbook](windows-2.16.vi.md). The app does not initialize Sentry or send usage statistics. The upstream telemetry service, release and landing documentation describe SpaceVibe Deck.

See [Codex accounts](codex-accounts.md) for the AgentDock profile layout, quota windows and launch settings.

## Build locally

1. Install Git and Node.js 22 or 24 with npm on Windows x64.
2. Run `npm ci` in the checkout. Close any copy running from this checkout's output folder.
3. Run `npm run build:windows`. The package uses the Electron and node-pty versions locked by npm. The builder runs with publishing disabled.
   To keep a running older build intact, use `npm run build:windows -- --config.directories.output=dist-electron-app/2.14.1` and look inside the versioned subfolder.
4. Start `dist-electron-app/win-unpacked/AgentDock.exe` or run the unsigned per-user setup file in `dist-electron-app`. Keep all files in the unpacked folder together.

## Distribute manually

Publish only from [duogbachdev/AgentDock](https://github.com/duogbachdev/AgentDock). Check the remote before tagging. The upstream workflows belong to SpaceVibe Deck.

1. Preserve the MIT license, including the original copyright. Check the release tree for local settings, personal logs, credentials and private screenshots.
2. For subsequent builds, advance the app version and lockfile with `npm version patch --no-git-tag-version`. Keep the application ID and profile stable.
3. Rebuild, test the terminal and verify the version before sharing. Windows may warn about the unsigned publisher.
4. On [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository), create a draft for your own repository and version. Attach the setup EXE and optionally a ZIP of the entire win-unpacked folder. Include SHA-256 hashes and release notes. Only the maintainer publishes the draft.
5. Beginning with 2.16, include the installer blockmap and authorize the final setup with the local maintainer key using `node scripts/authorize-windows.mjs sign <output-directory>`. Attach the resulting `latest.yml` before publishing the stable release. Users choose when to download and install. The Actions workflow can prepare a draft and never publishes it.

Never distribute a profile or CLI configuration with the app. The executable and installer contain the application, not a copy of the user's CLI tools.
