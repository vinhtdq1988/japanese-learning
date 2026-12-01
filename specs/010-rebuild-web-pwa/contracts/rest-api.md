# Hợp đồng frontend với REST API hiện có

Frontend gọi API cùng origin dưới tiền tố `/api/v1`. Mọi đường dẫn trong bảng là tương đối với tiền tố đó. Dữ liệu lỗi có dạng `{code, message, fields?}`. Đọc body theo mã trạng thái, kể cả phản hồi thành công rỗng. Hợp đồng này ghi phần frontend cần dùng. DTO chi tiết được đối chiếu với OpenAPI và handler đang chạy. [OpenAPI](../../001-phase1-mvp/contracts/openapi.yaml) · [Đăng ký route backend](../../../backend/src/api/routes.ts) · [Xử lý lỗi](../../../backend/src/api/errors.ts)

## Câu chuyện 1 và tài khoản trong câu chuyện 2

| Xác thực | Phương thức và đường dẫn | Dữ liệu yêu cầu | Kết quả chính |
| --- | --- | --- | --- |
| Công khai | `POST /auth/register` | `email`, `password`, `displayName`, tùy chọn `language`, `timezone`, `fromTrial` | 201, cặp token và `expiresIn`. Tạo phiên ngay |
| Công khai | `POST /auth/login` | `email`, `password` | 200, cặp token, `expiresIn`, `accountStatus` |
| Công khai | `POST /auth/refresh` | `refreshToken` hiện hành | 200, cặp token mới và `expiresIn`. 401 nếu token không dùng được, 403 khi tài khoản bị vô hiệu hóa |
| Bearer | `POST /auth/logout` | Body rỗng | 204, thu hồi phiên trên backend. Frontend xóa phiên cục bộ |
| Công khai | `POST /auth/password-reset/request` | `email` | 202 với email đúng định dạng dù tài khoản có tồn tại hay không |
| Công khai | `POST /auth/password-reset/confirm` | `token`, `newPassword` | 204 nếu hợp lệ. 400 `RESET_TOKEN_INVALID` nếu hết hạn, đã dùng hoặc sai |
| Bearer | `GET /me` và `PATCH /me` | GET không có body. PATCH nhận trường hồ sơ thay đổi, đổi `email` gửi kèm `currentPassword` | 200, `Me` hiện hành gồm `id`, `email`, `role`, `status`, `profile`, `learningSource` |
| Bearer | `PUT /me/password` | `currentPassword`, `newPassword` | 204 |
| Bearer | `POST /account/delete` | `password` | 200, `permanentDeletionAt`. Xóa phiên cục bộ |
| Bearer | `POST /account/restore` | Body rỗng | 200, `Me`. Làm mới token trước khi mở luồng học. 410 `ACCOUNT_DELETED` khi không còn khôi phục được |

- Cặp token gồm `accessToken` và `refreshToken`. Gửi `Authorization: Bearer <accessToken>` cho route cần xác thực. Lấy danh tính và hồ sơ từ API. Token chờ xóa chỉ có quyền vào khôi phục hoặc đăng xuất. Nếu `/me` trả `ACCOUNT_PENDING_DELETION` lúc khởi động, hiển thị màn hình khôi phục. [API xác thực](../../../backend/src/api/auth.ts) · [Dịch vụ token](../../../backend/src/services/auth.ts) · [Quyền theo trạng thái](../../../backend/src/api/middleware/auth.ts)
- API dùng một số mã 401 chung cả khi mật khẩu biểu mẫu sai. Nếu thao tác yêu cầu mật khẩu hiện tại trả 401, kiểm tra tình trạng phiên qua `GET /me` và cơ chế refresh. Khi phiên vẫn hợp lệ, giữ biểu mẫu và báo lỗi xác nhận tương ứng. Cơ chế refresh không gọi lặp khi refresh đã thất bại. [API tài khoản](../../../backend/src/api/account.ts) · [Dịch vụ tài khoản](../../../backend/src/services/account.ts)

## Dùng thử và xếp lớp

| Xác thực | Phương thức và đường dẫn | Dữ liệu yêu cầu | Kết quả chính |
| --- | --- | --- | --- |
| Công khai | `GET /trial/content` | `lang=vi\|en` | 200, `units` gồm bài mẫu và đáp án cùng phản hồi công khai |
| Công khai | `POST /trial/events` | `{event: 'lesson_completed'}` | 204. Gửi theo lượt hoàn thành bài mẫu và hiển thị kết quả kể cả khi gửi sự kiện lỗi |
| Công khai | `GET /placement/questions` | `lang=vi\|en` | 200, bộ câu hỏi không kèm đáp án |
| Công khai | `POST /trial/placement/grade` | `answers: [{questionId, choice}]`, tùy chọn `durationSeconds` và query `lang` | 200, kết quả ước lượng với `id: null` |
| Bearer | `POST /placement/submit` | Cùng dạng câu trả lời gốc | 200, kết quả đã chấm và lưu với ID của tài khoản |

