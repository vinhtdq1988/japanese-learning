CRITICAL_OPEN: 0

## Findings

| ID | Mức | Vị trí | Mô tả | Đề xuất sửa |
| --- | --- | --- | --- | --- |
| F-01 | HIGH | spec.md §§ Trạng thái, Hướng đề xuất, Điều kiện phê duyệt · plan.md § Cổng sau thiết kế · tasks.md § Phạm vi triển khai · Hiến pháp § Quản trị | Spec vẫn ghi chưa có kế hoạch và đang bị chặn. Plan đã có đối chiếu I–VI trước và sau thiết kế, cùng biện minh cho ngoại lệ React. Tasks áp dụng giả định D2, còn cổng sau thiết kế chỉ ghi đủ điều kiện đưa vào rà soát. Ba tài liệu thể hiện các trạng thái khác nhau. | Đồng bộ trạng thái với biện minh hiện có và ghi rõ giả định chấp thuận D2 chỉ áp dụng cho các luồng web 011. Giữ thông tin phê duyệt thực tế theo hồ sơ rà soát của dự án. |
| F-02 | HIGH | FR-005 · US1.3 · T008, T012 · contracts/rest-api.md § hoàn tất phiên | Câu chữ trong spec có thể được hiểu là thông báo thành tựu phải hiện sau mọi xác nhận lưu nếu hiệu ứng bật. Khi phản hồi đầu bị mất, lần gửi lại có thể chỉ trả tóm tắt. Plan và tasks áp dụng điều kiện của D1. | Ghi rõ trong FR-005 và US1.3 rằng thành tựu chỉ hiển thị nếu phản hồi có `celebrations` và hiệu ứng bật. Giữ ca T008 xác nhận tóm tắt vẫn hiện khi phản hồi gửi lại thiếu trường đó. |
| F-03 | HIGH | FR-008 · T003, T013, T014 · frontend/src/ui/Load.tsx | T003 phân loại 404 proxy thiếu mã nghiệp vụ là lỗi tải chung. Nếu Hôm nay chỉ bỏ nhánh xử lý 404 đặc biệt rồi trả quyền hiển thị lỗi về `Load`, fallback hiện tại vẫn hiện lỗi không tìm thấy và nút Quay lại mà không cho thử tải kế hoạch. T014 yêu cầu phân biệt hai loại 404 nhưng chưa nêu rõ hành vi khi bấm thử lại sau 404 proxy. | T013 chỉ rõ cách Hôm nay đưa 404 proxy vào nhánh có nút thử lại và giữ hành vi 404 của các route khác. T014 xác nhận bấm nút gửi thêm đúng một GET kế hoạch. |
| F-04 | HIGH | FR-007 · plan.md § Thiết kế triển khai · T006, T010 · data-model.md § chuyển trạng thái khi đang lưu | T010 yêu cầu tìm và mở câu thiếu đầu tiên theo snapshot. T006 kiểm tra vị trí được mở nhưng chưa yêu cầu tiếp tục đến lúc lưu thành công khi snapshot mới khác tập câu đã xác nhận ở client. Một luồng chỉ đổi câu đang hiển thị có thể vượt qua ca này dù tiếp tục chọn sai câu hoặc báo thiếu khi hoàn tất lại. | T010 nêu rõ cập nhật tập câu đã xác nhận từ snapshot khớp phiên trước khi tiếp tục. T006 dùng snapshot có nhiều câu thiếu hoặc thay đổi tập `answered`, trả lời các câu thiếu rồi hoàn tất. Giữ hành vi chuyển thẳng theo D3. |
| F-05 | MEDIUM | FR-005, FR-009 · spec.md § Rời phiên hoặc đổi tài khoản trong lúc chờ · T008, T009, T011 | T009/T011 kiểm tra hiệu lực route và tài khoản trước khi chuyển kết quả. T008 có ca rời Hôm nay sau khi đã chuyển và ca đổi tài khoản, nhưng chưa yêu cầu rời trang bài khi POST còn chờ trong cùng tài khoản. Ca đổi tài khoản có thể đạt chỉ nhờ kiểm tra `generation`. | Bổ sung ca giữ POST, chuyển sang bài khác trong cùng tài khoản rồi trả phản hồi cũ. Xác nhận trang hiện tại không bị chuyển hướng và Hôm nay không nhận tóm tắt cũ khi mở sau đó. |
| F-06 | MEDIUM | FR-006, FR-008 · US1.4, US1.6 · T008, T013, T014 | T008 mô tả lỗi chung và lỗi nghiệp vụ sau khi lưu. T014 mô tả chuyển lỗi chung sang trạng thái nghiệp vụ qua nút thử lại khi mở trực tiếp. Chưa có kỳ vọng rõ cho cùng chuyển tiếp khi đang giữ tóm tắt vừa lưu. | Bổ sung vào T008 ca GET đầu lỗi, lần thử tải lại trả `PATH_PAUSED` hoặc `NOT_FOUND`. Xác nhận tóm tắt vẫn hiện, hành động chuyển sang `/path/adjust`, lỗi chung và nút thử lại biến mất, và lần thử lại không phát sinh POST hoàn tất. |
| F-07 | MEDIUM | FR-002, FR-014 · T004, T008, T013–T015 | T014 yêu cầu bốn nhãn theo loại và trạng thái khi mở Hôm nay trực tiếp. T008 nêu hai ngôn ngữ và CTA cạnh tóm tắt nhưng chưa yêu cầu khẳng định CTA này dùng đúng nhãn theo trạng thái của mục ưu tiên. T015 diễn đạt bốn nhãn trong phần liên kết danh sách. | Dùng chung quy tắc chọn nhãn cho CTA và liên kết danh sách. T008 kiểm tra nhãn chính xác ở cả hai ngôn ngữ khi mục kế tiếp đang làm, là bài chưa bắt đầu hoặc là gói ôn chưa bắt đầu. |
| F-08 | MEDIUM | FR-010–012 · SC-003 · T005, T017, T019 | T017 đo vùng chạm, giới hạn khung và cuộn ngang. Các kỳ vọng chưa kiểm tra trực tiếp việc tiêu đề, thanh tiến độ, câu hỏi, phản hồi và cụm nút canh cùng cột hoặc nút chính nằm sau nội dung liên quan theo FR-010. Cả hai lỗi vẫn có thể xảy ra khi trang không cuộn ngang. | Thêm kỳ vọng về canh cột và thứ tự nội dung vào ca T017, với mẫu đang trả lời và mẫu đang xem phản hồi. Dùng cùng quy tắc lề, nút và trạng thái đã chọn ở T005/T019 làm tiêu chí so sánh. |
| F-09 | MEDIUM | FR-013, SC-006 · T020, T021 · contracts/navigation.md § bài thử | T020 yêu cầu tính cả điểm câu cuối và gửi sự kiện một lần, nhưng chưa yêu cầu xác nhận câu cuối sai giữ nguyên tử số hay kích hoạt lặp vẫn chỉ gửi một sự kiện. Ca một lần bấm với câu cuối đúng có thể bỏ sót cộng điểm vô điều kiện hoặc gửi lặp. | Kiểm thử điểm với câu cuối đúng và sai. Kiểm tra kích hoạt lặp nhanh ở phản hồi cuối nếu câu lệnh gửi sự kiện có thể được gọi lại trước khi route đổi. Giữ ca lỗi sự kiện vẫn mở kết quả. |
| F-10 | MEDIUM | tasks.md T013, T015 · Dependencies § US2 | Cả hai task giao việc phân loại kế hoạch, hiển thị CTA duy nhất và đổi liên kết danh sách trong cùng `Today.tsx`. Thứ tự đã xử lý xung đột file, nhưng trách nhiệm triển khai còn trùng và có thể sinh hai nhánh render khác nhau. | Giao T013 phần hiển thị dùng chung và T015 phần tích hợp lần vào Hôm nay trực tiếp với vị trí CTA mặc định. Giữ ca nghiệm thu cho cả lần vào trực tiếp và lần trở về sau lưu. |
| F-11 | MEDIUM | tasks.md Dependencies §§ Giữa các phase, US3, US4 · Ví dụ chạy song song | Quy tắc chung yêu cầu chạy ca của từng câu chuyện trước khi chuyển phase. Ví dụ lại cho soạn T020 và triển khai T021 khi US3 còn làm. Đồng thời T022 chỉ được ghi là sau T018 dù T005/T018/T022 đều chạm CSS dùng chung, còn T019 áp dụng quy tắc bố cục cho màn hình xác thực. | Ghi rõ thứ tự tuần tự áp dụng lúc tích hợp và nghiệm thu, cùng các task được chuẩn bị trước. Chốt điều kiện bắt đầu T022 sau khi thay đổi bố cục dùng chung của US3 đã được tích hợp theo thứ tự đã chọn. |
| F-12 | LOW | spec.md § Key Entities · FR-006, FR-008 · plan.md § Thiết kế triển khai · T003 | Thực thể Kế hoạch ngày liệt kê tạm dừng như trạng thái của kế hoạch, bỏ thiếu trường hợp chưa có kế hoạch. FR và thiết kế phân biệt hai phản hồi nghiệp vụ này với kế hoạch trả thành công có danh sách trống. | Tách trạng thái của dữ liệu kế hoạch khỏi kết quả tải trên Hôm nay. Ghi rõ ba kết quả thành công có kế hoạch và hai kết quả nghiệp vụ riêng. |

