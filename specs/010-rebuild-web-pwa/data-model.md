# Mô hình dữ liệu frontend

Các thực thể dưới đây là dữ liệu nhận từ API và trạng thái trình duyệt của hai câu chuyện. PostgreSQL, nội dung học và Learning Engine tiếp tục do backend quản lý. [Hợp đồng REST](contracts/rest-api.md)

## Tài khoản, hồ sơ và phiên

| Thực thể | Trường và quan hệ chính | Quy tắc |
| --- | --- | --- |
| Tài khoản | `Me.id`, `email`, `status`, `role`, `learningSource`. Một tài khoản có một hồ sơ | `id` nhận từ `/me` xác định chủ sở hữu của mọi kết quả cá nhân trong frontend. Nguồn học `personal` nằm trong phạm vi của câu chuyện 2 |
| Hồ sơ | `displayName`, `language`, `timezone`, `onboardingState`, `paused`, mục tiêu và kỹ năng. Tùy chọn hiện có như `soundEnabled`, `visualEffectsEnabled` | Ngôn ngữ `vi` hoặc `en`. Múi giờ theo IANA. Trường chưa được thiết lập có thể vắng mặt trong phản hồi. Giữ khác biệt giữa trường không đổi và giá trị `null` trong bản sửa khi API cho phép |
| Phiên xác thực | `accessToken`, `refreshToken`, `expiresIn`, trạng thái phiên và mã nhận diện phiên trong bộ nhớ frontend | API xoay vòng refresh token. Dữ liệu học và phản hồi đến chậm chỉ được dùng khi khớp phiên hiện hành. Giữ cặp token trong `sessionStorage` của tab để hỗ trợ tải lại. Mật khẩu và token reset chỉ tồn tại trong thao tác tương ứng |

Luồng chính của phiên là khởi động → khách hoặc đã xác minh. Đăng nhập hợp lệ mở phiên và lấy `Me`. Khi API yêu cầu refresh, thành công quay lại phiên xác minh. Hết phiên thì trở về khách và giữ đường dẫn hợp lệ. Phiên chờ xóa vào trạng thái khôi phục, rồi chuyển sang đã xác minh sau khi restore và refresh thành công. Đăng xuất, đổi tài khoản hoặc yêu cầu xóa tài khoản hủy dữ liệu riêng của phiên trước.

[Quy tắc hồ sơ](../../backend/src/domain/profile-validation.ts) · [DTO hồ sơ](../../backend/src/services/profile.ts) · [Phiên xác thực](../../backend/src/services/auth.ts)

## Dùng thử, xếp lớp và thiết lập

| Thực thể | Trường và quan hệ chính | Quy tắc |
| --- | --- | --- |
| Bài mẫu | Đơn vị bài mẫu, mục nội dung, câu hỏi, đáp án và phản hồi công khai. Kết quả cục bộ | Chấm ở frontend theo quy tắc của bản tham chiếu. Không tạo lịch ôn hay tiến độ học có tài khoản |
| Bài đánh giá | Bộ câu hỏi công khai theo ngôn ngữ. Lượt trả lời `questionId`, `choice`, thời lượng tùy chọn. Kết quả ước lượng | `choice` là chỉ số từ 0 hoặc `null`. Kết quả công khai có `id: null`. Nếu người học muốn dùng kết quả sau đăng ký, gửi câu trả lời gốc để tạo kết quả có ID thuộc tài khoản |
| Nháp thiết lập | `currentLevel`, `goalType`, `dailyMinutes`, `skills`, `targetLevel?`, `targetDate?`, `timezone?`, `placementResultId?`. Gắn với hồ sơ | Lưu toàn bộ nháp khi cập nhật. Có thể làm hoặc bỏ xếp lớp. Mục tiêu JLPT cần `targetLevel`. Quỹ thời gian là 5, 10, 15 hoặc 30 phút. Chọn kỹ năng theo điều kiện quỹ thời gian do backend trả |

Nháp đi từ `not_started` sang `in_progress` rồi `completed`. Chỉ lần hoàn tất hợp lệ mới tạo lộ trình và kết quả Hôm nay. Cấu hình ngày tháng, cấp độ và kỹ năng theo schema backend. [Onboarding](../../backend/src/services/onboarding.ts) · [Giá trị miền](../../backend/src/domain/types.ts) · [Dùng thử](../../backend/src/services/trial.ts)

## Lộ trình, phiên học và tiến độ

| Thực thể | Trường và quan hệ chính | Quy tắc |
| --- | --- | --- |
| Lộ trình cá nhân | Tóm tắt lộ trình, mục theo đơn vị, trạng thái đơn vị, phạm vi nội dung. Thuộc một người học | Đọc theo bộ lọc và phân trang API. Trạng thái thành thạo, tạo lại và tạm dừng do backend quyết định. Các cập nhật hồ sơ được đọc lại sau giao dịch |
| Kế hoạch ngày | `id`, `localDate`, `budgetMinutes`, `estimatedMinutes`, `status`, `items` và tóm tắt khi hoàn thành | Ngày tính theo múi giờ hồ sơ. Mục là `new_unit` hoặc `review_batch` với ID và trạng thái riêng. Thứ tự, thời lượng và ôn đến hạn theo API |
| Phiên học | `id`, `kind` là `new_unit`, `review` hoặc `extra`, `status`, nội dung snapshot, danh sách câu và `answered`. Phiên bắt đầu từ ID mục hoặc đơn vị học thêm | Khi mở lại sử dụng câu đã xác nhận để tiếp tục. Phiên đã hoàn thành mở tóm tắt được lưu. Snapshot giữ ngôn ngữ và thứ tự của phiên |
| Câu trả lời | `clientEventId`, `exerciseId`, `answer`, `answeredAt?`, `isRetry?`. Thuộc một phiên học. Phản hồi có `isCorrect`, `feedback`, `correctAnswer?`, `nextReviewDate`, `duplicate` | `multiple_choice` nhận chỉ số từ 0. `matching` nhận mảng cặp trái–phải. `fill_blank` nhận chuỗi. Các bài có tài khoản dùng kết quả chấm của backend. Gửi lại yêu cầu chưa xác nhận giữ ID của lượt gửi. Lượt sửa dùng ID mới |
| Kết quả và tiến độ | Tóm tắt phiên `correct`, `total`, `minutesSpent`, `dayCompleted`. Số liệu học, ôn, mục tiêu và năng lực từ `/progress` | Sau hoàn tất, lấy lại số liệu qua API. Kiểm tra kết quả đã lưu trên Hôm nay, lộ trình và tóm tắt khi mở lại phiên. Phản hồi có hiệu ứng bổ sung chỉ được dùng theo dữ liệu từ lần hoàn tất tương ứng |

Người học đi từ mục chưa học sang phiên đang làm, ghi câu trả lời chính, rồi hoàn tất. Lượt sửa câu sai không thay kết quả lượt chính. Tải lại hoặc mở link đã lưu gọi lại cùng phiên để đọc trạng thái. Khi lộ trình tạm dừng, thông báo và lệnh tiếp tục lấy theo trạng thái server.

[Kế hoạch ngày](../../backend/src/services/daily-plan.ts) · [Dữ liệu câu hỏi và snapshot](../../backend/src/domain/session-snapshot.ts) · [Phiên học](../../backend/src/services/lesson-session.ts) · [Tiến độ](../../backend/src/services/progress.ts)
