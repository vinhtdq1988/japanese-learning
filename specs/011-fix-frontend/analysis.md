CRITICAL_OPEN: 0

## Findings

| ID | Mức | Vị trí | Mô tả | Đề xuất sửa |
| --- | --- | --- | --- | --- |
| F-01 | HIGH | [Spec](spec.md) FR-005, US1.3 · [Tasks](tasks.md) T008, T012 | FR-005 và US1.3 chỉ nêu tùy chọn hiệu ứng khi yêu cầu hiện thông báo thành tựu. Theo D1, lần thử lại sau khi mất phản hồi đầu có thể xác nhận lưu mà thiếu `celebrations`. T008 và T012 đã dự kiến hiển thị tóm tắt trong trường hợp này. | Sửa FR-005 và US1.3 để quy định tóm tắt hiện sau khi xác nhận lưu, còn thông báo thành tựu chỉ hiện khi phản hồi có `celebrations` và tùy chọn hiệu ứng đang bật. |
| F-02 | HIGH | [Spec](spec.md) FR-009, US1.7, SC-005, Key Entities · [Plan](plan.md) mục Thiết kế triển khai · [Tasks](tasks.md) T007, T011, T016 | Cụm “liên kết bài còn hiệu lực” chưa xác định có bao gồm bài học thêm. Spec mô tả học thêm tách khỏi danh sách mục chính. T016 dùng ID đơn vị học thêm, còn T011 chỉ đọc tóm tắt khi mở bài nhận snapshot `completed`. T007 chưa chỉ ra loại mục được dùng để kiểm tra mở lại kết quả. | Làm rõ ở bước `specify` loại mục và liên kết được bảo đảm mở lại. Nếu bao gồm học thêm, ghi trong kế hoạch cách định danh phiên đã lưu từ liên kết và mở rộng T007 để kiểm tra ca đó. |
| F-03 | MEDIUM | [Spec](spec.md) FR-006, FR-008, SC-002, US1.4 · [Tasks](tasks.md) T008, T013, T014 | T008 kiểm tra đích điều chỉnh và tóm tắt khi GET đầu tiên sau hoàn tất trả về trạng thái tạm dừng hoặc chưa có kế hoạch. Kỳ vọng ẩn lỗi chung và nút thử lại được ghi rõ cho đường thử lại, còn yêu cầu này áp dụng cả với GET đầu tiên sau lưu và GET sau reload. | Bổ sung hai kỳ vọng phủ định vào mỗi ca trạng thái tương ứng của T008, kể cả GET đầu tiên sau lưu và GET sau reload. Giữ T014 phụ trách đường vào trực tiếp. |
| F-04 | MEDIUM | [Spec](spec.md) FR-009, US1.7, SC-005 · [Tasks](tasks.md) T008–T010 | T008 có đủ tổ hợp đăng xuất hoặc đổi tài khoản với phản hồi hoàn tất hoặc phản hồi kế hoạch tới muộn. Kỳ vọng “không thấy dữ liệu cũ” cần cụ thể hơn để phát hiện trường hợp phản hồi cũ vẫn đổi đường dẫn hoặc ghi đè trạng thái tải của tài khoản hiện tại. | Trong cả bốn ca, sau khi giải phóng phản hồi cũ, kiểm tra đường dẫn hiện tại, trạng thái tải và kế hoạch của tài khoản hiện tại nếu có, cùng với việc khối kết quả cũ vắng mặt. |
| F-05 | MEDIUM | [Spec](spec.md) Edge Cases, FR-007, FR-009 · [Plan](plan.md) mục Thiết kế triển khai · [Tasks](tasks.md) T006, T008–T010 | T008 thử rời bài khi yêu cầu hoàn tất đang chờ. T006 thử đồng bộ câu thiếu trong lúc vẫn ở bài. Chưa có ca kiểm tra phản hồi đồng bộ snapshot đến sau khi rời bài. Kế hoạch nêu điều kiện snapshot khớp phiên, nhưng chưa nói rõ điều kiện hiệu lực của trang ở bước này. | Nêu rõ kiểm tra hiệu lực của route và phiên xác thực trước khi áp dụng snapshot hoặc lỗi đồng bộ. Bổ sung ca trì hoãn snapshot rồi đổi route, kiểm tra câu hỏi, lỗi và điều hướng của màn hình mới. Giữ hành vi chuyển thẳng đến câu thiếu khi đồng bộ thành công theo D3. |
| F-06 | MEDIUM | [Spec](spec.md) FR-002, US2.3, SC-002 · [Plan](plan.md) mục Constitution Check · [Tasks](tasks.md) T014, T016 | “Các trạng thái được phép học thêm” chưa có danh sách hoặc điều kiện tham chiếu đủ cụ thể để xác định ma trận nghiệm thu. T016 mô tả cả đề xuất học thêm và thao tác lấy bài, trong khi T014 chỉ yêu cầu kiểm tra chung nhóm học thêm và việc không tự mở. | Trỏ đến quy tắc hiện hành hoặc liệt kê điều kiện hiển thị từng thao tác theo trạng thái kế hoạch. Ghi vào T014 kỳ vọng hiển thị và mở đúng đích sau khi chủ động chọn cho từng trường hợp được hỗ trợ. |
| F-07 | MEDIUM | [Spec](spec.md) FR-010–FR-013, SC-003, US4.2 · [Tasks](tasks.md) T020, T022 | T020 liệt kê phép đo ở bốn độ rộng nhưng chưa chỉ rõ các màn hình cần đo. T022 áp dụng bố cục chung cho cả câu hỏi, phản hồi và kết quả bài thử. Vì vậy bước nghiệm thu có thể bỏ sót trang kết quả khách dù task triển khai sửa trang đó. | Ghi trong T020 màn hình và phép đo tương ứng tại từng độ rộng, gồm câu hỏi, phản hồi cuối và trang kết quả khách. |
| F-08 | LOW | [Plan](plan.md) mục Technical Context · [Tasks](tasks.md) T003, T006, T010 | Gói ôn dùng `review_batch` cho loại mục trong kế hoạch và `review` cho loại snapshot phiên. Hai tên phù hợp với hai nguồn dữ liệu, nhưng kế hoạch chỉ liệt kê `review` trong phạm vi chung, làm mờ ranh giới giữa hai trường. | Ghi ánh xạ `item.type: review_batch` sang `session.kind: review` trong kế hoạch và dùng tên trường khi mô tả fixture. |
| F-09 | LOW | [Spec](spec.md) FR-006, FR-008, FR-009, US1.4, US1.6, US2.4 | Quy tắc xử lý tạm dừng, chưa có kế hoạch và giữ kết quả được nhắc lại ở nhiều yêu cầu. Việc diễn đạt lại có thể khiến phạm vi áp dụng lệch nhau khi một yêu cầu được sửa riêng. | Giữ FR-006 làm nguồn cho trạng thái nghiệp vụ và điều hướng, FR-008 cho lỗi tải và thử lại, FR-009 cho vòng đời kết quả. Dùng dẫn chiếu ở các yêu cầu liên quan và giữ các kịch bản nghiệm thu riêng theo cách vào trang. |

