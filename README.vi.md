<p align="center">
  <img src=".github/assets/icon.svg" width="76" height="76" alt="AgentDock" />
</p>
<h1 align="center">AgentDock</h1>
<p align="center">
  <a href="README.md">English</a> · <strong>Tiếng Việt</strong>
</p>
<p align="center">
  Chạy Codex và Claude Code song song trên Windows.<br />Gán tài khoản theo dự án, theo dõi hạn mức và giữ terminal chạy khi đóng cửa sổ.
</p>
<p align="center">
  <strong><a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.18.0/AgentDock-2.18.0-win-x64-setup.exe">Tải bộ cài Windows x64</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/download/v2.18.0/AgentDock-2.18.0-win-x64-portable.zip">Bản ZIP di động</a>
  &nbsp; · &nbsp; <a href="https://github.com/duogbachdev/AgentDock/releases/tag/v2.18.0">v2.18.0</a>
  &nbsp; · &nbsp; <a href="https://agentdock.duogbach.tech/vi/">Trang giới thiệu</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT</a>
</p>

[Bắt đầu](#bắt-đầu-sử-dụng) · [Cập nhật trong ứng dụng](#cập-nhật-trong-ứng-dụng) · [Tài khoản và hạn mức](#so-sánh-tài-khoản-codex) · [Tiếp tục hội thoại](#tìm-lại-hội-thoại)

## Có gì mới trong 2.18.0?

**Chuyển nhanh giữa các terminal đang mở.** Ví dụ, khi Codex đang sửa giao diện trong `atlas-web`, bạn có thể chuyển sang xem kết quả kiểm thử trong `orbit-api` mà vẫn giữ phiên đầu chạy.

1. Khi đã mở một terminal, nhấn **kính lúp** cạnh chuông thông báo.
2. Nhập tên dự án, đường dẫn, tên thẻ hoặc agent. Có thể gõ `du an` để tìm `Dự án`. Bật **Chỉ hiện phiên cần xem** để lọc theo trạng thái.
3. Dùng **↑ ↓** rồi nhấn **Enter** hoặc bấm vào kết quả để đến đúng ô terminal. Nhấn **Esc** để đóng danh sách.

![Hộp Chuyển terminal của AgentDock 2.18.0 với ba dự án đang mở và mục orbit-api được chọn](docs/images/2.18.0/switch-vi.png)

**Giao diện gọn hơn.** Chọn thư mục và mở Claude Code, Codex hoặc Terminal trong cùng một khung. Thanh bên đánh dấu phiên hiện tại bằng vạch xanh. Để mở lại hội thoại Codex đã lưu, chọn biểu tượng đồng hồ cạnh tài khoản hoặc **Tiếp tục** ở màn hình bắt đầu.

![Màn hình bắt đầu của AgentDock với thư mục atlas-web, hạn mức mẫu và ba lựa chọn khởi chạy](docs/images/2.18.0/launcher-vi.png)

**Cập nhật từ bản đã cài 2.16 hoặc 2.17** qua **Cài đặt → Giới thiệu → Kiểm tra**. Lưu công việc trước khi cài. Với bản 2.15 trở về trước, thoát hẳn từ khay hệ thống và chạy bộ cài. Với bản di động, giải nén ZIP mới vào thư mục trống.

## Xem AgentDock trong 32 giây

[![Chuyển dự án, so sánh hạn mức Codex và tìm lại hội thoại trong AgentDock](docs/images/2.17.0/demo-vi.gif)](https://agentdock.duogbach.tech/vi/#demo)

**[Xem video tiếng Việt theo từng tính năng](https://agentdock.duogbach.tech/vi/#demo)** · [Mở MP4](https://agentdock.duogbach.tech/assets/agentdock-demo-vi.mp4)

Video dùng giao diện 2.17.0 và dữ liệu mẫu. Xem cách gán tài khoản Codex cho từng thư mục ở **0:11** và giữ phiên chạy khi đóng cửa sổ ở **0:24**.

## Trung tâm thông báo

Nhấn **biểu tượng chuông** trên thanh công cụ để biết phiên nào đã hoàn thành, đang cần bạn xác nhận hoặc gặp lỗi. Chọn thông báo để quay lại đúng terminal còn mở. Cảnh báo hạn mức đưa bạn đến trang **Tài khoản**.

![Trung tâm thông báo với cảnh báo hạn mức Codex và nút Cài và mở lại.](docs/images/2.16.0/notifications-vi.png)

*Ảnh chụp AgentDock 2.16.0 dùng dữ liệu mẫu. Phiên bản 2.16.1 trong ảnh chỉ minh họa quy trình cập nhật.*

Lọc **Chưa đọc**, đánh dấu từng mục hoặc chọn **Đọc tất cả**. Mỗi cửa sổ giữ tối đa 100 thông báo trong bộ nhớ. Danh sách mất khi bạn thoát hẳn ứng dụng.

## Cập nhật trong ứng dụng

| Bước | Thao tác |
| --- | --- |
| Kiểm tra | Bản cài kiểm tra bản phát hành ổn định trên GitHub khi mở ứng dụng và mỗi 6 giờ. Để kiểm tra ngay, vào **Cài đặt → Giới thiệu → Kiểm tra**. |
| Tải | Bấm **Tải bản mới** và theo dõi tiến trình. Bạn có thể tiếp tục làm việc trong khi tải. |
| Cài đặt | Lưu tệp, chờ tác vụ quan trọng kết thúc và chọn **Cài và mở lại**. Hộp thoại cho biết số terminal sẽ dừng. Chọn **Để sau** để giữ phiên đang chạy. |

AgentDock chặn cài đặt nếu còn tệp chưa lưu trong trình chỉnh sửa tích hợp. Bạn có thể tắt riêng **Tự kiểm tra cập nhật** và **Thông báo cập nhật** trong **Cài đặt → Giao diện**.

## Bắt đầu sử dụng

**Bản Windows chưa được ký số.** Hãy tải từ kho mã này và kiểm tra mã SHA-256 trước khi mở tệp.

<details>
<summary>Kiểm tra tệp tải về bằng PowerShell</summary>

Mở PowerShell tại thư mục tải về, chạy lệnh tương ứng và đối chiếu kết quả với đúng tên tệp trong [SHA256SUMS.txt](https://github.com/duogbachdev/AgentDock/releases/download/v2.18.0/SHA256SUMS.txt).

```powershell
Get-FileHash .\AgentDock-2.18.0-win-x64-setup.exe -Algorithm SHA256
Get-FileHash .\AgentDock-2.18.0-win-x64-portable.zip -Algorithm SHA256
```

</details>

1. **Cài AgentDock.** Chạy bộ cài Windows x64 hoặc giải nén toàn bộ ZIP rồi mở `AgentDock.exe`. Khi nâng cấp, hãy hoàn tất công việc đang chạy và thoát hẳn phiên bản cũ.
2. **Chọn ngôn ngữ và công cụ.** Trình thiết lập kiểm tra [Codex CLI](https://developers.openai.com/codex/cli/), [Claude Code](https://code.claude.com/docs/en/setup) và [Git](https://git-scm.com/download/win). Bạn chỉ cần cài riêng công cụ muốn dùng. Nếu AgentDock chưa nhận công cụ mới cài, hãy thoát từ khay hệ thống rồi mở lại.
3. **Bắt đầu tác vụ.** Ở màn hình **Tác vụ mới**, chọn **Mở thư mục…**, sao chép kho mã hoặc tạo Git worktree. Chọn thư mục bạn tin cậy, kiểm tra tài khoản rồi mở Codex, Claude Code hoặc Terminal.

![Trình thiết lập hiển thị ba công cụ đã tìm thấy và nút mở hướng dẫn cài đặt.](docs/images/2.16.0/tools-vi.png)

Lần đầu chạy, Codex có thể yêu cầu thiết lập [sandbox trên Windows](https://developers.openai.com/codex/windows/). Hãy thử yêu cầu *“Tìm lệnh chạy kiểm thử của dự án này. Giữ nguyên các tệp.”* Nhấn **Ctrl+Shift+D** để mở thêm một khung chạy kiểm thử. Dùng trình duyệt tệp để xem mã và thay đổi.

## Chạy nền trên Windows

Nhấn **Thư mục** để thêm dự án thứ hai rồi mở một trợ lý khác. Bạn có thể chuyển dự án từ thanh bên trong khi cả hai phiên tiếp tục chạy. Khi bật **Chạy nền**, nút X của cửa sổ cuối sẽ ẩn AgentDock xuống khay hệ thống Windows. Nhấp biểu tượng AgentDock để quay lại.

Để thoát hẳn, nhấp chuột phải vào biểu tượng rồi chọn **Thoát AgentDock**. Đóng terminal, thoát ứng dụng hoặc tắt máy sẽ dừng các lệnh tương ứng. Bạn có thể mở lại hội thoại đã lưu nhưng cần chạy lại lệnh bị gián đoạn.

![Cài đặt giao diện với ngôn ngữ, chạy nền, khởi động cùng Windows và thiết lập ban đầu.](docs/images/2.16.0/background-vi.png)

Vào **Cài đặt → Giao diện** để đổi ngôn ngữ, tắt chạy nền, bật khởi động cùng Windows hoặc mở lại trình thiết lập.

## So sánh tài khoản Codex

![Hạn mức của ba hồ sơ Codex và gợi ý dùng Studio cho dự án atlas-web.](docs/images/2.16.0/quota-vi.png)

1. Chọn **Cài đặt → Tài khoản → Thêm tài khoản**, đặt tên, chọn màu và đăng nhập ChatGPT trên trình duyệt.
2. Nhấn **Chọn thư mục…** rồi chọn dự án. AgentDock lấy tỷ lệ còn lại thấp nhất trong các khoảng hạn mức của mỗi hồ sơ đã kết nối để so sánh. Trong ảnh đầu trang, Studio còn 88% hạn mức 5 giờ và 72% hạn mức tuần. Mức dùng để so sánh là 72%.
3. Để chấp nhận gợi ý, chọn **Dùng tài khoản… → Xác nhận**. Bạn cũng có thể tự chọn hồ sơ. Mở **terminal mới** rồi gõ `/status` trong Codex để kiểm tra tài khoản.

Quy tắc của thư mục gần nhất được ưu tiên. Terminal đang mở giữ tài khoản cũ kể cả khi bạn dùng `cd`. Hãy gán riêng cho worktree nằm ngoài cây thư mục đó. Bạn có thể chọn mô hình và mức suy luận trong **Mặc định khởi chạy**.

Dấu gạch ngang cho biết chưa có dữ liệu mới. **Làm mới hạn mức** kiểm tra các hồ sơ đã thêm. Tài khoản mặc định của hệ thống được hiển thị riêng và không tham gia gợi ý. Các hồ sơ đăng nhập cùng một tài khoản dùng chung hạn mức. Hãy bật thông báo Windows để nhận cảnh báo. Ứng dụng báo đặt lại hạn mức khi nhận được số liệu mới xác nhận.

[Thiết lập, lưu trữ và xử lý lỗi tài khoản bằng tiếng Anh](docs/operations/codex-accounts.md)

## Tìm lại hội thoại

Nhấn **Tiếp tục** ở màn hình **Tác vụ mới** hoặc bên cạnh tài khoản đã gán. Trong Codex, bạn cũng có thể nhập `/resume` ở dòng trống rồi nhấn Enter.

- Tìm theo tiêu đề, thư mục, hồ sơ hoặc ID phiên. Bật **Tìm trong nội dung** để tìm cả tin nhắn của bạn và câu trả lời đã lưu.
- Dùng biểu tượng ghim, sao và bút để ghim, đánh dấu yêu thích hoặc đổi tên trên máy. Bật **Chỉ mục yêu thích** để lọc nhanh.
- Chọn kết quả để mở thẻ mới với thư mục và hồ sơ ban đầu. Tài khoản mặc định của thư mục vẫn giữ nguyên.

![Tiếp tục Codex với tìm kiếm nội dung, bốn hội thoại, một mục ghim và một mục yêu thích.](docs/images/2.16.0/history-vi.png)

AgentDock đọc các phiên Codex đã lưu và chưa đưa vào kho lưu trữ trong thư mục Codex hệ thống và các hồ sơ đã thêm. Hội thoại từ Orca hoặc terminal khác chỉ xuất hiện nếu được lưu ở đó. AgentDock không thể khôi phục hội thoại đã xóa hoặc đọc lịch sử riêng của ứng dụng khác. Dùng **Tiếp tục** nếu CLI mở danh sách riêng.

## Phím tắt trên Windows

| Thao tác | Phím tắt |
| --- | --- |
| Chia thành hai khung trái và phải | `Ctrl+Shift+D` |
| Chia thành hai khung trên và dưới | `Ctrl+Alt+Shift+D` |
| Phóng to hoặc khôi phục khung đang chọn | `Ctrl+Shift+Enter` |
| Mở hoặc đóng Explorer | `Ctrl+Shift+B` |
| Tăng, giảm hoặc đặt lại cỡ chữ | `Ctrl+=` · `Ctrl+-` · `Ctrl+0` |

## Quyền riêng tư và cập nhật

- **Quyền thực thi.** Khi cài mới, AgentDock dùng cơ chế xác nhận và giới hạn truy cập mặc định của từng CLI. Các cấu hình và phiên đã lưu được giữ nguyên. Kiểm tra **Cài đặt → Trợ lý** trước khi cấp thêm quyền.
- **Hồ sơ trên máy.** Mỗi hồ sơ thêm vào có `CODEX_HOME` riêng trong `%APPDATA%\AgentDock Terminal\codex-profiles`. Hãy giữ kín thư mục này. Tiến trình chạy dưới cùng người dùng Windows vẫn có thể đọc các hồ sơ khác.
- **Kết nối mạng.** AgentDock không gửi thống kê sử dụng hoặc báo cáo sự cố cho tác giả dự án gốc. Các CLI và tính năng trực tuyến kết nối với dịch vụ tương ứng. Bản cài kiểm tra [GitHub của AgentDock](https://github.com/duogbachdev/AgentDock/releases) theo tùy chọn của bạn. Ứng dụng chỉ tải và cài khi bạn yêu cầu.
- **Xác minh bản cập nhật.** Ứng dụng kiểm tra chữ ký Ed25519 của `latest.yml` và mã SHA-512 của bộ cài. Bản 2.18.0 chưa có chữ ký Windows Authenticode nên SmartScreen vẫn có thể cảnh báo. Với ZIP, tải bản mới rồi giải nén vào thư mục trống.

## Tự biên dịch từ mã nguồn

Trên Windows x64, cài Git, Node.js 22 hoặc 24 và npm, sau đó chạy các lệnh sau trong PowerShell.

```powershell
git clone https://github.com/duogbachdev/AgentDock.git
cd AgentDock
npm ci
npm run build:windows
```

Bộ cài và thư mục ứng dụng đã giải nén nằm trong `dist-electron-app/`. Quá trình này không tự đăng bản phát hành. Xem [hướng dẫn build trên Windows bằng tiếng Anh](docs/operations/agentdock-windows.md) dành cho AgentDock. Các tài liệu Deck cũ mô tả dự án gốc.

### Quy trình phát hành Windows

1. Khi đẩy tag phiên bản ổn định, [GitHub Actions](.github/workflows/windows.yml) chạy kiểm thử, đóng gói ứng dụng và tạo ghi chú từ các commit.
2. Khi bật SignPath, ứng dụng và bộ cài cần hai lượt phê duyệt riêng. Chế độ bắt buộc ký chặn bản chưa ký trong quy trình công bố.
3. Người duy trì xác thực bộ cài cuối cùng trên máy cá nhân. [Quy trình công bố](.github/workflows/publish-windows.yml) kiểm tra các tệp, phát hành khi được yêu cầu rồi đồng bộ link tải và mã SHA-256 trên cả hai trang ngôn ngữ.

[Hướng dẫn phát hành và cấu hình SignPath](docs/operations/windows-2.16.vi.md)

## Hỗ trợ và ghi công

Khi [báo lỗi](https://github.com/duogbachdev/AgentDock/issues/new), hãy ghi rõ phiên bản Windows, AgentDock, CLI và các bước tái hiện. Che email, đường dẫn riêng tư, nội dung terminal và thông tin bí mật. Tuyệt đối không đính kèm thư mục hồ sơ hoặc tệp `auth.json`.

AgentDock là bản tùy biến độc lập cho Windows, phát triển từ [SpaceVibe Deck 2.13.0](https://github.com/mxrsv/spacevibe-deck/tree/45b7d4d2) của mxrsv và phát hành theo [giấy phép MIT](LICENSE). Dự án hoạt động độc lập với OpenAI và nhóm duy trì Deck.
