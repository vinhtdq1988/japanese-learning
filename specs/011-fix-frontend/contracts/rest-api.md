# Hợp đồng REST sử dụng trong 011-fix-frontend

Giữ các endpoint và DTO hiện có dưới `/api/v1` cùng origin. Các yêu cầu học cá nhân dùng Bearer của phiên đã xác minh. Các lỗi nghiệp vụ có dạng `{code, message, fields?}`. Chuỗi trạng thái và lỗi trong luồng 011 lấy từ `messages[lang]` theo ngữ nghĩa status/code. [Hợp đồng REST 010](../../010-rebuild-web-pwa/contracts/rest-api.md)

| Phương thức và đường dẫn | Đầu vào | Hành vi phía frontend |
| --- | --- | --- |
| `GET /today` | Phiên xác thực | 200 đọc kế hoạch có thứ tự. `409 PATH_PAUSED` báo lộ trình tạm dừng. `404 NOT_FOUND` do endpoint trả báo chưa có kế hoạch. Cả hai mở `/path/adjust` và ẩn thử lại. Lỗi mạng/5xx báo lỗi tải và chỉ thử lại endpoint này. Một 404 proxy không có mã nghiệp vụ được xử lý theo lỗi tải. |
| `POST /today/extra` | Body rỗng | Gọi theo lựa chọn của người học khi dùng thao tác lấy bài học thêm. 200 trả ID đơn vị. Giữ cách xử lý `404 CONTENT_EXHAUSTED` hiện có. Dùng ID sẵn có của `suggestedExtra` khi mở liên kết đề xuất. |
| `POST /sessions` | `{planItemId}`, là ID mục chính hoặc ID đơn vị từ luồng học thêm | 200 mở hoặc tiếp tục phiên. Dùng snapshot đã xác nhận để đồng bộ sau `SESSION_INCOMPLETE`; chỉ chuyển tới câu thiếu nếu phản hồi thuộc cùng phiên. Khi mở mục có `status: 'completed'` ở snapshot, đọc tóm tắt qua endpoint hoàn tất idempotent để hiển thị tại bài. |
| `POST /sessions/:sessionId/answers` | `{clientEventId, exerciseId, answer, isRetry}` | Hiện phản hồi sau 200. Gửi lại cùng ID sự kiện khi thử lại câu trả lời bị mất phản hồi. Tạo ID khác khi chủ động sửa. |
| `POST /sessions/:sessionId/complete` | Body rỗng, cùng `sessionId` khi thử lại | 200 trả tóm tắt xác nhận. Chỉ luồng bấm hoàn tất điều hướng tự động. `409 SESSION_INCOMPLETE` mở lại snapshot để tìm câu thiếu. Backend khóa phiên, bảo đảm gọi lại phiên đã hoàn thành chỉ đọc tóm tắt và không ghi nhận thêm tiến độ hay thành tựu. `celebrations` tùy phản hồi và chỉ phát ở lần thực sự ghi nhận. |
| `GET /trial/content?lang=vi\|en` | Công khai, ngôn ngữ từ tùy chọn hiện có | 200 tải bài mẫu, phản hồi và dữ liệu hiện có cho chấm phía khách. |
| `POST /trial/events` | Công khai, `{event: 'lesson_completed'}` | Gửi khi khách chọn xem kết quả, mở kết quả ngay theo cơ chế hiện có kể cả khi ghi sự kiện thất bại. |

Giữ các điều kiện cấp quyền, phiên hết hạn và liên kết không còn hiệu lực của API. Dùng hành vi refresh xác thực hiện có đối với 401. Điều hướng, focus và việc hiển thị trạng thái được quy định trong hợp đồng giao diện. [Hôm nay](../../../backend/src/api/daily.ts) · [Phiên học](../../../backend/src/api/sessions.ts) · [Hoàn tất phiên](../../../backend/src/services/lesson-session.ts) · [Hợp đồng giao diện](navigation.md)
