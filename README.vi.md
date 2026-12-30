<p align="center">
  <img src=".github/assets/icon.svg" width="76" height="76" alt="AgentDock" />
</p>
<h1 align="center">AgentDock</h1>
<p align="center">
  <a href="README.md">English</a> · <strong>Tiếng Việt</strong>
</p>
<p align="center">
  Chạy nhiều phiên lập trình AI trên Windows, chọn tài khoản Codex cho từng dự án<br />và xem hạn mức còn lại ngay bên cạnh tên thư mục.
</p>
<p align="center">
  <strong><a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.14.2/AgentDock-2.14.2-win-x64-setup.exe">Tải bộ cài Windows x64</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.14.2/AgentDock-2.14.2-win-x64-portable.zip">Bản ZIP di động</a>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/tag/v2.14.2">v2.14.2</a>
  &nbsp; · &nbsp; <a href="https://duogbachdev.github.io/AgentDock/vi/">Trang giới thiệu</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT</a>
</p>

**Mới trong 2.14.2** · [Tiếp tục hội thoại](#tiếp-tục-hội-thoại-codex) · [Chạy dự án song song](#chạy-hai-dự-án-song-song)

![Ba dự án dùng hai tài khoản Codex. Khung bên trái hiển thị phiên lập trình, khung bên phải hiển thị kết quả kiểm thử.](docs/images/workspace.png)

*Ảnh chụp trên Windows dùng dữ liệu mẫu và nội dung terminal mô phỏng. Cửa sổ Resume thuộc bản 2.14.2. Các ảnh không gian làm việc, New task và Accounts thuộc bản 2.14.1.*

## Tính năng chính

| Nhu cầu | Cách dùng AgentDock |
| --- | --- |
| Tiếp tục hội thoại | Tìm các phiên Codex đã lưu trên máy theo thư mục và hồ sơ rồi mở lại trong thư mục ban đầu. |
| Làm việc trên nhiều dự án | Mở thư mục trên máy, sao chép kho mã từ Git hoặc tạo Git worktree để làm việc trên một nhánh riêng. |
| Vừa viết mã vừa kiểm thử | Chạy Codex hoặc Claude Code ở một khung và mở terminal ở khung bên cạnh. Dùng Explorer để xem tệp và các thay đổi. |
| Tách tài khoản công việc và cá nhân | Đặt tên, chọn màu cho từng hồ sơ Codex rồi gán vào thư mục. Phiên mới sẽ dùng tài khoản đã chọn. |
| Kiểm tra hạn mức trước khi bắt đầu | Xem phần trăm còn lại và thời điểm đặt lại của từng hạn mức. Thanh bên cảnh báo khi còn dưới 20%. |

## Bắt đầu sử dụng

**Bản Windows chưa được ký số.** Hãy tải từ kho mã này và kiểm tra mã SHA-256 trước khi mở tệp.

<details>
<summary>Kiểm tra tệp tải về bằng PowerShell</summary>

Mở PowerShell tại thư mục tải về, chạy lệnh tương ứng và đối chiếu kết quả với đúng tên tệp trong [SHA256SUMS.txt](https://github.com/duogbachdev/AgentDock/releases/download/v2.14.2/SHA256SUMS.txt).

```powershell
Get-FileHash .\AgentDock-2.14.2-win-x64-setup.exe -Algorithm SHA256
Get-FileHash .\AgentDock-2.14.2-win-x64-portable.zip -Algorithm SHA256
```

</details>

1. **Cài AgentDock.** Chạy bộ cài Windows x64 hoặc giải nén toàn bộ tệp ZIP rồi mở `AgentDock.exe`. Giữ các tệp đã giải nén trong cùng thư mục.
2. **Cài công cụ dòng lệnh.** Cài riêng [Codex CLI](https://developers.openai.com/codex/cli/) hoặc một công cụ lập trình AI được hỗ trợ. Nếu AgentDock đang mở trong lúc cài, hãy khởi động lại ứng dụng. Bạn cũng có thể dùng **Terminal** mà chưa cần cài công cụ AI.
3. **Mở dự án bạn tin cậy.** Tại **New task**, chọn **Open folder…** để mở thư mục có sẵn hoặc **Clone repository…** để tải mã nguồn về máy. Kiểm tra thư mục và tài khoản hiển thị phía trên các nút, rồi chọn **Codex**, **Claude Code** hoặc **Terminal**.

Khi chạy lần đầu, Codex có thể yêu cầu thiết lập [sandbox trên Windows](https://developers.openai.com/codex/windows/). Ưu tiên cách thiết lập mặc định nếu có quyền quản trị. Tùy chọn không cần quyền quản trị có mức bảo vệ thấp hơn.

![Màn hình New task với thư mục atlas-web, tài khoản Studio và ba lựa chọn Claude Code, Codex, Terminal](docs/images/start.png)

Bạn có thể thử yêu cầu đầu tiên như *“Tìm lệnh chạy kiểm thử của dự án này và giải thích lệnh đó kiểm tra những gì. Giữ nguyên các tệp.”* Nhấn **Ctrl+Shift+D** để mở khung bên cạnh rồi tự chạy lệnh vừa tìm được.

## Tiếp tục hội thoại Codex

1. Nhấn **Resume** trên màn hình **New task** hoặc bên cạnh tài khoản đã gán cho thư mục. Trong terminal Codex, bạn cũng có thể gõ `/resume` ở dòng nhập trống rồi nhấn **Enter**.
2. Tìm theo tin nhắn đầu tiên, thư mục, tên hồ sơ hoặc mã phiên. AgentDock tải dần các hội thoại cũ. Nhấn **Show more** để xem thêm kết quả.
3. Chọn hội thoại muốn tiếp tục. AgentDock mở tab mới trong thư mục cũ, dùng hồ sơ Codex ban đầu và giữ nguyên tài khoản mặc định của thư mục. Gõ `/status` để kiểm tra tài khoản đang đăng nhập.

![Cửa sổ Resume Codex hiển thị hai hội thoại thuộc hai thư mục và hồ sơ khác nhau](docs/images/resume.png)

**Lịch sử được lấy từ đâu?** AgentDock đọc các phiên tương tác chưa đưa vào kho lưu trữ trong thư mục Codex mặc định của hệ thống và các hồ sơ bạn đã thêm. Hội thoại từ Orca hoặc terminal khác chỉ xuất hiện nếu Codex đã lưu vào một trong các thư mục đó. AgentDock không thể khôi phục hội thoại đã xóa hoặc đọc lịch sử riêng của ứng dụng khác. Nếu CLI mở danh sách riêng, nhấn nút **Resume** để xem chung các hồ sơ.

## Chạy hai dự án song song

Giữ phiên đầu tiên mở. Nhấn **Folder**, thêm dự án thứ hai rồi khởi chạy agent trong thư mục đó. Nhấn vào tên phiên ở thanh bên để chuyển qua lại. Cả hai terminal vẫn chạy, kể cả khi hai dự án dùng hai tài khoản Codex khác nhau.

Bản 2.14.2 cũng sửa lỗi tab đang chạy có thể biến mất khỏi thanh bên khi Git và Windows dùng dấu phân cách đường dẫn hoặc kiểu viết hoa khác nhau.

**Đóng terminal hoặc thoát AgentDock sẽ dừng các tiến trình tương ứng.** Resume giúp bạn tiếp tục hội thoại đã lưu. Nếu một lệnh bị gián đoạn, bạn cần chạy lại lệnh đó.

## Gán tài khoản Codex theo thư mục

Ví dụ, bạn có thể dùng tài khoản **Studio** cho hai dự án công việc `atlas-web` và `orbit-api`, còn **Personal** cho dự án cá nhân `pocket-notes`. AgentDock ghi nhớ lựa chọn cho từng thư mục.

1. Vào **Settings → Accounts → Add account**. Đặt tên, chọn màu, nhấn **Sign in with ChatGPT** rồi đăng nhập trên trình duyệt. Kiểm tra lại email trên thẻ tài khoản.
2. Nhấn **Choose folder…**, chọn `atlas-web` rồi nhấn **Use Studio for this folder**. Lặp lại cho những thư mục khác. Bạn có thể chọn sẵn mô hình và mức suy luận trong **Launch defaults**.
3. Mở **terminal mới** trong thư mục đó. Trong Codex, gõ `/status` để kiểm tra tài khoản. Khi muốn đổi, nhấn vào tên tài khoản ở thanh bên hoặc nhấp chuột phải vào nhánh Git rồi chọn **Change Codex account**.

![Màn hình Accounts với Studio được gán cho atlas-web, hai hạn mức trên mỗi tài khoản và cảnh báo sắp hết hạn mức của Personal](docs/images/accounts.png)

**Đọc hạn mức.** Trong ảnh, Personal còn 14% hạn mức 5 giờ và 82% hạn mức tuần. Thanh bên hiển thị số nhỏ hơn, tức 14%. Nhấn **Refresh quota** để xem số liệu mới. Các hồ sơ đăng nhập cùng một tài khoản ChatGPT dùng chung hạn mức. AgentDock không tự chuyển tài khoản.

**Khi nào tài khoản mới có hiệu lực?** Terminal mới ưu tiên quy tắc của thư mục gần nhất. Phiên đang mở vẫn giữ tài khoản ban đầu, kể cả khi bạn dùng `cd` để chuyển thư mục. Nếu tạo worktree bên ngoài cây thư mục đã gán, hãy chọn tài khoản riêng cho worktree đó.

[Xem thêm cách thiết lập, lưu trữ và xử lý lỗi tài khoản bằng tiếng Anh](docs/operations/codex-accounts.md)

## Phím tắt trên Windows

| Thao tác | Phím tắt |
| --- | --- |
| Chia thành hai khung trái và phải | `Ctrl+Shift+D` |
| Chia thành hai khung trên và dưới | `Ctrl+Alt+Shift+D` |
| Phóng to hoặc khôi phục khung đang chọn | `Ctrl+Shift+Enter` |
| Mở hoặc đóng Explorer | `Ctrl+Shift+B` |
| Tăng, giảm hoặc đặt lại cỡ chữ | `Ctrl+=` · `Ctrl+-` · `Ctrl+0` |

## Quyền riêng tư và cập nhật

- **Quyền thực thi.** Khi cài mới, AgentDock dùng cơ chế xác nhận và giới hạn truy cập mặc định của từng CLI. Các cấu hình và phiên đã lưu được giữ nguyên. Kiểm tra **Settings → Agents** trước khi cấp thêm quyền.
- **Hồ sơ trên máy.** Mỗi hồ sơ thêm vào có `CODEX_HOME` riêng trong `%APPDATA%\AgentDock Terminal\codex-profiles`. Hãy giữ kín thư mục này. Tiến trình chạy dưới cùng người dùng Windows vẫn có thể đọc các hồ sơ khác.
- **Kết nối mạng và cập nhật.** AgentDock không gửi thống kê sử dụng hay báo cáo sự cố cho tác giả dự án gốc. Các CLI và tính năng trực tuyến vẫn kết nối với dịch vụ tương ứng. Bạn chủ động tải bản cập nhật tại [Releases](https://github.com/duogbachdev/AgentDock/releases).

## Tự biên dịch từ mã nguồn

Trên Windows x64, cài Git, Node.js 22 hoặc 24 và npm, sau đó chạy các lệnh sau trong PowerShell.

```powershell
git clone https://github.com/duogbachdev/AgentDock.git
cd AgentDock
npm ci
npm run build:windows
```

Bộ cài và thư mục ứng dụng đã giải nén nằm trong `dist-electron-app/`. Quá trình này không tự đăng bản phát hành. Xem [hướng dẫn build trên Windows bằng tiếng Anh](docs/operations/agentdock-windows.md) dành cho AgentDock. Các tài liệu Deck cũ mô tả dự án gốc.

## Hỗ trợ và ghi công

Khi [báo lỗi](https://github.com/duogbachdev/AgentDock/issues/new), hãy ghi rõ phiên bản Windows, AgentDock, CLI và các bước tái hiện. Che email, đường dẫn riêng tư, nội dung terminal và thông tin bí mật. Tuyệt đối không đính kèm thư mục hồ sơ hoặc tệp `auth.json`.

AgentDock là bản tùy biến độc lập cho Windows, phát triển từ [SpaceVibe Deck 2.13.0](https://github.com/mxrsv/spacevibe-deck/tree/45b7d4d2) của mxrsv và phát hành theo [giấy phép MIT](LICENSE). Dự án hoạt động độc lập với OpenAI và nhóm duy trì Deck.