## Coverage

| Yêu cầu | Task đối chiếu | Phạm vi phủ và phần còn thiếu |
| --- | --- | --- |
| FR-001 | T003, T008, T013–T015 | Thứ tự ưu tiên, một hành động chính, mở các mục còn lại. |
| FR-002 | T003, T004, T014–T016 | Bốn nhãn theo loại và trạng thái, nhóm học thêm chủ động. Điều kiện hiển thị từng thao tác học thêm cần cụ thể hơn theo F-06. |
| FR-003 | T004, T006, T010 | Phản hồi cuối, nút sửa phụ và phiên đủ câu mở lại. |
| FR-004 | T006, T007, T010, T026 | Khóa khi lưu, thử lại cùng ID, đối chiếu tiến độ với backend thật. |
| FR-005 | T008, T009, T011, T012 | Kết quả tức thời, focus, Back và hiệu ứng. T008/T012 đã xử lý trường hợp thiếu `celebrations` theo D1, còn spec cần cập nhật theo F-01. |
| FR-006 | T003, T008, T013–T015 | Kế hoạch mới, CTA và bốn trạng thái hết việc hoặc không có kế hoạch khả dụng. Cần làm rõ kỳ vọng ẩn lỗi chung và nút thử lại theo F-03. |
| FR-007 | T004, T006, T010 | Lỗi lưu, thử lại, đồng bộ snapshot và chuyển đến câu thiếu đầu tiên. Còn ca phản hồi đồng bộ tới muộn theo F-05. |
| FR-008 | T003, T004, T008, T013–T015 | Lỗi mạng, 5xx, 404 proxy, thử lại riêng kế hoạch và phân loại lại theo phản hồi mới. Còn kỳ vọng trong T008 theo F-03. |
| FR-009 | T007–T009, T011–T015 | Mở lại tóm tắt, reload và bỏ dữ liệu cũ. Cần chốt phạm vi liên kết và bổ sung kỳ vọng cho phản hồi đến muộn theo F-02, F-04 và F-05. |
| FR-010 | T005, T017, T019 | Bốn độ rộng, cột nội dung, khoảng cách, nội dung dài và vị trí nút. |
| FR-011 | T017, T018 | Nút tài liệu ở 360/390 px, vừa khung ở 768 px và hai cột ở 1280 px. |
| FR-012 | T004, T005, T008, T017–T019 | Vùng chạm, thứ tự Tab, focus và phản hồi bằng chữ. |
| FR-013 | T005, T020–T022 | Trang đích, điểm câu cuối, bố cục và bàn phím bài thử. Cần ghi rõ màn hình đo theo F-07. |
| FR-014 | T004, T006, T008, T014, T017, T020, T021, T025 | Chuỗi, thao tác và đích trong hai ngôn ngữ cho luồng có đăng nhập và bài thử. |
| SC-001 | T006, T008, T010–T013 | Một lần bấm để hoàn tất từng loại phiên và thêm một lần để mở mục ưu tiên. |
| SC-002 | T003, T008, T013–T016 | Nhãn, điều hướng, ưu tiên, trạng thái kế hoạch và học thêm chủ động. Còn các chi tiết nghiệm thu theo F-03 và F-06. |
| SC-003 | T005, T017–T019 | Đo cuộn ngang và vùng chạm cho Hôm nay, bài học và trang kết quả đã lưu ở bốn độ rộng. |
| SC-004 | T008, T017–T019 | Bốn thao tác bàn phím, chữ đúng/sai, focus trong phiên và tại tiêu đề kết quả sau khi về Hôm nay. |
| SC-005 | T006–T013, T026 | Lỗi và thử lại, tiến độ chỉ ghi nhận một lần, Back, reload, mở lại tóm tắt và phản hồi cũ. Còn các điểm từ F-02 đến F-05. |
| SC-006 | T020–T022 | Một lần bấm mở kết quả bài thử trong cả hai ngôn ngữ. |

