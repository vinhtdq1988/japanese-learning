# Hợp đồng giao diện và điều hướng — 011-fix-frontend

Các route trong bảng là phần fragment của URL `/#/<route>`. Luồng học cá nhân dùng quyền truy cập đã xác minh và guard hiện có. [Hợp đồng điều hướng 010](../../010-rebuild-web-pwa/contracts/navigation.md)

| Nguồn | Điều kiện | Kết quả |
| --- | --- | --- |
| `/today` | Kế hoạch còn việc | Chọn `in_progress` đầu tiên theo thứ tự server, nếu không có thì chọn `pending` đầu tiên. Chỉ một CTA mở mục chính. Nếu có kết quả vừa hoàn tất, CTA nằm cạnh kết quả. Danh sách giữ thứ tự và lối mở từng mục `/lesson?item=…`. CTA và liên kết danh sách dùng cùng quy tắc nhãn theo trạng thái và loại mục. |
| `/today` | Kế hoạch đã xong / trống | Hiện trạng thái riêng và link `/progress` / `/path` tương ứng. |
| `/today` | Lộ trình tạm dừng / chưa có kế hoạch | Hiện thông báo riêng và link `/path/adjust` cho mỗi lần tải. Giữ kết quả vừa chuyển nếu có, ẩn lỗi tải chung và nút thử lại. |
| `/today` | Đang tải hoặc lỗi tải chung | Giữ kết quả vừa chuyển nếu có. Đợi kế hoạch mới trước khi đề xuất mục. Với lỗi mạng, 5xx hoặc 404 proxy thiếu mã nghiệp vụ, hiện thông báo và nút thử tải riêng kế hoạch. Nếu lần thử lại trả tạm dừng hoặc chưa có kế hoạch thì thay lỗi chung bằng trạng thái nghiệp vụ, ẩn nút thử lại và giữ kết quả. |
| `/today` | Có lựa chọn học thêm theo dữ liệu và điều kiện hiện hành | Hiển thị trong nhóm phụ. Chỉ vào `/lesson?item=…` sau lựa chọn chủ động. |
| `/lesson?item=…` | Phản hồi câu chính cuối, kể cả sau sửa, hoặc phiên đủ câu được mở lại | Hiện **Hoàn tất** làm nút chính. Phản hồi sai vẫn có thao tác phụ **Sửa câu trả lời**. Vô hiệu hóa cả hai nút từ khi bắt đầu lưu đến khi có kết quả cuối cùng, kể cả trong lúc đồng bộ câu thiếu sau `SESSION_INCOMPLETE`. Giữ nguyên phản hồi cuối trong lúc chờ. Nếu lưu hoặc đồng bộ thất bại và vẫn ở phản hồi sai cuối, giữ phản hồi, hiển thị lỗi và bật lại cả hai nút để có thể sửa hoặc thử lưu lại. Nếu snapshot khớp phiên và xác định được câu thiếu, cập nhật tập câu đã xác nhận và chuyển thẳng đến câu thiếu đầu tiên. Nếu đồng bộ thất bại hoặc chưa xác định được câu thiếu, dùng thông báo lỗi theo ngôn ngữ hiện tại. |
| `/lesson?item=…` | Xác nhận hoàn tất do người học bấm, route và phiên còn hiệu lực | Điều hướng `replace` tới `/today`, kết quả phiên ở đầu trang, focus tiêu đề với `tabIndex={-1}` và viền rõ. Hiện thành tựu khi có `celebrations` và hiệu ứng được bật theo tùy chọn hiện có. Back bỏ qua entry vừa gửi. |
| `/lesson?item=…` | Mở mục đã hoàn thành từ danh sách hoặc liên kết còn hiệu lực | Hiện tóm tắt đã lưu ngay tại bài. Giữ quyền truy cập và thông báo cho liên kết hết hiệu lực theo hợp đồng hiện có. |
| `/trial/lesson` | Phản hồi câu cuối của toàn bộ lượt bài thử | Nút **Xem kết quả** mở `/trial/finished` bằng một lần bấm và hiển thị tóm tắt có điểm câu cuối. Câu cuối đúng cộng một điểm, câu cuối sai giữ điểm đã tích lũy. Chặn kích hoạt lặp trong lúc chuyển trang để gửi tối đa một sự kiện hoàn thành. Các câu hoặc đơn vị còn lại dùng luồng tiếp tục hiện có. |

| Hành động | `vi` | `en` |
| --- | --- | --- |
| Mục đang làm | Tiếp tục | Continue |
| Bài chưa làm | Bắt đầu bài học | Start lesson |
| Ôn tập chưa làm | Bắt đầu ôn tập | Start review |
| Mục đã hoàn thành / bước cuối bài thử | Xem kết quả | View results |
| Hoàn tất phiên xác thực | Hoàn tất | Complete |
| Sửa câu sai | Sửa câu trả lời | Correct your answer |

Kết quả vừa chuyển tồn tại trong lần mở Hôm nay sau lưu và qua các lần thử lại kế hoạch tại đó. Tải lại toàn trang, rời lần hiển thị, đăng xuất hoặc đổi tài khoản sẽ xóa kết quả chuyển tiếp. Phản hồi muộn từ trang bài đã rời hoặc phiên tài khoản đã đổi không được thay đổi điều hướng hay kết quả đang hiển thị.

Bản tiếng Anh cho các nhãn mới dùng từ ngữ trong bảng. Chuỗi có sẵn trong `messages.ts` được tái sử dụng khi khớp nghĩa. Trạng thái đang lưu, lỗi, kế hoạch trống, ngày đã xong, tạm dừng và chưa có kế hoạch có chuỗi `vi`/`en`. Khách dùng lựa chọn ngôn ngữ hiện hành, còn người học dùng ngôn ngữ hồ sơ.

Ở 360, 390, 768 và 1280 px, nội dung dài và cụm thao tác nằm trong khung, toàn trang không cuộn ngang và vùng chạm CTA chính tối thiểu 44 × 44 px. Ở 360 và 390 px, nút tài liệu nằm cùng câu hỏi trước vùng trả lời. Ở 768 px, nút và nội dung tài liệu nằm trong khung. Ở 1280 px, bài tập và tài liệu là hai cột. Thứ tự Tab theo DOM và thứ tự đọc, focus rõ, phần tài liệu đang ẩn không nhận Tab. Phản hồi đúng/sai có chữ cho cả người học và khách.

[Đặc tả](../spec.md) · [Hợp đồng REST](rest-api.md) · [Mô hình dữ liệu](../data-model.md)
