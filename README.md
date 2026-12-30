<p align="center">
  <img src=".github/assets/icon.svg" width="80" alt="AgentDock" />
</p>

# AgentDock for Windows

Open several projects side by side, run coding agents in real terminals, and choose which ChatGPT account Codex uses in each folder.

**[Download the Windows installer](https://github.com/duogbachdev/AgentDock/releases/download/v2.14.1/AgentDock-2.14.1-win-x64-setup.exe)** · [Portable ZIP](https://github.com/duogbachdev/AgentDock/releases/download/v2.14.1/AgentDock-2.14.1-win-x64-portable.zip) · [SHA-256 checksums](https://github.com/duogbachdev/AgentDock/releases/download/v2.14.1/SHA256SUMS.txt) · [All releases](https://github.com/duogbachdev/AgentDock/releases)

## Start a project

1. Install the Windows x64 app or extract the whole portable ZIP before opening `AgentDock.exe`. The Windows app is unsigned. Download it only from this repository and verify the checksum.
2. Install the [Codex CLI](https://developers.openai.com/codex/cli/) or another supported coding CLI separately. Restart AgentDock if it was open during installation.
3. Choose **Open folder** and select a project you trust. Use **Terminal** for a regular shell, or select an installed agent to work in that folder.

**Permissions in 2.14.1.** New installations use the CLI’s normal approval and sandbox settings. You can explicitly opt in to broader access under **Settings → Agents**. Existing presets, saved sessions and local CLI settings are preserved. Review them before launching a project.

## Keep separate Codex accounts

Open **Settings → Accounts → Add account**, give the profile a name and color, then sign in through ChatGPT in your browser. Check the email on the account card. Choose a folder and assign the profile. Open a new terminal to apply the selection.

- Click a folder’s account label or right-click a branch and choose **Change Codex account**.
- The closest folder rule wins. An existing terminal keeps its original profile, even after `cd`.
- Each card shows the remaining quota and reset time when available. An amber indicator appears below 20%. The active project determines the Codex percentage in the sidebar.
- Use **Launch defaults** for a model and reasoning level. Availability depends on your CLI and plan.
- Profiles linked to the same ChatGPT account share an allowance. AgentDock does not switch accounts automatically.

[Detailed setup and troubleshooting](docs/operations/codex-accounts.md)

## Privacy and updates

This build does not send AgentDock usage analytics or crash reports to the upstream developer. There is no automatic update download. Install a new version manually from [Releases](https://github.com/duogbachdev/AgentDock/releases).

Codex, other CLIs, websites, and online features communicate with their own services. AgentDock stores folder rules under `%APPDATA%\AgentDock Terminal`. Codex manages sign-in files in each profile. Keep those directories private. Profiles are not Windows security boundaries.

## Support

[Report a problem](https://github.com/duogbachdev/AgentDock/issues/new) with your Windows version, AgentDock version, CLI version and steps to reproduce. Remove account email addresses, secrets, private project names and terminal content. Never attach an authentication file or profile directory.

## Build from source

Use Windows x64, Git, Node.js 22 or 24 and npm. In PowerShell, run the following commands.

```powershell
git clone https://github.com/duogbachdev/AgentDock.git
cd AgentDock
npm ci
npm run build:windows
```

The installer and unpacked build appear in `dist-electron-app/`. Publishing is disabled during local builds. This repository begins with a snapshot of the Windows application. Upstream marketing, backend deployments and release workflows are excluded. Older Deck documents describe upstream behavior. See the [Windows guide](docs/operations/agentdock-windows.md) for this distribution.

## Credits

AgentDock is an independent Windows adaptation of [SpaceVibe Deck 2.13.0](https://github.com/mxrsv/spacevibe-deck/tree/45b7d4d2) by mxrsv. The original [MIT license](LICENSE) is included. AgentDock is not affiliated with OpenAI or the upstream maintainers.
