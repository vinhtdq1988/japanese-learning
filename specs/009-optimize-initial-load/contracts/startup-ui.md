# Hợp đồng UI lần tải đầu

| Đầu vào | Kết quả quan sát được |
|---|---|
| Khách mở địa chỉ gốc | Trang giới thiệu hiển thị tiêu đề, cả hai nút đăng nhập và đăng ký nhìn thấy được, bật và dẫn đúng đến biểu mẫu. |
| Khách mở trực tiếp đăng nhập | Biểu mẫu đăng nhập hiển thị, trường nhập dùng được. |
| Người học có phiên hợp lệ mở địa chỉ gốc và có bài hôm nay | Kế hoạch đúng cho phiên và ngày hiện tại hiển thị, nút bắt đầu hoặc tiếp tục của bài đã chọn dẫn đến bài. |
| Người học có phiên hợp lệ và kế hoạch rỗng | Hôm nay hiển thị rõ trạng thái không có bài. |
| Phiên hết hạn, chờ xóa hoặc liên kết sâu | Dùng quy tắc khôi phục phiên, đăng nhập, khôi phục tài khoản và phân quyền hiện hành. Khôi phục đích hợp lệ qua lúc đọc phiên. Dữ liệu cá nhân chỉ hiển thị sau khi được cấp quyền. |
| Lỗi tải sau khi mở ứng dụng | Có trạng thái đang tải khi chờ. Khi lỗi, giữ ngữ cảnh đích, hiển thị lỗi và thao tác thử lại. Khi mất mạng trước bootstrap, mở lại sau khi có mạng để khôi phục. |

**Điểm kết thúc đo** — Khung hình đầu tiên đáp ứng đủ nội dung và điều kiện thao tác của luồng. Xác nhận hành động bằng thao tác thật, ghi nhận thời gian ở mốc sẵn sàng trước khi thao tác. Nếu thao tác thất bại, phân loại lượt là thất bại. Loading, lỗi và màn hình sai không thỏa hợp đồng.

**Giao tiếp backend** — Tải kế hoạch qua hợp đồng REST hiện hành, cùng origin và với phiên hợp lệ. Không đưa dữ liệu cá nhân vào HTML bootstrap hoặc cache dùng chung.
