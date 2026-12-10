# Danh sách kiểm tra chất lượng đặc tả 011-fix-frontend

**Mục đích** Tự kiểm độ đầy đủ và khả năng nghiệm thu của đặc tả trước bước làm rõ.

**Ngày kiểm tra** 2026-12-10

**Đặc tả** [Cải thiện luồng học hằng ngày trên web](../spec.md)

## Chất lượng nội dung

- [x] Nội dung mô tả hành vi, kết quả và điều kiện nghiệm thu từ góc nhìn người học.
- [x] Các mục bắt buộc của mẫu đã được điền. Các câu chuyện được xếp P1–P4 và có cách kiểm thử độc lập.
- [x] Phạm vi, nội dung ngoài phạm vi, giai đoạn và các tiêu chí hiến pháp được hỗ trợ đều được nêu rõ.
- [x] Đặc tả mô tả hành vi và kết quả quan sát được. Các hợp đồng hiện có được dẫn ở mục Assumptions.

## Độ đầy đủ của yêu cầu

- [x] Đặc tả đã điền các chỗ trống của mẫu. Giả định cần xác nhận được ghi bằng tiếng Việt ở mục Assumptions.
- [x] Mỗi yêu cầu có hành vi quan sát được và điều kiện rõ ràng. Câu chuyện 1–2 kiểm FR-001–FR-009, câu chuyện 3 kiểm FR-010–FR-012, câu chuyện 4 kiểm FR-013 và nghiệm thu bằng hai ngôn ngữ kiểm FR-014.
- [x] SC-001–SC-006 đo được bằng số lần bấm, trạng thái và đích hiển thị, kích thước, khả năng thao tác, số lần ghi nhận tiến độ hoặc số lần xuất hiện dữ liệu sai tài khoản. Các tiêu chí độc lập với công nghệ thực hiện.
- [x] Kịch bản bao phủ luồng chính, học thêm, bài học thử, mở lại bài đã xong, nút Quay lại, tải lại và đổi tài khoản.
- [x] Trường hợp biên bao gồm nhiều mục đang làm, lưu chậm, lỗi mạng, câu còn thiếu, lỗi tải kế hoạch sau khi đã lưu, kế hoạch trống hoặc tạm dừng và dữ liệu đến muộn khi đổi tài khoản.
- [ ] Các phụ thuộc về kế hoạch, phiên, xác thực, tùy chọn và hợp đồng hiện có được nêu. Mục Assumptions ghi một giả định có lý do về thứ tự ưu tiên khi có nhiều mục đang làm. Chấp nhận: Quy tắc ưu tiên đã được ghi trong Clarifications và FR-001.

## Tuân thủ và sẵn sàng

- [x] Kịch bản nghiệm thu có thể dùng để kiểm chứng từng kết quả đo lường sau khi triển khai.
- [ ] Xung đột với Nguyên tắc V đã được xử lý cho tính năng 011. Chấp nhận: 011 chưa có `plan.md` và đang bị chặn phê duyệt. Chỉ phê duyệt sau khi giải quyết xung đột hoặc ghi biện minh riêng trong mục Theo dõi độ phức tạp của `plan.md`, gồm phạm vi React, lý do tận dụng luồng và kiểm thử hiện có, chi phí duy trì hai client và chuyển thay đổi sang Flutter, cùng lý do chọn hoặc loại phương án Flutter.
