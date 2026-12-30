# AgentDock 2.14.2 for Windows

## Use a different ChatGPT account for each project

1. Install the Codex CLI. In AgentDock, open **Settings → Accounts** or choose **Accounts** on New task.
2. Choose **Add account**, give it a recognizable name and color, then click **Sign in with ChatGPT**. Complete the Codex login in your browser. Check the email and plan on the card before assigning it. Use a separate browser profile or switch ChatGPT accounts during login if the wrong user is selected.
3. Click **Choose folder…** and pick a project. Click **Use Work for this folder** on the appropriate card. On New task you can also click the current Codex profile before starting a session. In the rail, right-click the branch or folder row and choose **Change Codex account**.
4. Start a **new** terminal or Codex pane. A shell inherits its profile when created. Switching folders with `cd`, changing an assignment, or switching tabs leaves an existing shell on its original profile. The rail shows the selection for new terminals. Check the current session with `/status`.
5. Repeat for another project. The closest matching parent folder wins. Assign worktrees outside that tree separately. **Use system default** creates a local override. **Unlink** removes the rule, allowing the parent assignment to apply again.
6. Optional **Launch defaults** applies a model ID and reasoning effort to ordinary new Codex commands launched by AgentDock for the assigned workspace. Existing explicit flags take precedence. Use values your CLI and account support. Manual commands and resumed chats retain their own options.

## Resume and switch projects

Choose **Resume** beside the Codex account on New task or an assigned folder. In a Codex terminal you can type `/resume` on an empty prompt and press Enter. If the prompt is not recognized, the CLI handles it normally. Escape closes AgentDock's picker and leaves the command in the original prompt. Press Enter again for the CLI picker, or clear the line.

Search the first message, folder, profile label or session ID. The list reads active interactive Codex rollouts in the system Codex home and registered profiles, in batches. **Show more** reveals older results. Choosing a row opens a separate tab using the recorded folder and profile without changing folder defaults. Check the signed-in identity with `/status`, particularly after a sign-out. A profile can be signed into another account later.

Sessions started in other terminals appear when they saved Codex rollouts to one of those homes. Private app storage, deleted files, archived chats, temporary sessions and remote-only history are outside the picker. There is no account sync or import of credentials.

To run two projects at once, keep the first tab open, add the second folder with **Folder** and launch an agent there. Select either session in the sidebar to switch. Closing a terminal or quitting AgentDock ends running processes. Resuming a saved conversation later does not restart an interrupted command.

On first use, Codex may ask to configure its Windows sandbox for the selected profile. Prefer the default sandbox with administrator approval. The non-admin fallback offers weaker isolation. See [Windows sandbox setup](https://developers.openai.com/codex/windows/).

## Read the limits

**Accounts** shows each available window, remaining percentage, and local reset time. An amber warning appears below 20%. The rail uses the tightest current window. **Refresh quota** requests fresh readings for added accounts. The system default follows the original Usage refresh schedule. The aggregate Usage view includes local project logs from added profiles. A log-based token estimate and an account limit measure different things.

The app uses [Codex account RPCs](https://developers.openai.com/codex/app-server/) without creating a thread or running a model. Missing or expired data stays unavailable. Separate labels pointing to the same ChatGPT account share its allowance. Check plan and workspace restrictions before using an account for a project. There is no automatic rotation.

## Local storage and safety

The system profile follows the existing Codex environment. Up to 12 added profiles live in `%APPDATA%\AgentDock Terminal\codex-profiles` by default. Each gets its own `CODEX_HOME`, fresh settings, sessions, and [Codex-managed sign-in files](https://developers.openai.com/codex/auth/). AgentDock saves names, colors, IDs, folder rules and launch defaults in `accounts.json`. Account email and quota stay in memory. Do not share the profile directory, especially `auth.json`. A ZIP for distribution should contain only the packaged application.

A profile selects a login. It does not restrict what a process running as your Windows user can read. Review saved launch permissions in **Settings → Agents** before running untrusted code. Avoid the unrestricted Codex launch option for untrusted projects. Managed login policies still apply.

To retire a profile, close its active sessions, unlink its folders, choose **Sign out**, then **Remove**. Removal forgets the profile in AgentDock and preserves local session files. If sign-in is cancelled or times out, refresh and retry. If Codex is missing, install it and restart AgentDock.
