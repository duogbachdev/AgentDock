# AgentDock 2.17.0 cho Windows x64

## Cập nhật từ ứng dụng

Thoát hẳn bản cũ rồi chạy bộ cài EXE. Người dùng 2.15.0 cần nâng cấp thủ công lần này. Từ 2.16.0, bản cài kiểm tra bản ổn định công khai trên [GitHub của AgentDock](https://github.com/duogbachdev/AgentDock/releases) khi khởi động và mỗi 6 giờ. Chỉ phiên bản cao hơn được đề xuất. Trong **Cài đặt → Giao diện**, có thể tắt tự kiểm tra và thông báo cập nhật riêng biệt.

1. Bấm biểu tượng chuông trên thanh công cụ hoặc mở **Cài đặt → Giới thiệu → Kiểm tra**.
2. Bấm **Tải bản mới** để tải ngay trong ứng dụng. Xem phần trăm tải. Nếu mạng bị ngắt, bấm tải lại.
3. Lưu công việc, chọn **Cài và mở lại**. Xem số terminal sẽ dừng trên mọi cửa sổ. **Để sau** giữ nguyên phiên. Tệp chưa lưu trong trình chỉnh sửa tích hợp sẽ chặn cài đặt. Tác vụ đang chạy sẽ dừng khi bạn xác nhận. Mở lại hội thoại đã lưu bằng Resume.
4. Bản ZIP giữ cách nâng cấp thủ công. Chọn **Xem bản tải** và giải nén bản mới vào thư mục trống. Bản portable không tự biến thành bản cài đặt.

Chuông ghi nhận tác vụ hoàn thành, yêu cầu xác nhận, lỗi, hạn mức và phiên bản mới. Nhấn thông báo để mở đúng pane còn hoạt động, trang tài khoản hoặc phần giới thiệu. Có thể lọc chưa đọc, đánh dấu đã đọc, xóa hết. Tối đa 100 mục mỗi cửa sổ, chỉ giữ trong bộ nhớ. Các cảnh báo hạn mức phụ thuộc tùy chọn cảnh báo và dữ liệu CLI.

Trong **Cài đặt → Giới thiệu**, AgentDock 2.17.0 kiểm tra chữ ký Windows của chính tệp ứng dụng đang chạy. Kết quả có thể là hợp lệ, chưa ký, không hợp lệ hoặc không thể xác minh. Chữ ký của bản cập nhật được kiểm tra riêng.

## Đăng ký SignPath Foundation

**Cần làm rõ điều kiện fork trước.** [Quy định của SignPath](https://signpath.org/terms) yêu cầu dự án sửa đổi mã nguồn bên thứ ba công khai quan hệ fork, dùng nhánh phát hành từ nguồn thường được ký và đáp ứng yêu cầu kiểm duyệt. [Deck 2.13.0](https://github.com/mxrsv/spacevibe-deck/releases/tag/v2.13.0) ghi rõ bộ cài Windows chưa ký. GitHub hiện xem AgentDock là kho độc lập. Hãy nêu cả hai điều này khi gửi hồ sơ. Có khả năng dự án chưa đủ điều kiện. Đừng khai đây là ứng dụng hoàn toàn viết từ đầu.

1. Bật xác thực đa yếu tố cho tất cả thành viên GitHub và SignPath. Xác định ai được sửa mã, duyệt thay đổi và phê duyệt mỗi lần ký. Kiểm tra giấy phép của các thành phần đi kèm.
2. Chuẩn bị trang **Code signing policy** liên kết từ trang chủ và trang tải, ghi các vai trò, cách duyệt bản build, chính sách quyền riêng tư và các dịch vụ bên thứ ba. Nêu rõ kiểm tra phiên bản GitHub mặc định, cách tắt, các CLI và dịch vụ đăng nhập. Sau khi được duyệt, thêm thông tin ghi công và liên kết SignPath đúng mẫu của họ. Không ghi đã được tài trợ trước khi được xác nhận.
3. Mở [đơn đăng ký miễn phí](https://signpath.org/apply.html). Dùng email chủ dự án và các thông tin bên dưới. Không gửi mật khẩu, khóa cập nhật hay token trong biểu mẫu.

| Mục | Nội dung |
| --- | --- |
| Project | AgentDock |
| Website | https://agentdock.duogbach.tech/ |
| Repository | https://github.com/duogbachdev/AgentDock |
| Releases | https://github.com/duogbachdev/AgentDock/releases |
| License | MIT, giữ bản quyền upstream |
| Platform | Windows x64, Electron, NSIS, GitHub Actions |

Gợi ý mô tả kèm câu hỏi về điều kiện tham gia

> AgentDock is an MIT-licensed Windows workspace for coding CLIs with per-project Codex profiles, local session search, quota monitoring and English/Vietnamese localization. It is based on SpaceVibe Deck 2.13.0 (mxrsv/spacevibe-deck, commit 45b7d4d2). Our repository is an independent import and upstream distributes an unsigned Windows installer. Can this project qualify under your modified upstream software rules? We intend to sign our application executable and NSIS installer from GitHub Actions with manual approval, excluding third-party binaries from individual signing.

4. Sau khi được duyệt, theo [hướng dẫn GitHub của SignPath](https://docs.signpath.io/trusted-build-systems/github), kết nối kho với Trusted Build System và cho phép quy trình Windows trên nhánh main và các tag phiên bản được bảo vệ. Dùng [app.xml](../../.github/signpath/app.xml) và [setup.xml](../../.github/signpath/setup.xml) làm cấu hình tương ứng. Quy trình truyền tham số version, ví dụ 2.17.0. Thiết lập phê duyệt thủ công. Tạo hai cấu hình artifact dạng ZIP, mỗi ZIP chứa một tệp ở thư mục gốc. Cấu hình ứng dụng nhắm AgentDock.exe, cấu hình bộ cài nhắm AgentDock-*-win-x64-setup.exe. Kiểm tra metadata ProductName và ProductVersion theo điều kiện SignPath. Chỉ ký các tệp của dự án.
5. Trong GitHub → Settings → Secrets and variables → Actions, tạo secret SIGNPATH_API_TOKEN chỉ có quyền gửi yêu cầu ký. Đặt các giá trị do SignPath cấp vào Variables theo bảng dưới đây. Không đưa token vào mã nguồn hoặc ảnh chụp.

| Variable | Giá trị |
| --- | --- |
| SIGNPATH_ORGANIZATION_ID | ID tổ chức SignPath |
| SIGNPATH_PROJECT_SLUG | Slug dự án |
| SIGNPATH_POLICY_SLUG | Slug chính sách ký bản phát hành |
| SIGNPATH_APP_CONFIG | Slug cấu hình ký ứng dụng |
| SIGNPATH_SETUP_CONFIG | Slug cấu hình ký bộ cài |

6. Giữ `SIGNPATH_ENABLED` và `SIGNPATH_REQUIRED` trống khi chưa có quyền ký. Sau khi cấu hình, chạy **AgentDock Windows** trên main, chỉ chọn **signpath** để thử hai lượt duyệt, mỗi lượt chờ tối đa 30 phút. Đặt `SIGNPATH_ENABLED=true` để tự gửi cả hai yêu cầu cho bản nháp. Đặt `SIGNPATH_REQUIRED=true` để luôn yêu cầu ký khi tạo bản nháp và chặn bản chưa ký trong quy trình công bố. Nếu đã yêu cầu ký mà gặp lỗi, quy trình dừng. Windows SmartScreen vẫn có thể cảnh báo.

## Phát hành từ máy của chủ dự án

Bảo vệ main và tag `v*` trên GitHub. Đẩy commit tăng phiên bản và lockfile lên main trước. Khi đẩy tag khớp phiên bản, ví dụ `v2.17.0`, **AgentDock Windows** sẽ kiểm thử, build, tạo ghi chú từ các commit và chuẩn bị bản nháp. Có thể chạy thủ công trên main với **draft**. Không tạo hai bản nháp cho cùng phiên bản.

**Khóa xác thực cập nhật riêng biệt với chứng thư Windows.** Tệp %LOCALAPPDATA%\AgentDockRelease\update-key.dpapi được Windows DPAPI bảo vệ theo tài khoản trên máy tạo khóa. Khóa công khai nằm trong electron/updater/agentdock-public.json. Không chia sẻ khóa riêng, không commit, không đưa lên GitHub Actions. Giữ bản sao lưu an toàn của hồ sơ Windows có khả năng khôi phục DPAPI. Chỉ sao chép tệp .dpapi sang máy khác thường không đủ. Mất khóa sẽ phải phát hành bản cài chuyển khóa thủ công. Không chạy lại lệnh init cho dự án đang phát hành.

1. Tăng version và lockfile, kiểm tra mã nguồn, build và thử trên Windows. Dùng đúng checkout của commit đã build. Nếu dùng Actions, tải artifact đã kiểm tra từ lần chạy tương ứng, giải nén vào dist-electron-app/review. Đối chiếu mã SHA-256 với bản nháp GitHub và kiểm tra tệp thực tế trước khi ký. Luôn dùng đúng EXE sau bước ký SignPath cuối cùng.
2. Trên máy tạo khóa, chạy lệnh sau ở thư mục dự án, chỉ cho bản build đã được duyệt.

```powershell
node scripts/authorize-windows.mjs sign dist-electron-app/review
```

3. Đính kèm latest.yml vừa tạo vào **cùng bản nháp** với bộ cài EXE, blockmap tương ứng, ZIP và SHA256SUMS.txt. Tệp latest.yml có chữ ký Ed25519 ràng buộc đúng version, nền tảng, tên tệp, kích thước và SHA-512 bộ cài. Không dùng tệp của lần build khác, không chỉnh sửa bộ cài sau khi ký. Bản build cục bộ 2.17.0 đã kèm tệp này.
4. Kiểm tra ghi chú phát hành và tag, rồi vào **Actions → AgentDock Windows publication → Run workflow** trên main. Nhập tag và chọn **publish-draft**. Quy trình kiểm tra năm tệp, gồm chữ ký Windows của bộ cài và ứng dụng trong ZIP, SHA-256 và chữ ký của `latest.yml`, trước khi công bố. Bấm trực tiếp Publish trên trang GitHub sẽ bỏ qua bước chặn trước khi công bố.
5. Sau khi công bố, quy trình cập nhật link, SHA-256, phiên bản, thông báo ký số và thông tin có cấu trúc trên cả hai trang tiếng Anh và tiếng Việt. Nếu cần thử lại, chọn **sync-pages** với tag mới nhất. Quy trình này không phát hành lại. Giữ GitHub Pages ở thư mục gốc nhánh gh-pages và cấp cho workflow quyền ghi Contents và Pages.

Không sửa tệp của phiên bản đã công bố. Nếu build lại trên Actions, hãy tạo lại `latest.yml` từ đúng bộ cài của lần chạy đó.
