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
  <strong><a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.15.0/AgentDock-2.15.0-win-x64-setup.exe">Download for Windows x64</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.15.0/AgentDock-2.15.0-win-x64-portable.zip">Portable ZIP</a>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/tag/v2.15.0">v2.15.0</a>
  &nbsp; · &nbsp; <a href="https://agentdock.duogbach.tech/">Website</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT</a>
</p>

**New in 2.15.0** · [Background mode](#keep-work-running) · [Account suggestions](#compare-codex-accounts) · [Search messages](#find-a-conversation) · [Setup](#get-started)

![AgentDock comparing five-hour and weekly quotas for Personal, Studio and Lab and recommending Studio for atlas-web.](docs/images/2.15.0/quota-en.png)

*Windows screenshots show AgentDock 2.15.0 with sample accounts, conversations and projects.*

## What’s new

| When you want to… | In AgentDock |
| --- | --- |
| Leave a build running | Close the last window to keep the terminals running in the Windows tray. |
| Choose a Codex profile | Compare the suggested account with the current one before confirming a folder change. |
| Check quota at a glance | See remaining percentages and reset countdowns, with optional alerts at 20%, 10%, 5% and reset. |
| Find a previous answer | Search stored messages, pin a chat, mark favorites or give a conversation a local name. |
| Set up another computer | Use the setup wizard to check for Codex, Claude Code and Git and open their installation guides. |
| Switch languages | Select English or Vietnamese without changing what runs in the terminal. |
| Check for a new version | In **Settings → About**, check GitHub on demand and choose when to download. |

## Get started

**Unsigned Windows build.** Download from this repository and verify the SHA-256 hash before opening the file.

<details>
<summary>Verify the Windows download with PowerShell</summary>

In the download folder, run the command for your file and compare the result with its entry in [SHA256SUMS.txt](https://github.com/duogbachdev/AgentDock/releases/download/v2.15.0/SHA256SUMS.txt).

```powershell
Get-FileHash .\AgentDock-2.15.0-win-x64-setup.exe -Algorithm SHA256
Get-FileHash .\AgentDock-2.15.0-win-x64-portable.zip -Algorithm SHA256
```

</details>

1. **Install AgentDock.** Run the Windows x64 setup file or extract the entire ZIP and open `AgentDock.exe`. If you’re upgrading, finish active tasks and quit the previous version first.
2. **Choose your language and tools.** The wizard checks for [Codex CLI](https://developers.openai.com/codex/cli/), [Claude Code](https://code.claude.com/docs/en/setup) and [Git](https://git-scm.com/download/win). Install the tools you use separately. Quit from the tray and reopen if a newly installed CLI is missing.
3. **Start a task.** On **New task**, choose **Open folder…**, clone a repository or create a Git worktree. Select a trusted folder, check the account and open Codex, Claude Code or a plain terminal.

![Setup wizard showing the detected tools and links to installation guides.](docs/images/2.15.0/tools-en.png)

Codex may ask you to set up its [Windows sandbox](https://developers.openai.com/codex/windows/) on first use. Try asking *“Find the test command for this project. Leave files unchanged.”* Press **Ctrl+Shift+D** to run tests in a second pane. Use Explorer to inspect files and changes.

## Keep work running

Open a second project with **Folder**, launch another agent and switch between projects in the sidebar. Both sessions stay active. With **Run in background** enabled, closing the last window hides AgentDock in the Windows system tray. Click the tray icon to return.

Right-click the tray icon and select **Quit AgentDock** to exit. Closing a terminal, quitting the app or shutting down Windows stops the affected commands. Resume can reopen a saved chat, but you must restart interrupted commands.

![Appearance settings for language, background mode, Windows startup and setup.](docs/images/2.15.0/background-en.png)

Use **Settings → Appearance** to change the language, disable background mode, start AgentDock with Windows or reopen the setup wizard.

## Compare Codex accounts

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

![Resume Codex with message search, four conversations, a pin and a favorite.](docs/images/2.15.0/history-en.png)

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
- **Network and updates.** AgentDock sends no usage analytics or crash reports to the upstream developer. CLIs and online features contact their respective services. Choose **Settings → About → Check** to query GitHub for a stable version. Select **View downloads** to open its release page. AgentDock never downloads or installs updates automatically. Get builds from [Releases](https://github.com/duogbachdev/AgentDock/releases).

## Build from source

On Windows x64 with Git, Node.js 22 or 24 and npm installed, run these commands in PowerShell.

```powershell
git clone https://github.com/duogbachdev/AgentDock.git
cd AgentDock
npm ci
npm run build:windows
```

The installer and unpacked app appear in `dist-electron-app/`. Local builds do not publish anything. See the [Windows build guide](docs/operations/agentdock-windows.md) for this distribution. Older Deck documents describe the upstream project.

## Support and credits

[Report an issue](https://github.com/duogbachdev/AgentDock/issues/new) with your Windows, AgentDock and CLI versions plus steps to reproduce. Redact emails, private paths, terminal contents and secrets. Never attach a profile folder or `auth.json`.

AgentDock is an independent Windows adaptation of [SpaceVibe Deck 2.13.0](https://github.com/mxrsv/spacevibe-deck/tree/45b7d4d2) by mxrsv, distributed under the [MIT license](LICENSE). It is unaffiliated with OpenAI and the upstream maintainers.
