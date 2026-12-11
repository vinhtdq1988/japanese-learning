# Checklist hợp đồng REST và ranh giới phiên tài khoản — 011-fix-frontend

**Mục đích** Rà soát chất lượng yêu cầu về ghi nhận và phục hồi phiên học, trạng thái tải kế hoạch và dữ liệu trong phiên tài khoản.

**Ngày tạo** 2026-12-10

**Đặc tả** [Cải thiện luồng học hằng ngày trên web](../spec.md)

**Nguồn đối chiếu** [Kế hoạch triển khai](../plan.md) · [Hợp đồng REST](../contracts/rest-api.md) · [Nghiên cứu](../research.md)

**Quyền đánh dấu** Người rà soát đặt `[x]` khi tài liệu đáp ứng tiêu chí chất lượng yêu cầu.

## Ghi nhận và phục hồi phiên học

- [ ] CHK001 Đặc tả và kế hoạch có thống nhất về trạng thái đang lưu và thời gian khóa **Hoàn tất** cùng **Sửa câu trả lời** (nếu đang hiện) xuyên suốt cả bước lưu lẫn bước đồng bộ câu thiếu không? [Consistency, FR-004, FR-007, Spec §Edge Cases] — Kế hoạch quy định khóa cả hai nút xuyên suốt quá trình lưu và đồng bộ. Đặc tả (FR-004, §Edge Cases) chỉ nêu khóa **Hoàn tất** trong lúc chờ xác nhận lưu. FR-007 không nêu khóa **Sửa câu trả lời** và khóa trong bước đồng bộ câu thiếu. Chưa đạt vì hai tài liệu chưa thống nhất.
- [x] CHK002 Yêu cầu có phân biệt lỗi lưu thông thường với `409 SESSION_INCOMPLETE`, đồng thời nêu rõ khi nào phải giữ bước hiện tại và phản hồi cuối để người học thử lại không? [Clarity, FR-007, Spec §Edge Cases]
- [x] CHK003 Yêu cầu phục hồi có nêu rõ phải dùng trạng thái đã đồng bộ của đúng phiên và chọn câu chưa trả lời đầu tiên theo thứ tự câu của phiên không? [Completeness, FR-007, Spec §Edge Cases]
- [x] CHK004 Yêu cầu có bao phủ cả lỗi đồng bộ và trường hợp đồng bộ thành công nhưng chưa xác định được câu thiếu, với tiêu chí giữ bước và phản hồi hiện tại, báo lỗi, cho thử lại và mở lại thao tác sửa nếu phản hồi sai cuối vẫn hiện không? [Coverage, FR-004, FR-007, Spec §Edge Cases]
- [ ] CHK005 Tiêu chí nghiệm thu có phân biệt hai trường hợp mất phản hồi trước và sau khi máy chủ ghi nhận, dẫn chiếu việc thử lại `POST /sessions/:sessionId/complete` với cùng `sessionId` và quy định mỗi phiên lưu thành công chỉ đóng góp đúng một lần vào tiến độ không? [Measurability, FR-004, Spec §User Story 1, Spec §SC-005] — Ma trận nghiệm thu nêu ca mất phản hồi sau khi đã ghi thành công, còn thiếu ca gián đoạn trước khi máy chủ ghi nhận. Ca 500 ở quickstart chỉ kiểm tra giữ màn hình và mở lại hai nút, chưa kiểm tra thử lại cùng `sessionId` và tiến độ chỉ tăng một lần.
- [x] CHK006 Yêu cầu sau xác nhận lưu có phân biệt tóm tắt đã lưu với thông báo thành tựu, nêu đủ hai điều kiện là phản hồi có `celebrations` và người học bật hiệu ứng, đồng thời làm rõ trường hợp phản hồi thử lại thiếu `celebrations` theo D1 không? [Consistency, FR-005, Spec §SC-005]
- [x] CHK007 Yêu cầu và hợp đồng REST có phân biệt xác nhận do người học chọn **Hoàn tất**, vốn tự mở Hôm nay, với việc đọc lại tóm tắt đã lưu ở trang bài qua mục đã hoàn thành hoặc liên kết còn hiệu lực không? [Clarity, FR-005, FR-009]

## Tải kế hoạch và ranh giới phiên tài khoản

- [x] CHK008 Yêu cầu có phân biệt trạng thái nghiệp vụ `409 PATH_PAUSED` và `404 NOT_FOUND` của `GET /today` với lỗi mạng, 5xx và 404 từ proxy thiếu mã nghiệp vụ, đồng thời nêu rõ thông báo, lối điều chỉnh lộ trình và điều kiện ẩn thao tác thử tải lại trong mọi lần tải kế hoạch không? [Clarity, FR-006, FR-008, Spec §SC-002]
- [x] CHK009 Tiêu chí có bao phủ việc giữ tóm tắt đã lưu đang hiện khi tải kế hoạch gặp lỗi hoặc trả về hai trạng thái nghiệp vụ, trì hoãn đề xuất mục kế tiếp cho đến khi tải được kế hoạch mới, và giới hạn thao tác thử lại ở `GET /today` để tránh ghi nhận phiên thêm lần nữa không? [Coverage, FR-006, FR-008, Spec §User Story 1]
- [x] CHK010 Yêu cầu có quy định rõ kết quả vừa chuyển phải được xóa khi đăng xuất hoặc đổi tài khoản, và phản hồi lưu, đồng bộ phiên hoặc tải kế hoạch đến muộn từ tài khoản cũ phải bị bỏ qua trước khi cập nhật nội dung hay điều hướng không? [Completeness, FR-005, FR-007, FR-009, Spec §Edge Cases]
- [ ] CHK011 Tiêu chí về ranh giới tài khoản có đo được cả số lần kết quả của tài khoản cũ xuất hiện và số lần phản hồi cũ làm thay đổi màn hình hiện tại sau đăng xuất hoặc đổi tài khoản không? [Measurability, FR-009, Spec §SC-005] — SC-005 đo số lần xuất hiện kết quả tài khoản cũ, còn thiếu tiêu chí đo số lần phản hồi cũ làm thay đổi màn hình hoặc điều hướng sau đăng xuất hoặc đổi tài khoản. Quickstart chỉ yêu cầu kiểm tra phản hồi cũ không điều hướng khi rời sang bài khác trong cùng tài khoản. Ca đăng xuất và đổi tài khoản chỉ kiểm tra "không thấy dữ liệu cũ".

## Ghi chú

- Giữ `[ ]` cho các mục chờ người rà soát xác nhận. `$speckit-implement` đọc trạng thái checklist.
- `requirements.md` theo vòng đời của `$speckit-specify` và `$speckit-clarify`.
