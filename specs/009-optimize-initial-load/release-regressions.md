# Hồi quy bản Web release

- `flutter analyze --no-pub` hoàn tất với 0 vấn đề.
- `flutter test --no-pub` đạt 552 kiểm thử. Bộ kiểm thử bao gồm chia sẻ lượt đọc hồ sơ, làm mới hồ sơ, giữ đích qua splash, cách ly khi đổi tài khoản, lỗi/thử lại và thông báo lớp hoặc giới hạn phạm vi.
- Kịch bản `us2_lesson_test.dart` chạy qua bộ kiểm thử Flutter trên máy đo và đạt. Bộ chạy báo thiếu plugin integration_test. Ca Chrome riêng trên bản release xác nhận mở đúng bài thật, gồm mã mục và tiêu đề.
- `vitest run tests/unit/web-csp.test.ts` đạt 6 kiểm thử.
- Chrome tải skwasm, gói WebAssembly và phông biến thiên WOFF2 qua cùng origin. Đã kiểm tra trực quan 体 首 顔 và て trên kế hoạch. Console không ghi vi phạm CSP. Yêu cầu mặc định `/favicon.ico` trả 404 ở cả hai bản.
- Kiểm tra cập nhật với bộ nhớ đệm còn nguyên. Mở CanvasKit trước, đổi bản tại cùng hostname rồi mở liên kết sâu đến Tiến độ. Chrome tải gói `main.dart.wasm` và `main.dart.mjs` có định danh nội dung của bản mới.
- Chi tiết về 12 ca Chrome của bản release ở [bảng nghiệm thu](acceptance.md).