`choice` là chỉ số bắt đầu từ 0 hoặc `null` nếu bỏ câu. Khi mang đánh giá dùng thử sang tài khoản mới, gửi lại câu trả lời gốc qua route xác thực và dùng ID phía server khi người học chọn sử dụng kết quả.

[API dùng thử](../../../backend/src/api/trial.ts) · [API xếp lớp](../../../backend/src/api/placement.ts) · [Chấm bài dùng thử trong bản tham chiếu](../../../client/lib/domain/trial_grading.dart)

## Câu chuyện 2 và dữ liệu học

| Phương thức và đường dẫn | Dữ liệu yêu cầu | Kết quả chính |
| --- | --- | --- |
| `GET /study-defaults` | Bearer | 200, bảng gợi ý kỹ năng theo quỹ thời gian |
| `GET /onboarding` và `PUT /onboarding` | Bearer. PUT gửi toàn bộ nháp hiện tại | 200, `{state, draft, carriedPlacement?}` |
| `POST /onboarding/complete` | Bearer. `currentLevel`, `goalType`, `dailyMinutes`, `skills`. Tùy điều kiện có `targetLevel`, `targetDate`, `placementResultId`, `timezone` | 200, `{path, today}` do backend lập |
| `GET /today` | Bearer | 200, kế hoạch với `budgetMinutes`, `estimatedMinutes`, `items` và `summary` khi đã hoàn thành. 409 `PATH_PAUSED` hoặc 404 nếu chưa có lộ trình |
| `POST /today/extra` | Bearer, body rỗng | 200, đơn vị học thêm. 404 `CONTENT_EXHAUSTED` có thể kèm gợi ý |
| `POST /sessions` | Bearer. `{planItemId}` (ID mục kế hoạch, hoặc ID đơn vị khi học thêm) | 200, tạo hoặc mở lại cùng phiên, giữ `answered` đã xác nhận |
| `POST /sessions/:sessionId/answers` | Bearer. `{clientEventId, exerciseId, answer, answeredAt?, isRetry?}` | 200, kết quả chấm, phản hồi, ngày ôn kế tiếp nếu có và dấu trùng |
| `POST /sessions/:sessionId/complete` | Bearer, body rỗng | 200, tóm tắt phiên. 409 `SESSION_INCOMPLETE` nếu còn câu chính chưa trả lời |
| `GET /path` | Bearer. Tùy chọn `kind`, `level`, `status`, `limit`, `offset` | 200, lộ trình và trạng thái từng đơn vị, có phân trang |
| `POST /path/rebuild` | Bearer. Body rỗng hoặc `{usePlacementResultId}` | 200, tóm tắt lộ trình vừa tạo |
| `POST /path/pause` và `POST /path/resume` | Bearer, body rỗng | 204, cập nhật trạng thái tạm dừng |
| `PUT /path/units/:unitId/master` và `PUT /path/items/:itemId/master` | Bearer. `{mastered}`. Thao tác theo mục chỉ dành cho Kanji | 200, trạng thái thành thạo cập nhật |
| `GET /progress` | Bearer | 200, số phút học, số bài hoàn thành, độ chính xác ôn, chuỗi ngày và tiến độ mục tiêu. Có cờ `isEmpty` |
| `GET /lookup` | Bearer. `terms` phân tách bằng dấu phẩy | 200, thông tin tra cứu để hiển thị trong bài |

- Khi gửi lại cùng câu trả lời chưa xác định kết quả trong phiên đang mở, giữ `clientEventId` của lần gửi đó. Lượt sửa câu sai có `isRetry: true` và ID mới. Lượt này có phản hồi riêng và không làm thay đổi lịch ôn của lượt chính. Sau khi hoàn tất, làm mới Hôm nay, lộ trình và tiến độ. Chỉ xử lý hiệu ứng một lần khi phản hồi lần hoàn tất đầu có dữ liệu tương ứng.
- Các lỗi miền như `PATH_PAUSED`, `CONTENT_EXHAUSTED`, `CLASS_MANAGED` và `PRACTICE_LOCKED` giữ ngữ nghĩa phía server. Kiểm tra `learningSource` và giới hạn luồng học trong package này ở `personal`. Hợp đồng quyền phía backend vẫn có hiệu lực với mọi yêu cầu.
- Các request học có tài khoản nhận nội dung theo ngôn ngữ hồ sơ. Bài đã bắt đầu giữ snapshot của phiên. Hiển thị nội dung ở các bề mặt hiện có và đọc các trường tính toán do backend trả.

[Onboarding](../../../backend/src/api/onboarding.ts) · [Hôm nay](../../../backend/src/api/daily.ts) · [Phiên học](../../../backend/src/api/sessions.ts) · [Lộ trình](../../../backend/src/api/path.ts) · [Tra cứu](../../../backend/src/api/lookup.ts) · [Tiến độ](../../../backend/src/services/progress.ts) · [Mô hình dữ liệu](../data-model.md)
