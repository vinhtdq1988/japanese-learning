# Danh sách kiểm tra chất lượng đặc tả 011-fix-frontend

**Mục đích** Tự kiểm độ đầy đủ và khả năng nghiệm thu của đặc tả trước bước làm rõ.

**Ngày kiểm tra** 2026-12-10

**Đặc tả** [Cải thiện luồng học hằng ngày trên web](../spec.md)

## Chất lượng nội dung

- [x] Nội dung mô tả hành vi, kết quả và điều kiện nghiệm thu từ góc nhìn người học.
- [x] Các mục bắt buộc của mẫu đã được điền. Các câu chuyện được xếp P1–P4 và có cách kiểm thử độc lập.
- [x] Phạm vi, nội dung ngoài phạm vi, giai đoạn và các tiêu chí hiến pháp được hỗ trợ đều được nêu rõ.
- [x] Đặc tả giữ hành vi điều hướng và nghiệp vụ ở mức yêu cầu. Chi tiết thực hiện được tham chiếu qua hợp đồng hiện có.

## Độ đầy đủ của yêu cầu

- [x] Đặc tả không còn dấu đánh dấu yêu cầu làm rõ của mẫu.
- [x] Mỗi yêu cầu có hành vi quan sát được và điều kiện rõ ràng. FR-001–FR-002 được kiểm qua câu chuyện 1–2, FR-003–FR-009 qua câu chuyện 1, FR-010–FR-012 qua câu chuyện 1 và 3, FR-013 qua câu chuyện 4 và FR-014 qua kiểm thử cả hai ngôn ngữ.
- [x] SC-001–SC-006 đo được bằng số lần bấm, trạng thái và đích hiển thị, kích thước, khả năng thao tác, số lần ghi nhận tiến độ hoặc số lần xuất hiện dữ liệu sai tài khoản. Các tiêu chí độc lập với công nghệ thực hiện.
- [x] Kịch bản bao phủ luồng chính, học thêm, bài học thử, mở lại bài đã xong, nút Quay lại, tải lại và đổi tài khoản.
- [x] Trường hợp biên bao gồm nhiều mục đang làm, lưu chậm, lỗi mạng, câu còn thiếu, lỗi tải kế hoạch sau khi đã lưu, kế hoạch trống hoặc tạm dừng và dữ liệu đến muộn khi đổi tài khoản.
- [ ] Phụ thuộc vào kế hoạch, phiên, xác thực, tùy chọn hiện có và hợp đồng đã được nêu. Hai giả định cần xác nhận có lý do và nằm trong mục Assumptions. Chấp nhận: Hành vi khi tải lại Hôm nay đã được ghi thành yêu cầu. Còn một giả định trong mục Assumptions về cách chọn khi có nhiều mục đang làm.

## Tuân thủ và sẵn sàng

- [x] Kịch bản nghiệm thu có thể dùng để kiểm chứng từng kết quả đo lường sau khi triển khai.
- [ ] Ràng buộc về client của Nguyên tắc V đã được xử lý cho tính năng 011. Chấp nhận: `specs/011-fix-frontend/plan.md` chưa có. Cần đối chiếu Nguyên tắc I–VI trước và sau thiết kế. Nếu giữ React, cần ghi biện minh của 011 vào mục Theo dõi độ phức tạp trong chính kế hoạch trước khi phê duyệt.
