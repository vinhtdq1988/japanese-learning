# Checklist khả năng tiếp cận, bố cục và ngôn ngữ — 011-fix-frontend

**Mục đích** Rà soát độ rõ, độ đầy đủ và khả năng đo lường của yêu cầu về bố cục, thao tác bàn phím và trải nghiệm song ngữ trong luồng học cá nhân và bài học thử.

**Ngày tạo** 2026-12-10

**Tính năng** [Cải thiện luồng học hằng ngày trên web](../spec.md)

**Ghi chú** Checklist được tạo bằng `$speckit-checklist`. Người rà soát đánh dấu `[x]` khi tiêu chí chất lượng yêu cầu đã được đáp ứng. Dấu này chỉ xác nhận chất lượng yêu cầu.

## Bố cục và vùng chạm

- [ ] CHK001 Đặc tả và tiêu chí nghiệm thu có bao phủ Hôm nay, bài học, trang kết quả và bài thử ở đủ 360, 390, 768 và 1280 px, với điều kiện xuống dòng cho nội dung dài, giữ đoạn đọc tiếng Nhật, đáp án dài và cụm nút trong khung, và không cuộn ngang toàn trang? [Coverage, FR-010, FR-013, SC-003, Spec §User Story 3, Spec §User Story 4] — Chưa đạt: quickstart (hàng SC-003, SC-004) có đo `scrollWidth <= clientWidth` cho bài thử, nhưng spec SC-003 chỉ liệt kê Hôm nay, bài học và trang kết quả. Spec §User Story 4 kịch bản 2 chưa nêu bốn độ rộng, xuống dòng và không cuộn ngang toàn trang cho bài thử.
- [x] CHK002 Yêu cầu về tính nhất quán của lề, khoảng cách, kiểu nút và thông báo trạng thái có đủ rõ để đối chiếu giữa Hôm nay, bài học và trang kết quả, đồng thời xác định cột nội dung chính và vị trí nút chính so với nội dung mà nút tác động? [Clarity, FR-010, Spec §User Story 3]
- [x] CHK003 Yêu cầu về tài liệu có phân biệt rõ vị trí nút trong khối câu hỏi trước khối trả lời ở 360 và 390 px, giới hạn trong khung ở 768 px và bố cục hai cột cho bài tập và tài liệu ở 1280 px? [Clarity, FR-011, Spec §User Story 3]
- [x] CHK004 Tiêu chí nghiệm thu có quy định ngưỡng đo vùng chạm tối thiểu 44 × 44 px cho mọi nút chính thuộc phạm vi, kể cả nút xem kết quả bài thử, ở đủ bốn độ rộng? [Measurability, FR-012, FR-013, SC-003]

## Bàn phím, tiêu điểm và phản hồi

- [x] CHK005 Yêu cầu thao tác bằng bàn phím có bao phủ đủ mở tài liệu, trả lời, sửa câu sai và hoàn tất trong luồng học cá nhân ở cả hai ngôn ngữ? [Coverage, FR-011, FR-012, SC-004]
- [x] CHK006 Các yêu cầu về thứ tự Tab theo thứ tự đọc và viền tiêu điểm nhìn thấy được có nhất quán giữa luồng học cá nhân và bài thử ở 360, 390, 768 và 1280 px? [Consistency, FR-010, FR-012, FR-013, SC-004]
- [x] CHK007 Yêu cầu chuyển tiêu điểm có xác định rõ thời điểm sau khi xác nhận lưu, màn hình đích là Hôm nay và phần tử nhận tiêu điểm là tiêu đề kết quả vừa lưu, với tiêu chí nghiệm thu áp dụng cho cả hai ngôn ngữ? [Clarity, FR-005, SC-004, Spec §User Story 1]
- [ ] CHK008 Yêu cầu và tiêu chí nghiệm thu có quy định phản hồi bằng chữ cho cả câu đúng và câu sai trong luồng học cá nhân và bài thử, ở đủ bốn độ rộng và cả hai ngôn ngữ? [Coverage, FR-010, FR-012, FR-013, FR-014, SC-004] — Chưa đạt: spec SC-004 yêu cầu chữ đúng/sai ở cả hai ngôn ngữ nhưng chỉ cho luồng học cá nhân. Bài thử chỉ có yêu cầu chung về phản hồi bằng chữ (FR-013, US4 kịch bản 2). Quickstart có kiểm tra chữ đúng/sai ở bốn độ rộng gồm bài thử, nhưng SC-006 chỉ nêu `vi`/`en` cho nhãn nút, chưa cho phản hồi đúng và sai của bài thử.

## Nhãn, trạng thái và đích điều hướng song ngữ

- [x] CHK009 Tiêu chí nghiệm thu tiếng Việt và tiếng Anh có phân biệt rõ nhãn và đích tương ứng của các thao tác bắt đầu bài học, bắt đầu ôn tập, tiếp tục, xem kết quả đã lưu và hoàn tất về Hôm nay trong luồng học cá nhân? [Consistency, FR-002, FR-003, FR-005, FR-009, FR-014, SC-001, SC-002]
- [ ] CHK010 Tiêu chí song ngữ có bao phủ các thông báo đang tải, ngày đã hoàn thành, kế hoạch trống, lộ trình tạm dừng, chưa có kế hoạch và lỗi tải kế hoạch, cùng nhãn và đích của các lối đi tương ứng trên Hôm nay? [Coverage, FR-006, FR-008, FR-014, SC-002, SC-005] — Chưa đạt: plan.md có phân loại trạng thái đang tải. Các trạng thái còn lại (đã xong, trống, tạm dừng, chưa có kế hoạch, lỗi tải) đã có tiêu chí. Spec, contracts/navigation.md (đoạn về chuỗi `vi`/`en`) và quickstart chưa nêu thông báo đang tải của Hôm nay bằng `vi`/`en`.
- [x] CHK011 Tiêu chí song ngữ có xác định rõ các thông báo đang lưu, lỗi lưu và phiên còn thiếu câu, cùng nhãn thử lại và đích trở về câu thiếu đầu tiên trong luồng học cá nhân? [Coverage, FR-004, FR-007, FR-014, SC-005] — Đạt theo D3: đồng bộ thành công thì chuyển thẳng tới câu thiếu đầu tiên (FR-007), không cần thông báo thêm. Thông báo lỗi theo ngôn ngữ hiện tại chỉ dùng khi đồng bộ thất bại hoặc chưa xác định được câu thiếu (contracts/navigation.md). Chuỗi `vi`/`en` cho đang lưu và lỗi nằm trong FR-014 và contracts/navigation.md. Quickstart chạy ca FR-003/FR-004/FR-007 với cả `vi` và `en`.
- [x] CHK012 Yêu cầu nghiệm thu bài thử có xác định được nhãn chính tương ứng với **Xem kết quả** trong tiếng Việt và tiếng Anh, điểm bắt đầu là phản hồi câu cuối, đích là trang kết quả dành cho khách và ngưỡng đúng một lần bấm? [Measurability, FR-013, FR-014, SC-006, Spec §User Story 4]

## Ghi chú rà soát

- Để trống các mục đang chờ người rà soát đối chiếu hoặc cần làm rõ.
- `$speckit-implement` đọc trạng thái checklist làm điều kiện kiểm tra đầu vào. Người rà soát quản lý dấu đánh.
