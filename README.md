<p align="center">
  <img src=".github/assets/icon.svg" width="76" height="76" alt="AgentDock" />
</p>
<h1 align="center">AgentDock</h1>
<p align="center">
  <strong>English</strong> · <a href="README.vi.md">Tiếng Việt</a>
</p>
<p align="center">
  Run Codex and Claude Code side by side on Windows.<br />Pick a profile per project, compare quotas and keep terminals running in the tray.
</p>
<p align="center">
  <strong><a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.18.0/AgentDock-2.18.0-win-x64-setup.exe">Download for Windows x64</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.18.0/AgentDock-2.18.0-win-x64-portable.zip">Portable ZIP</a>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/tag/v2.18.0">v2.18.0</a>
  &nbsp; · &nbsp; <a href="https://agentdock.duogbach.tech/">Website</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT</a>
</p>

[Get started](#get-started) · [In-app updates](#in-app-updates) · [Profiles and quotas](#compare-codex-accounts) · [Resume a chat](#find-a-conversation)

## What’s new in 2.18.0

**Switch between open terminals.** While Codex works on the interface in `atlas-web`, jump to the test results in `orbit-api` and leave the first session running.

1. With a terminal open, click the **magnifying glass** next to the notification bell.
2. Search by project, path, tab name or agent. Vietnamese names also match without diacritics. Select **Needs attention only** to narrow the list.
3. Press **↑ ↓** and **Enter**, or click a result, to focus that exact pane. **Esc** closes the list.

![AgentDock 2.18.0 terminal switcher with three open projects and orbit-api selected](docs/images/2.18.0/switch-en.png)

**A more compact workspace.** Pick a folder and launch Claude Code, Codex or a terminal from the same panel. A blue marker identifies the active pane in the sidebar. To reopen a saved Codex conversation, click the clock next to its account or choose **Resume** on the start screen.

![Compact AgentDock launcher for atlas-web with sample Codex allowances and three launch options](docs/images/2.18.0/launcher-en.png)

**Upgrade installed versions 2.16 and 2.17** via **Settings → About → Check**. Save your work before installing. On 2.15 or earlier, quit from the system tray and run the installer. For portable copies, extract the new ZIP to an empty folder.

## See AgentDock in 32 seconds

[![Switch projects, compare Codex quotas and find an earlier conversation in AgentDock](docs/images/2.17.0/demo-en.gif)](https://agentdock.duogbach.tech/#demo)

**[Watch the English demo by chapter](https://agentdock.duogbach.tech/#demo)** · [Open MP4](https://agentdock.duogbach.tech/assets/agentdock-demo-en.mp4)

The tour shows version 2.17.0 with sample data. See how to assign a Codex account to a folder at **0:11** and keep sessions running after closing the window at **0:24**.

## Notification center

Click the **bell** in the toolbar to see which agents finished, need your input or encountered an error. Select a notification to return to the exact terminal if it is still open. A quota alert takes you to **Accounts**.

![Notification center showing a Codex quota alert and the Install and relaunch action.](docs/images/2.16.0/notifications-en.png)

*Screenshots show AgentDock 2.16.0 with sample data. The 2.16.1 update shown here is simulated.*

Use **Unread only** to narrow the list, mark individual items as read or select **Mark all read**. Each window keeps up to 100 notifications in memory for the current session.

## In-app updates

| Step | What to do |
| --- | --- |
| Check | Installed copies check GitHub for stable releases at startup and every six hours. To check now, open **Settings → About → Check**. |
| Download | Select **Download** to start the transfer and track progress while you work. |
| Install | Save your files, let important tasks finish and select **Install & relaunch**. Review how many terminals will stop. Choose **Later** to keep them running. |

Unsaved changes in the built-in editor block installation. Turn scheduled checks and update notifications on or off independently in **Settings → Appearance**.

## Get started

**Unsigned Windows build.** Download from this repository and verify the SHA-256 hash before opening the file.

<details>
<summary>Verify the Windows download with PowerShell</summary>

In the download folder, run the command for your file and compare the result with its entry in [SHA256SUMS.txt](https://github.com/duogbachdev/AgentDock/releases/download/v2.18.0/SHA256SUMS.txt).

```powershell
Get-FileHash .\AgentDock-2.18.0-win-x64-setup.exe -Algorithm SHA256
Get-FileHash .\AgentDock-2.18.0-win-x64-portable.zip -Algorithm SHA256
```

</details>

1. **Install AgentDock.** Run the Windows x64 setup file or extract the entire ZIP and open `AgentDock.exe`. If you’re upgrading, finish active tasks and quit the previous version first.
2. **Choose your language and tools.** The wizard checks for [Codex CLI](https://developers.openai.com/codex/cli/), [Claude Code](https://code.claude.com/docs/en/setup) and [Git](https://git-scm.com/download/win). Install the tools you use separately. Quit from the tray and reopen if a newly installed CLI is missing.
3. **Start a task.** On **New task**, choose **Open folder…**, clone a repository or create a Git worktree. Select a trusted folder, check the account and open Codex, Claude Code or a plain terminal.

![Setup wizard showing the detected tools and links to installation guides.](docs/images/2.16.0/tools-en.png)

Codex may ask you to set up its [Windows sandbox](https://developers.openai.com/codex/windows/) on first use. Try asking *“Find the test command for this project. Leave files unchanged.”* Press **Ctrl+Shift+D** to run tests in a second pane. Use Explorer to inspect files and changes.

## Keep work running

Open a second project with **Folder**, launch another agent and switch between projects in the sidebar. Both sessions stay active. With **Run in background** enabled, closing the last window hides AgentDock in the Windows system tray. Click the tray icon to return.

Right-click the tray icon and select **Quit AgentDock** to exit. Closing a terminal, quitting the app or shutting down Windows stops the affected commands. Resume can reopen a saved chat, but you must restart interrupted commands.

![Appearance settings for language, background mode, Windows startup and setup.](docs/images/2.16.0/background-en.png)

Use **Settings → Appearance** to change the language, disable background mode, start AgentDock with Windows or reopen the setup wizard.

## Compare Codex accounts

![Quota dashboard comparing three Codex profiles and recommending Studio for atlas-web.](docs/images/2.16.0/quota-en.png)

1. Select **Settings → Accounts → Add account**, name the profile, choose a color and sign in with ChatGPT in your browser.
2. Click **Choose folder…** and select a project. The dashboard compares the lowest remaining percentage across the available windows of each connected profile. In the example above, Studio has 88% left for five hours and 72% for the week. Its score is 72%.
3. To accept a suggestion, choose **Use account… → Confirm**. You can also pick a profile yourself. Open a **new terminal** and run `/status` in Codex to check the account.

The most specific folder rule wins. Running terminals keep their original account, even after `cd`. Assign worktrees outside the folder tree separately. Set a model and reasoning effort in **Launch defaults** if needed.

A dash means no recent reading. **Refresh quota** checks added profiles. The system default is shown separately and excluded from suggestions. Multiple profiles signed into the same account share its limits. Windows notifications must be enabled to receive alerts. A reset alert needs a fresh reading.

[Account setup, storage and troubleshooting](docs/operations/codex-accounts.md)

## Find a conversation

Click **Resume** on **New task** or next to an assigned account. In Codex, you can also enter `/resume` at an empty prompt.

- Search by title, folder, profile or session ID. Turn on **Search message content** to include stored user and assistant messages.
- Use the pin, star and pencil to pin a chat, mark a favorite or rename it locally. **Favorites only** narrows the list.
- Choose a result to open a new tab with the original folder and profile. The current folder assignment stays unchanged.

![Resume Codex with message search, four conversations, a pin and a favorite.](docs/images/2.16.0/history-en.png)

AgentDock reads saved, unarchived Codex conversations from the system Codex home and added profiles. A session from Orca or another terminal appears only if it was saved there. Deleted conversations and private histories in other apps cannot be recovered. Use **Resume** if the CLI shows its own picker.

## Windows shortcuts

| Action | Keys |
| --- | --- |
| Split side by side | `Ctrl+Shift+D` |
| Stack panes vertically | `Ctrl+Alt+Shift+D` |
| Expand or restore the active pane | `Ctrl+Shift+Enter` |
| Toggle Explorer | `Ctrl+Shift+B` |
| Increase, decrease or reset text size | `Ctrl+=` · `Ctrl+-` · `Ctrl+0` |

## Privacy and updates

- **Permissions.** Fresh installs use each CLI’s default approvals and sandbox settings. Existing presets and sessions are preserved. Review **Settings → Agents** before granting extra access.
- **Local profiles.** Each added profile has its own `CODEX_HOME` under `%APPDATA%\AgentDock Terminal\codex-profiles`. Keep this directory private. Processes running as your Windows user can still access other profiles.
- **Network.** AgentDock sends no usage analytics or crash reports to the upstream developer. CLIs and online features contact their own services. Installed copies check [AgentDock releases on GitHub](https://github.com/duogbachdev/AgentDock/releases) according to your preferences. Downloads and installation require your input.
- **Update verification.** The app checks the Ed25519 signature on `latest.yml` and the installer’s SHA-512 digest. Version 2.18.0 has no Windows Authenticode signature, so SmartScreen may warn. For portable upgrades, download the new ZIP and extract it to an empty folder.

## Build from source

On Windows x64 with Git, Node.js 22 or 24 and npm installed, run these commands in PowerShell.

```powershell
git clone https://github.com/duogbachdev/AgentDock.git
cd AgentDock
npm ci
npm run build:windows
```

The installer and unpacked app appear in `dist-electron-app/`. Local builds do not publish anything. See the [Windows build guide](docs/operations/agentdock-windows.md) for this distribution. Older Deck documents describe the upstream project.

### How Windows releases are built

1. Pushing a stable version tag starts the [Windows build](.github/workflows/windows.yml). It tests the app and drafts release notes from commits.
2. When enabled, SignPath requests separate approvals for the app and installer. Mandatory signing blocks unsigned releases in the publication workflow.
3. The maintainer authorizes the final installer locally. The [publication workflow](.github/workflows/publish-windows.yml) verifies the assets and publishes on request, then updates both download pages and their checksums.

[Release and signing guide](docs/operations/agentdock-windows.md)

## Support and credits

[Report an issue](https://github.com/duogbachdev/AgentDock/issues/new) with your Windows, AgentDock and CLI versions plus steps to reproduce. Redact emails, private paths, terminal contents and secrets. Never attach a profile folder or `auth.json`.

AgentDock is an independent Windows adaptation of [SpaceVibe Deck 2.13.0](https://github.com/mxrsv/spacevibe-deck/tree/45b7d4d2) by mxrsv, distributed under the [MIT license](LICENSE). It is unaffiliated with OpenAI and the upstream maintainers.
