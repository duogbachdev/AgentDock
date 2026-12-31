import { useEffect, useRef, useState } from "preact/hooks";
import { useSignal } from "@preact/signals";
import { invoke } from "../../host/bridge";
import { openUrl } from "../../host/shell-host";
import { desktop, saveDesktop, setupOpen, say, prefError } from "../../lib/desktop";
import { showAccounts } from "../agent-dock/account-store";
import { Button } from "../controls/button";
import { ConfigRow, ToggleRow } from "../controls/config-row";
import "./desktop.css";

function Languages() {
  return (
    <div class="ad-languages" role="group" aria-label="Language">
      {(["en", "vi"] as const).map((lang) => (
        <Button
          key={lang}
          size="sm"
          variant={desktop.value.language === lang ? "default" : "outline"}
          aria-pressed={desktop.value.language === lang}
          onClick={() => void saveDesktop({ language: lang })}
        >
          {lang === "vi" ? "Tiếng Việt" : "English"}
        </Button>
      ))}
    </div>
  );
}
function SaveError() {
  return prefError.value ? (
    <p role="alert">{say("Could not apply this preference.", "Không thể áp dụng tuỳ chọn này.")}</p>
  ) : null;
}
export function DesktopSettings() {
  const d = desktop.value;
  return (
    <div class="ui-preset ad-preferences">
      <ConfigRow label={say("Language", "Ngôn ngữ")}>
        <Languages />
      </ConfigRow>
      {d.win && (
        <>
          <ToggleRow
            label={say("Run in background", "Chạy nền")}
            desc={say(
              "Closing the last window keeps sessions running in the system tray. Use Quit AgentDock to exit.",
              "Đóng cửa sổ cuối để giữ phiên chạy ở khay hệ thống. Chọn Thoát AgentDock để kết thúc.",
            )}
            checked={d.background}
            onToggle={() => void saveDesktop({ background: !d.background })}
          />
          <ToggleRow
            label={say("Start with Windows", "Khởi động cùng Windows")}
            checked={d.startup}
            onToggle={() => void saveDesktop({ startup: !d.startup })}
          />
          {d.installed && (
            <>
              <ToggleRow
                label={say("Check for updates automatically", "Tự kiểm tra cập nhật")}
                desc={say(
                  "Check duogbachdev/AgentDock on GitHub at startup and every six hours. Download and install only on request.",
                  "Kiểm tra duogbachdev/AgentDock trên GitHub khi mở ứng dụng và mỗi 6 giờ. Chỉ tải và cài khi bạn yêu cầu.",
                )}
                checked={d.checkUpdates !== false}
                onToggle={() => void saveDesktop({ checkUpdates: d.checkUpdates === false })}
              />
              <ToggleRow
                label={say("Update notifications", "Thông báo cập nhật")}
                checked={d.updateAlerts !== false}
                onToggle={() => void saveDesktop({ updateAlerts: d.updateAlerts === false })}
              />
            </>
          )}
          <ConfigRow label={say("Setup wizard", "Thiết lập ban đầu")}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setupOpen.value = true;
              }}
            >
              {say("Open", "Mở")}
            </Button>
          </ConfigRow>
        </>
      )}
      <SaveError />
    </div>
  );
}
const tools = [
  ["codex", "Codex CLI", "https://developers.openai.com/codex/cli/"],
  ["claude", "Claude Code", "https://code.claude.com/docs/en/setup"],
  ["git", "Git for Windows", "https://git-scm.com/download/win"],
];
export function SetupWizard() {
  return setupOpen.value ? <Setup /> : null;
}
function Setup() {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, set] = useState(0);
  const detected = useSignal<string[] | null>(null);
  const error = useSignal(false);
  const check = async () => {
    detected.value = null;
    error.value = false;
    try {
      detected.value = await invoke<string[]>("desktop_tools");
    } catch {
      error.value = true;
    }
  };
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    void check();
    return () => d.close();
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- Open the dialog and scan once per mount. The scan writes only to stable signals.
  }, []);
  async function finish(accounts = false) {
    if (!(await saveDesktop({ setupDone: true }))) return;
    setupOpen.value = false;
    if (accounts) showAccounts();
  }
  const headings = [
    say("Welcome to AgentDock", "Chào mừng bạn đến với AgentDock"),
    say("Check your tools", "Kiểm tra công cụ"),
    say("Start a project", "Bắt đầu dự án"),
  ];
  return (
    <dialog
      ref={ref}
      aria-labelledby="ad-setup-title"
      class="ui-preset ad-wizard"
      onCancel={(e) => {
        e.preventDefault();
        void finish();
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <span>AgentDock · {desktop.value.version}</span>
        <span>{step + 1} / 3</span>
      </header>
      <h2 id="ad-setup-title">{headings[step]}</h2>
      {step === 0 ? (
        <>
          <p>
            {say(
              "Choose the language for AgentDock. Terminal output keeps its original language.",
              "Chọn ngôn ngữ giao diện AgentDock. Nội dung terminal giữ nguyên ngôn ngữ gốc.",
            )}
          </p>
          <Languages />
          <ToggleRow
            label={say(
              "Keep sessions running when I close the window",
              "Giữ phiên chạy khi đóng cửa sổ",
            )}
            desc={say(
              "Reopen from the Windows system tray. Right-click the icon to quit.",
              "Mở lại từ khay hệ thống Windows. Nhấp chuột phải vào biểu tượng để thoát.",
            )}
            checked={desktop.value.background}
            onToggle={() => void saveDesktop({ background: !desktop.value.background })}
          />
        </>
      ) : step === 1 ? (
        <>
          <p>
            {say(
              "Choose the agents you use. Git is optional for local folders. Each guide opens the official installation page.",
              "Chỉ cần cài trợ lý bạn muốn dùng. Thư mục cục bộ không bắt buộc có Git. Mỗi hướng dẫn mở trang cài đặt chính thức.",
            )}
          </p>
          {tools.map(([id, name, url]) => (
            <div class="ad-tool" key={id}>
              <strong>{name}</strong>
              <span class={detected.value?.includes(id) ? "ad-ok" : ""}>
                {error.value
                  ? "—"
                  : !detected.value
                    ? "…"
                    : detected.value.includes(id)
                      ? say("Detected", "Đã tìm thấy")
                      : say("Not found", "Chưa tìm thấy")}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  void openUrl(url).catch(() => {
                    error.value = true;
                  })
                }
              >
                {say("Install guide ↗", "Hướng dẫn ↗")}
              </Button>
            </div>
          ))}
          <p>
            {say(
              "If a new tool is missing, quit AgentDock from the tray and reopen it to refresh PATH.",
              "Nếu chưa thấy công cụ mới cài, thoát AgentDock từ khay hệ thống rồi mở lại để cập nhật PATH.",
            )}
          </p>
          <Button variant="outline" size="sm" onClick={() => void check()}>
            {say("Check again", "Kiểm tra lại")}
          </Button>
        </>
      ) : (
        <>
          <ol>
            <li>
              {say(
                "In Accounts, select Add account, choose a name and sign in with ChatGPT in your browser.",
                "Trong Tài khoản, chọn Thêm tài khoản, đặt tên rồi đăng nhập ChatGPT trên trình duyệt.",
              )}
            </li>
            <li>
              {say(
                "Choose a folder and assign a profile. You can also use the system default.",
                "Chọn thư mục và gán hồ sơ. Bạn cũng có thể dùng tài khoản mặc định của hệ thống.",
              )}
            </li>
            <li>
              {say(
                "Open the folder in New task. Start Codex and follow the Windows sandbox prompt, or start Claude Code and sign in there.",
                "Mở thư mục trong Tác vụ mới. Chạy Codex và làm theo hướng dẫn sandbox của Windows, hoặc chạy Claude Code rồi đăng nhập tại đó.",
              )}
            </li>
          </ol>
          <Button variant="outline" size="sm" onClick={() => void finish(true)}>
            {say("Set up Codex accounts", "Thiết lập tài khoản Codex")}
          </Button>
        </>
      )}
      <SaveError />
      {error.value && (
        <p role="alert">
          {say(
            "Could not complete this step. Try again.",
            "Không thể hoàn tất bước này. Hãy thử lại.",
          )}
        </p>
      )}
      <footer>
        {step < 2 && (
          <Button size="sm" variant="ghost" onClick={() => void finish()}>
            {say("Skip setup", "Bỏ qua")}
          </Button>
        )}
        <span />
        {step > 0 && (
          <Button size="sm" variant="outline" onClick={() => set(step - 1)}>
            {say("Back", "Quay lại")}
          </Button>
        )}
        <Button size="sm" onClick={() => (step === 2 ? void finish() : set(step + 1))}>
          {step === 2 ? say("Finish", "Hoàn tất") : say("Next", "Tiếp tục")}
        </Button>
      </footer>
    </dialog>
  );
}
