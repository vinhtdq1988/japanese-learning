# Mô hình dữ liệu — 011-fix-frontend

Backend tiếp tục sở hữu kế hoạch, snapshot, kết quả và tiến độ trong PostgreSQL. Các trạng thái dưới đây mô tả phần React đọc hoặc giữ trong bộ nhớ. [Hợp đồng REST](contracts/rest-api.md)

| Thực thể | Trường và quan hệ | Quy tắc |
| --- | --- | --- |
| Kế hoạch ngày | `id`, `localDate`, `budgetMinutes`, `estimatedMinutes` và mảng `items` có thứ tự. `summary` tùy chọn là tổng hợp ngày. `suggestedExtra` tùy chọn gồm `id`, `title`, `estMinutes`. | Ngày và thời lượng theo server. Mảng rỗng là trạng thái trống. Mảng có ít nhất một mục và tất cả `completed` là ngày hoàn thành. |
| Mục học | `id`, `type` là `new_unit` hoặc `review_batch`, `status` là `pending`, `in_progress` hoặc `completed`, `title`, `estMinutes`, `itemCount` có thể là null, `masterableUnitId` tùy chọn. | Mục ưu tiên được suy ra từ thứ tự mảng ở mỗi lần tải thành công. ID đề xuất học thêm là ID đơn vị, tách khỏi mảng dùng để xác định mục chính. |
| Phiên học | `id`, `kind` là `new_unit`, `review` hoặc `extra`, `status` là `in_progress` hoặc `completed`, `title`, `items` tài liệu, `exercises` theo thứ tự snapshot và `answered` gồm `exerciseId`, `isCorrect`. | Phiên gắn với tài khoản. Phiên chính gắn với mục kế hoạch. Phiên học thêm dùng ID đơn vị ở yêu cầu mở phiên. Câu thiếu là câu đầu tiên theo `exercises` có ID chưa được xác nhận trong `answered`. Lượt sửa (`isRetry`) giữ cách tính điểm và lịch ôn hiện có. |
| Tóm tắt phiên | `correct`, `total`, `minutesSpent`, `dayCompleted`, `celebrations` tùy phản hồi. `celebrations` có `dayCompleted` và `achievements` với `code`, `name`, `description`. | Chỉ dùng tóm tắt sau xác nhận của API. `dayCompleted` trong tóm tắt phiên vẫn hiển thị theo dữ liệu server. Hành động tiếp theo dựa trên kế hoạch mới. |
| Kết quả vừa hoàn tất | Tóm tắt phiên, `sessionId`, ID tài khoản và `generation` của phiên xác thực đang hoạt động. | Tồn tại trong bộ nhớ, được chuyển một lần từ bài sang Hôm nay rồi giữ trong state của lần mở Hôm nay đó. Không ghi vào Web Storage hay history. Xóa khi reload toàn trang, rời lần hiển thị, đăng xuất hoặc đổi tài khoản. Bỏ qua phản hồi muộn khi route, chủ sở hữu hay thế hệ phiên hết hiệu lực. |
| Kết quả bài thử | `score` và `total` của lượt làm bài mẫu. | Giữ cơ chế chuyển kết quả khách hiện có. `total` là tổng số câu của toàn lượt. `score` tăng một khi câu cuối đúng và giữ nguyên khi câu cuối sai. Hai giá trị sẵn sàng ngay khi mở route đích. |

## Chuyển trạng thái

| Luồng | Điều kiện | Kết quả |
| --- | --- | --- |
| Phản hồi → đang lưu | Người học chọn hoàn tất khi đủ câu chính, có hoặc không có phản hồi đang mở. | Một yêu cầu logic cho cùng ID phiên và báo đang lưu. Giữ phản hồi đang mở và khóa **Hoàn tất** cùng **Sửa câu trả lời** nếu có, kể cả khi đang đồng bộ câu thiếu. |
| Đang lưu → Hôm nay | API xác nhận thành công và ngữ cảnh còn hiệu lực. | Chuyển tóm tắt, hiển thị trước khi kế hoạch sẵn sàng và bắt đầu tải kế hoạch mới. |
| Đang lưu → thử lại | Lỗi thông thường hoặc không thể xác định câu còn thiếu sau đồng bộ. | Giữ màn hình và phản hồi đang mở, báo lỗi và bật lại **Hoàn tất**. Nếu vẫn ở phản hồi sai cuối thì bật lại **Sửa câu trả lời**. Thử lại dùng cùng ID phiên. |
| Đang lưu → câu thiếu | `SESSION_INCOMPLETE`, snapshot mới khớp phiên và có câu thiếu. | Thay tập ID đã trả lời bằng tập lấy từ `answered` của snapshot mới. Xóa phản hồi và trạng thái sửa của bước cũ, hiển thị ngay câu thiếu đầu tiên theo `exercises` và tiếp tục phiên từ trạng thái đã đồng bộ. |
| Đang tải kế hoạch → có việc / đã xong / trống | `GET /today` 200. | Tính lại bước tiếp theo từ mảng mới. |
| Đang tải kế hoạch → tạm dừng / chưa có kế hoạch | `409 PATH_PAUSED` / `404 NOT_FOUND` theo hợp đồng của route. | Thông báo tương ứng và lối sang `/path/adjust`. |
| Đang tải kế hoạch → lỗi tải → đang tải | Lỗi mạng, 5xx hoặc 404 proxy thiếu mã nghiệp vụ, sau đó người học thử lại. | Chỉ gửi lại `GET /today`. Giữ kết quả phiên đã hiển thị và chờ kế hoạch mới trước khi đề xuất mục. |

[Đặc tả dữ liệu và tình huống biên](spec.md) · [Hợp đồng giao diện](contracts/navigation.md)
