# Hợp đồng điều hướng và hành vi giao diện

URL giữ dạng `/#/<route>` như bản Flutter đang dùng. Bảng mô tả route bên trong fragment. Trang giới thiệu cũng truy cập qua URL gốc `/`. [Điều hướng Flutter](../../../client/lib/router.dart) · [Danh sách route](../../../client/lib/router_paths.dart)

| Route | Ai có thể vào | Hành vi chính | Yêu cầu |
| --- | --- | --- | --- |
| `/`, `/trial`, `/trial/lesson`, `/trial/finished` | Khách và phiên đã xác nhận theo điều hướng hiện có | Đi đến các lựa chọn bắt đầu, làm bài mẫu, phản hồi theo câu và kết quả mẫu | FR-001 |
| `/trial/placement`, `/trial/account-required?feature=…` | Khách | Làm xếp lớp dùng thử và xem kết quả. Hiển thị đường dẫn đăng ký hoặc đăng nhập khi chọn tính năng cần tài khoản | FR-001 |
| `/login?from=…`, `/register?from=…` | Khách | Xác thực hoặc đăng ký. Tiếp tục tới đích hợp lệ sau các bước bắt buộc của tài khoản | FR-001, FR-002 |
| `/forgot-password`, `/reset-password?token=…` | URL đặt lại được mở trực tiếp | Tiếp nhận email, kiểm tra mật khẩu mới và xử lý token qua API. Sau khi sử dụng, điều hướng loại token khỏi URL hiện tại | FR-001, FR-002 |
| `/restore-account` | Tài khoản đang chờ xóa có phiên phù hợp | Khôi phục hoặc đăng xuất. Chỉ hiển thị dữ liệu học sau khi refresh và xác minh phiên được khôi phục | FR-001, FR-002, FR-006 |
| `/onboarding`, `/placement` | Người học cá nhân có phiên | Tiếp tục nháp, chọn làm hoặc bỏ qua xếp lớp, chọn dùng kết quả đã lưu nếu có và mở kế hoạch Hôm nay khi hoàn tất | FR-003 |
| `/today`, `/lesson?item=…` | Người học cá nhân có phiên hợp lệ và đủ quyền | Bắt đầu hoặc tiếp tục bài học hay gói ôn. Xem phản hồi và tóm tắt khi hoàn thành. Nếu mục đã hoàn thành, dùng kết quả do API trả | FR-002, FR-003, FR-004 |
| `/path`, `/path/adjust`, `/progress` | Người học cá nhân có phiên hợp lệ | Xem lộ trình, tiến độ, trạng thái hoàn thành. Điều chỉnh mục tiêu, thời gian, kỹ năng, thành thạo, tạm dừng và tạo lại | FR-003, FR-004 |
| `/profile` | Tài khoản có phiên và hồ sơ hợp lệ | Đổi ngôn ngữ, tên hiển thị, email, mật khẩu, tùy chọn cá nhân sẵn có, yêu cầu xóa tài khoản hoặc đăng xuất | FR-004, FR-006 |

## Quy tắc điều hướng và trạng thái

1. Khi mở URL gốc hoặc liên kết bảo vệ, giải quyết phiên trước khi chọn đích. URL gốc đưa khách đến trang giới thiệu và người học có lộ trình cá nhân đến Hôm nay. Tài khoản chờ xóa được đưa đến trang khôi phục. Khách mở nội dung bảo vệ được đưa đến đăng nhập kèm `from`. Người học cá nhân chưa xong thiết lập được đưa đến onboarding và giữ đích hợp lệ để dùng sau khi hoàn tất.
2. `from` chỉ hợp lệ khi là đường dẫn nội bộ thuộc các route bảo vệ trong bảng và phù hợp với quyền người dùng. Giữ query cần thiết như `item`. Trường hợp tham số hoặc route không hợp lệ hiển thị trạng thái phù hợp và có đường quay lại trang dùng được. Liên kết đã hết hạn do API báo được xử lý ngay tại luồng liên quan.
3. Khi người dùng rời phiên hoặc chuyển tài khoản, các trạng thái ở trang cũ bị hủy và dữ liệu riêng tư chỉ được truy cập qua phiên đã xác minh. Kiểm tra cả điều hướng quay lại và phản hồi đến trễ. Tài khoản có nguồn học lớp nhận thông báo phạm vi khi mở khu vực học cá nhân.
4. Với màn hình tải dữ liệu, phân biệt đang tải, trống, kết quả và lỗi. Có thao tác thử lại tại màn hình nếu tải lỗi có thể phục hồi. Thao tác nộp đang chờ phản hồi có trạng thái riêng. (FR-011)
5. Dùng tên, thứ tự bước và nội dung trực tuyến của bản dựng tham chiếu trong phạm vi hai câu chuyện. Đổi giữa `vi` và `en` qua hồ sơ. Phản hồi và nội dung tiếng Nhật lấy theo hợp đồng của từng loại bài.

[Đặc tả và tiêu chí nghiệm thu](../spec.md) · [Hợp đồng REST](rest-api.md)
