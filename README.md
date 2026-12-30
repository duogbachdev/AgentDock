<p align="center">
  <img src=".github/assets/icon.svg" width="76" height="76" alt="AgentDock" />
</p>
<h1 align="center">AgentDock</h1>
<p align="center">
  <strong>English</strong> · <a href="README.vi.md">Tiếng Việt</a>
</p>
<p align="center">
  Run coding agents side by side on Windows, choose a Codex account for each project,<br />and see remaining quota right next to the folder name.
</p>
<p align="center">
  <strong><a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.14.2/AgentDock-2.14.2-win-x64-setup.exe">Download for Windows x64</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.14.2/AgentDock-2.14.2-win-x64-portable.zip">Portable ZIP</a>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/tag/v2.14.2">v2.14.2</a>
  &nbsp; · &nbsp; <a href="https://duogbachdev.github.io/AgentDock/">Website</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT</a>
</p>

**New in 2.14.2** · [Resume conversations](#resume-a-codex-conversation) · [Run projects in parallel](#run-two-projects-at-once)

![Three projects with two Codex accounts in the sidebar, a coding session on the left and test results on the right.](docs/images/workspace.png)

*Windows screenshots use sample data and simulated terminal output. The Resume dialog shows v2.14.2. The workspace, New task and Accounts views show v2.14.1.*

## What you can do

| Task | How it works |
| --- | --- |
| Resume a saved chat | Search local Codex conversations across folders and profiles, then reopen one in its original folder. |
| Work across projects | Open local folders, clone a repository or create a Git worktree for a separate branch. |
| Code and test side by side | Run Codex or Claude Code in one pane and your usual shell in another. Browse files and review changes in Explorer. |
| Separate work and personal accounts | Give each Codex profile a name and color. Assign it to a folder so new sessions start with the right sign-in. |
| Check limits before starting | See the remaining percentage and reset time for each available quota window. The sidebar highlights low quota below 20%. |

## Get started

**Unsigned Windows build.** Download from this repository and verify the SHA-256 hash before opening the file.

<details>
<summary>Verify the Windows download with PowerShell</summary>

In the download folder, run the command for your file and compare the result with its entry in [SHA256SUMS.txt](https://github.com/duogbachdev/AgentDock/releases/download/v2.14.2/SHA256SUMS.txt).

```powershell
Get-FileHash .\AgentDock-2.14.2-win-x64-setup.exe -Algorithm SHA256
Get-FileHash .\AgentDock-2.14.2-win-x64-portable.zip -Algorithm SHA256
```

</details>

1. **Install AgentDock.** Run the Windows x64 installer, or extract the entire portable ZIP and open `AgentDock.exe`. Keep the extracted files together.
2. **Set up a CLI.** Install [Codex CLI](https://developers.openai.com/codex/cli/) or another supported agent separately. Restart AgentDock if it was open during installation. You can also use **Terminal** on its own.
3. **Open a trusted project.** On **New task**, choose **Open folder…** or **Clone repository…**. Check the folder and account above the agent buttons, then select **Codex**, **Claude Code** or **Terminal**.

On first use, Codex may ask you to configure its [Windows sandbox](https://developers.openai.com/codex/windows/). Choose the default setup with administrator approval when available. The non-admin option provides weaker isolation.

![New task with atlas-web selected, the Studio profile and buttons for Claude Code, Codex and Terminal](docs/images/start.png)

Try a first prompt such as *“Find the test command for this project and explain what it runs. Leave the files unchanged.”* Press **Ctrl+Shift+D** to open a second pane and run the command yourself.

## Resume a Codex conversation

1. Click **Resume** on **New task** or beside a folder’s assigned account. In a Codex terminal, you can also type `/resume` at an empty prompt and press **Enter**.
2. Search by first message, folder, profile name or session ID. The list loads older conversations in batches. Use **Show more** to see more matches.
3. Select a conversation. AgentDock opens a new tab in the original folder with the original Codex profile. The folder’s default account stays the same. Check the signed-in account with `/status`.

![Resume Codex showing two conversations from different folders and profiles](docs/images/resume.png)

**Where history comes from.** AgentDock reads saved, unarchived interactive sessions in the system Codex home and your added profiles. A chat started in Orca or another terminal appears only if Codex saved it in one of those locations. AgentDock cannot recover deleted chats or read another app’s private history. If the CLI opens its own picker, use the **Resume** button for the cross-profile list.

## Run two projects at once

Keep the first session open. Click **Folder**, add the second project, then launch an agent there. Click either session in the sidebar to switch. Both terminals keep running, even when the projects use different Codex accounts.

Version 2.14.2 also fixes a Windows issue that could hide a running tab when Git and the folder picker used different path separators or capitalization.

**Closing a terminal or quitting AgentDock stops its processes.** Resume restores a saved conversation. An interrupted command needs to be started again.

## Codex accounts by folder

For example, use **Studio** for `atlas-web` and `orbit-api`, and **Personal** for `pocket-notes`. Each project remembers its assignment.

1. Go to **Settings → Accounts → Add account**. Pick a name and color, select **Sign in with ChatGPT** and finish in the browser. Verify the email on the account card.
2. Select **Choose folder…**, pick `atlas-web` and click **Use Studio for this folder**. Repeat for the other folders. Optionally set a model and reasoning effort under **Launch defaults**.
3. Open a **new terminal** in that folder. In Codex, run `/status` to confirm the account. To change it later, click the account label in the sidebar or right-click the branch and choose **Change Codex account**.

![Accounts settings with Studio assigned to atlas-web, two quota windows per account and a low quota warning for Personal](docs/images/accounts.png)

**Reading the percentages.** Personal has 14% left in the five-hour window and 82% in the weekly window in this example. The sidebar shows the lower value. Use **Refresh quota** to check again. Profiles signed into the same ChatGPT account share its limits. AgentDock never rotates accounts automatically.

**Which account wins?** The closest matching folder rule applies to new terminals. Existing terminals keep their original account, even after `cd`. Assign worktrees outside the folder tree separately.

[Account setup, storage and troubleshooting](docs/operations/codex-accounts.md)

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
- **Network and updates.** AgentDock sends no usage analytics or crash reports to the upstream developer. CLIs and online features contact their respective services. Download updates manually from [Releases](https://github.com/duogbachdev/AgentDock/releases).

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
