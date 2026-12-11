# Checklist luồng học và điều hướng — 011-fix-frontend

**Mục đích** Rà soát độ đầy đủ, rõ ràng, nhất quán và đo được của yêu cầu hoàn tất phiên, mở lại kết quả, chọn việc tiếp theo trên Hôm nay và xem kết quả bài học thử.

**Ngày tạo** 2026-12-10

**Đặc tả** [Cải thiện luồng học hằng ngày trên web](../spec.md)

**Nguồn đối chiếu** [Kế hoạch triển khai](../plan.md) · [Hợp đồng điều hướng](../contracts/navigation.md)

**Quyền đánh dấu** Người rà soát đánh dấu `[x]` khi xác nhận câu hỏi đã được đáp ứng về chất lượng yêu cầu. Dấu này ghi nhận kết quả rà soát tài liệu.

## Hoàn tất phiên và mở lại kết quả

- [x] CHK001 Tiêu chí nghiệm thu có xác định cùng điểm bắt đầu là phản hồi câu cuối và cùng điểm kết thúc là tóm tắt đã lưu trên Hôm nay, với đúng một lần bấm **Hoàn tất** cho cả bài học, gói ôn và bài học thêm không? [Measurability, FR-003, SC-001]
- [x] CHK002 Yêu cầu có phân biệt rõ **Hoàn tất** là nút chính khi phản hồi cuối đang mở, **Sửa câu trả lời** là nút phụ khi trả lời sai, và **Hoàn tất** xuất hiện trực tiếp khi mở lại phiên đã đủ câu với phản hồi đã đóng không? [Clarity, FR-003, Spec §User Story 1, kịch bản 1–2]
- [x] CHK003 Yêu cầu có xác định việc xác nhận lưu là điều kiện tự mở Hôm nay, cùng vị trí tóm tắt, đích chuyển tiêu điểm và tiêu chí nút Quay lại bỏ qua bước gửi hoàn tất không? [Completeness, FR-005, SC-004, SC-005]
- [x] CHK004 Tiêu chí nghiệm thu có bao phủ cả hai đường mở lại tóm tắt đã lưu tại trang bài, từ mục đã hoàn thành trên Hôm nay và từ liên kết trực tiếp còn hiệu lực không? [Coverage, FR-009, SC-005]
- [x] CHK005 Đặc tả có phân biệt vòng đời khối kết quả vừa hoàn tất trên Hôm nay với tóm tắt đã lưu tại trang bài, kể cả khi tải lại toàn bộ Hôm nay trong lúc kế hoạch đang tải hoặc sau lần tải lỗi không? [Clarity, FR-009, Spec §Edge Cases, SC-005]

## Hành động chính và trạng thái trên Hôm nay

- [x] CHK006 Yêu cầu có quy định dùng thứ tự và trạng thái của kế hoạch mới để chọn mục đang làm đầu tiên, rồi mới xét mục chưa bắt đầu đầu tiên nếu không còn mục đang làm, kể cả khi kế hoạch mới đổi thứ tự hoặc trạng thái không? [Consistency, FR-001, FR-006, Spec §Edge Cases]
- [x] CHK007 Tiêu chí nghiệm thu có đo được đồng thời số hành động chính mở mục bằng đúng một, số lần bấm để mở mục ưu tiên từ cạnh kết quả bằng đúng một và quyền mở mọi mục còn lại từ danh sách không? [Measurability, FR-001, FR-006, SC-001, SC-002]
- [x] CHK008 Yêu cầu có gắn từng nhãn hành động với loại và trạng thái mục học, đồng thời nêu rõ học thêm nằm ở nhóm phụ và số lần tự mở bằng 0 không? [Completeness, FR-002, Spec §User Story 2, kịch bản 2–3, SC-002]
- [x] CHK009 Tiêu chí nghiệm thu có phân biệt kế hoạch có mục và đã hoàn thành với kế hoạch có danh sách trống, đồng thời xác định đích tương ứng là **Tiến độ** và **Lộ trình** không? [Clarity, FR-006, Spec §User Story 1, kịch bản 4, SC-002]
- [x] CHK010 Tiêu chí nghiệm thu có nêu riêng hai ca sau khi lưu thành công, một ca lộ trình tạm dừng và một ca chưa có kế hoạch, cùng yêu cầu giữ tóm tắt vừa lưu, hiện thông báo tương ứng và có lối sang trang điều chỉnh lộ trình, với 0 thông báo lỗi tải chung và 0 nút thử tải lại không? [Coverage, FR-006, FR-008, Spec §User Story 1, kịch bản 4, SC-002]
- [x] CHK011 Tiêu chí nghiệm thu có bao phủ cả hai phản hồi nghiệp vụ khi mở Hôm nay trực tiếp, tải lại toàn bộ trang hoặc thử tải lại riêng kế hoạch, đồng thời làm rõ rằng khối tóm tắt vừa lưu chỉ được giữ nếu còn hiển thị và phải biến mất khi tải lại toàn bộ trang không? [Coverage, FR-006, FR-008, FR-009, Spec §User Story 2, kịch bản 4] — Đã đáp ứng: spec §User Story 1 kịch bản 6, SC-002 và SC-005 cùng quickstart (hàng SC-002, SC-005) nêu ca thử tải lại sau lỗi tải với `PATH_PAUSED`/`NOT_FOUND`, kèm tiêu chí giữ tóm tắt, 0 lỗi chung, 0 nút thử lại; SC-005 yêu cầu 0 khối kết quả sau tải lại toàn trang.
- [x] CHK012 Yêu cầu có định nghĩa thời điểm đề xuất việc tiếp theo dựa trên kế hoạch mới đã tải thành công, và giới hạn thao tác thử lại sau lỗi tải ở phần kế hoạch trong khi vẫn giữ tóm tắt vừa lưu nếu đang hiển thị không? [Clarity, FR-006, FR-008, Spec §User Story 1, kịch bản 6]

## Đích kết quả bài học thử

- [x] CHK013 Yêu cầu và hợp đồng điều hướng có cùng xác định điểm bắt đầu là phản hồi câu cuối của toàn bộ lượt bài thử và đích của **Xem kết quả** là `/trial/finished`, với tóm tắt dành cho khách có tính cả câu cuối không? [Consistency, FR-013, Spec §User Story 4, kịch bản 1]
- [x] CHK014 Tiêu chí nghiệm thu có đo đúng một lần bấm từ phản hồi câu cuối đến trang kết quả bài học thử ở cả `vi` và `en`, với điểm bắt đầu và đích được xác định như nhau trong hai ngôn ngữ không? [Measurability, FR-013, FR-014, SC-006]

## Ghi chú

- Giữ `[ ]` khi mục còn chờ rà soát, làm rõ hoặc chỉnh sửa. Có thể ghi nhận xét ngay cạnh mục tương ứng.
- `$speckit-implement` đọc trạng thái checklist tại cổng triển khai và giữ quyền đánh dấu cho người rà soát.
- [Checklist chất lượng đặc tả](requirements.md) có quy trình riêng do `$speckit-specify` và `$speckit-clarify` quản lý.
