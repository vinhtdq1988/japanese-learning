# Nghiệm thu lần tải đầu

Kiểm tra Chrome trên bản Web release `working-tree-c96e7722539d` cùng origin qua nginx HTTPS. Dữ liệu gồm tài khoản và kế hoạch tổng hợp.

| Ca | Bằng chứng | Kết quả |
|---|---|---|
| Đăng nhập trực tiếp | Biểu mẫu trên `/login` có trường nhập dùng được. | Đạt |
| Khách mở liên kết bảo vệ | `/progress` chuyển sang đăng nhập, giữ đích và chưa gửi yêu cầu tiến độ cá nhân. | Đạt |
| Người học mở liên kết hợp lệ | Phiên hợp lệ mở thẳng Tiến độ qua lúc đọc phiên. | Đạt |
| Người học mở liên kết bị giới hạn | `/admin/users` về Hôm nay và không gọi API quản trị. | Đạt |
| Tài khoản chờ xóa | Chuyển đến khôi phục tài khoản và không yêu cầu kế hoạch cá nhân. | Đạt |
| Phiên hết hạn | Access token đã hết hạn và refresh token đã bị thu hồi. Trình duyệt trở lại đăng nhập, giữ đích Hôm nay. | Đạt |
| Kế hoạch rỗng | Hôm nay thông báo rõ kế hoạch không có bài. | Đạt |
| Mở đúng bài | Bấm Bắt đầu từ kế hoạch thật và xác nhận cả mã mục lẫn tiêu đề bài trên màn hình bài học. | Đạt |
| Kế hoạch bị lỗi rồi thử lại | Giữ yêu cầu để kiểm tra trạng thái tải, tạo lỗi mạng, nhìn thấy thông báo và bấm Thử lại để phục hồi đúng kế hoạch. | Đạt |
| Mất mạng trước bootstrap | Mở lại sau khi nối mạng hiện trang giới thiệu. | Đạt |
| Tài nguyên và phông | skwasm, mã WebAssembly và phông WOFF2 tải cùng origin. Chữ Nhật hiển thị đúng. | Đạt |
| Cập nhật bản | Giữ bộ nhớ đệm của bản CanvasKit, đổi sang bản mới và mở Tiến độ với URL gói WebAssembly có định danh nội dung. | Đạt |

## Yêu cầu và tiêu chí thành công

Bản tối ưu working-tree-c96e7722539d được đối chiếu với revision 6df2b0141823781179f7b112240549dfeb01f963 trên nginx HTTPS cục bộ. Nhóm đo sử dụng fixture tổng hợp và cùng ngày học.

| Tiêu chí | Bằng chứng | Kết quả |
|---|---|---|
| FR-001 | Hai CTA trên trang giới thiệu dẫn đến biểu mẫu và liên kết đăng nhập trực tiếp dùng được. | Đạt |
| FR-002 | Bắt đầu đúng bài từ kế hoạch của fixture; kế hoạch rỗng hiển thị rõ. | Đạt |
| FR-003 | Kiểm tra phiên hết hạn, tài khoản chờ xóa, liên kết sâu và quyền truy cập. | Đạt |
| FR-004 | Giữ yêu cầu kế hoạch trong lúc đang tải, tạo lỗi, bấm thử lại và kiểm tra kết quả. Mở lại sau khi có mạng. | Đạt |
| FR-005 | Hai bản có tối thiểu 30 lượt cho từng luồng, có cấu hình, kết quả và cách tính p75. | Đạt |
| SC-001 | p75 khách giảm 30,46%. | Đạt |
| SC-002 | p75 người học giảm 31,93%. | Đạt |
| SC-003 | Tỷ lệ thành công khách 100%, người học 100%. | Đạt |
| SC-004 | Tất cả trường hợp biên của bản release kết hợp. | Đạt |

Chi tiết tại [đo khách](guest-measurements.md), [đo người học](learner-measurements.md) và [hồi quy phát hành](release-regressions.md).