## Coverage

Bảng liệt kê task triển khai và nghiệm thu trực tiếp. T025 chạy kiểm tra tổng hợp cho toàn bộ FR và SC.

| Yêu cầu | Task | Độ phủ và phần còn hở |
| --- | --- | --- |
| FR-001 — Ưu tiên mục và lối mở danh sách | T003, T008, T013–T015 | Có ca thứ tự, tính lại và CTA duy nhất. F-10 chỉ ra phần triển khai trùng. |
| FR-002 — Nhãn mục và học thêm | T004, T008, T014–T016 | Phủ thao tác trực tiếp và học thêm tự chọn. F-07 về nhãn cạnh kết quả. |
| FR-003 — Hoàn tất tại phản hồi cuối hoặc khi mở lại | T004, T006, T010 | Có ca cho ba loại phiên, phản hồi đúng/sai và phiên đủ câu mở lại. |
| FR-004 — Khóa gửi và ghi nhận một lần | T006, T007, T010, T026 | Có ca giữ POST, thử lại cùng ID và đối chiếu tiến độ với API thật. |
| FR-005 — Điều hướng, tóm tắt, focus, thành tựu và Back | T008, T009, T011, T012 | Phủ luồng chính. F-02 về điều kiện thành tựu và F-05 về rời phiên trong lúc chờ. |
| FR-006 — Kế hoạch mới và hành động tương ứng | T003, T004, T008, T013–T015 | Phủ các trạng thái kế hoạch. F-06 về thử lại khi còn tóm tắt vừa lưu. |
| FR-007 — Lỗi lưu và đồng bộ câu còn thiếu | T004, T006, T010 | Có ca đồng bộ thành công và thất bại. F-04 về tiếp tục hoàn tất từ snapshot mới. |
| FR-008 — Lỗi tải, thử GET riêng và chờ dữ liệu mới | T003, T004, T008, T013–T015 | Phủ lỗi mạng/5xx và phản hồi nghiệp vụ. F-03 và F-06 về 404 proxy và chuyển trạng thái sau thử lại. |
| FR-009 — Mở lại, reload, đăng xuất và đổi tài khoản | T007–T009, T011–T015 | Phủ mở lại từ danh sách và liên kết, reload và dữ liệu tài khoản cũ. F-05 về đổi route trong cùng tài khoản. |
| FR-010 — Bố cục nhất quán và nội dung dài | T005, T017, T019 | Có phép đo ở bốn độ rộng. F-08 về canh cột và thứ tự nút. |
| FR-011 — Vị trí tài liệu theo độ rộng | T017, T018 | Có kỳ vọng ở 360, 390, 768 và 1280 px. |
| FR-012 — Vùng chạm, bàn phím, focus và phản hồi | T004, T005, T008, T017–T019 | Có ca cho bốn thao tác bàn phím, vùng chạm và phản hồi có chữ. |
| FR-013 — Bố cục và kết quả học thử | T004, T005, T020–T022 | Có ca bốn độ rộng và một lần bấm mở kết quả khách. F-09 về điểm và gửi sự kiện. |
| FR-014 — Nghiệm thu tự động vi/en | T004, T006, T008, T014, T017, T020 | Có ca cho người học và khách. F-07 về nhãn CTA sau khi lưu. |
| SC-001 — Một lần hoàn tất, một lần mở mục kế tiếp | T006, T008, T010–T013 | Có kịch bản cho ba loại phiên và mục ưu tiên từ kế hoạch mới. |
| SC-002 — Ưu tiên, trạng thái, điều hướng và học thêm | T003, T008, T013–T016 | Có ca mở trực tiếp, reload và trở về sau lưu. F-06 và F-07 về nghiệm thu tích hợp. |
| SC-003 — Bốn độ rộng, không cuộn ngang, vùng chạm | T005, T017, T019 | Có phép đo trực tiếp cuộn ngang và vùng chạm ở cả bốn độ rộng. |
| SC-004 — Bàn phím và focus trong hai ngôn ngữ | T008, T012, T017–T019 | Có ca thao tác trong bài và ca chuyển focus sau điều hướng. |
| SC-005 — Phục hồi lỗi, ghi nhận một lần, vòng đời kết quả | T006–T013, T026 | Có ca lỗi và đối chiếu tiến độ. F-04–F-06 về các chuyển tiếp cần kiểm tra thêm. |
| SC-006 — Mở kết quả khách bằng một lần bấm trong vi/en | T020, T021 | Có ca xác nhận nhãn và trang đích trong cả hai ngôn ngữ. |

**Yêu cầu chưa có task** Không có. Cả 14 FR và 6 SC đều có ít nhất một task liên quan trong tổng số 27 task. Các dòng có finding chỉ ra phần triển khai hoặc nghiệm thu cần làm rõ.

## Kết luận

Có 12 phát hiện gồm 4 HIGH, 7 MEDIUM và 1 LOW. Theo giả định D2 của lần rà soát này, biện minh trong kế hoạch xử lý xung đột Flutter cho phạm vi web 011 theo mục Quản trị. Kế hoạch có đối chiếu I–VI trước và sau thiết kế, đồng thời T026 có hồi quy tự động cho Learning Engine. Tình trạng phê duyệt thực tế cần đối chiếu với hồ sơ rà soát dự án khi đồng bộ tài liệu ở F-01.

Ưu tiên đồng bộ trạng thái phê duyệt và điều kiện thông báo thành tựu, sau đó chốt hành vi thử lại đối với 404 proxy và ca hoàn tất sau khi đồng bộ câu thiếu. Phạm vi xác minh của báo cáo là phân tích tài liệu đối chiếu với mã nguồn liên quan. Các hành vi chạy thực tế thuộc nghiệm thu T025–T026.