**Yêu cầu chưa có task:** Không có. Cả 14 FR và 6 SC đều có ít nhất một task liên quan, đạt 20/20 theo tiêu chí có liên kết. Một số ca vẫn cần làm rõ như nêu trong bảng.

**Trạng thái theo danh sách cung cấp:** 26/27 task được đánh dấu hoàn thành. T027 là bước dừng dịch vụ thử sau nghiệm thu và vẫn đang mở. Các dấu hoàn thành phản ánh trạng thái trong tài liệu.

## Kết luận

Có 9 finding gồm 0 CRITICAL, 2 HIGH, 5 MEDIUM và 2 LOW. Kế hoạch đã đối chiếu Nguyên tắc I–VI trước và sau thiết kế, đồng thời ghi biện minh riêng cho ngoại lệ React giới hạn ở 011 tại mục Theo dõi độ phức tạp. Giả định D2 phù hợp với việc đưa hồ sơ vào rà soát. Phê duyệt chính thức thuộc quy trình dự án.

Ưu tiên sửa FR-005 và US1.3 để khớp D1, rồi xác định loại liên kết được bảo đảm mở lại kết quả theo FR-009 trước khi chốt nghiệm thu. Báo cáo dựa trên nội dung tài liệu được cung cấp. Trạng thái chạy kiểm thử và dừng dịch vụ chưa được xác minh trong lần rà soát này.
