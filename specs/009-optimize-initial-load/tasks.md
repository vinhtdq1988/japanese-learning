# Đầu việc: Tối ưu thời gian tải lần đầu

**Đầu vào** — [Đặc tả](spec.md), [kế hoạch](plan.md), [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng UI](contracts/startup-ui.md), [hướng dẫn nghiệm thu](quickstart.md).

Mỗi đầu việc dùng đường dẫn tương đối từ thư mục gốc. `[P]` đánh dấu công việc có thể chạy song song sau khi hoàn thành các phụ thuộc nêu bên dưới. Kết quả đo và trình duyệt thử nghiệm chỉ dùng tài khoản tổng hợp.

## Giai đoạn 1 — Chuẩn bị

- [X] T001 Chốt revision nền trước mọi thay đổi mã, pin Flutter và Chrome, chạy bản release cùng origin với HTTPS bằng thiết lập trong `client/Dockerfile`, `client/nginx.conf` và `docker-compose.yml` hoặc phương án cục bộ tương đương được ghi lại, rồi ghi hostname, thiết bị, viewport, ngôn ngữ, cấu hình mạng, timeout và phiên bản vào `specs/009-optimize-initial-load/quickstart.md`.
- [X] T002 Chuẩn bị và kiểm tra dữ liệu mẫu trong môi trường thử nghiệm theo `specs/009-optimize-initial-load/quickstart.md`: khách chưa có phiên, người học có bài chưa bắt đầu, người học có kế hoạch rỗng, phiên hết hạn và tài khoản chờ xóa. Khôi phục trạng thái bài giữa các lượt và ghi điều kiện giữ cùng ngày học, tài khoản, dữ liệu và trạng thái backend giữa hai bản.

## Giai đoạn 2 — Nền tảng chung

- [X] T003 Chuẩn hóa quy trình đo từ Chrome theo `specs/009-optimize-initial-load/quickstart.md` và `specs/009-optimize-initial-load/contracts/startup-ui.md`: bỏ qua cache và service worker, giữ riêng trạng thái đăng nhập đã chuẩn bị, dùng đồng hồ của cùng lượt điều hướng, nhận dạng nội dung Flutter đang hiển thị và xác minh thao tác thật. Dùng cùng quy trình trên cả hai bản, ghi lần sai đích, timeout hoặc thao tác thất bại là thất bại.
- [X] T004 [P] Chuẩn bị biểu mẫu và thu số đo nền của khách trong `specs/009-optimize-initial-load/guest-measurements.md`. Áp dụng nguyên văn các quy tắc “Mỗi nhóm có tối thiểu 30 lượt, điều kiện so sánh trước/sau tương đương.” và “Một kết quả mỗi lượt, lấy thời gian từ cùng đồng hồ. Báo cáo không chứa token, thông tin tài khoản hay dữ liệu học cá nhân.”
- [X] T005 [P] Chuẩn bị biểu mẫu và thu số đo nền của người học có phiên hợp lệ trong `specs/009-optimize-initial-load/learner-measurements.md`. Áp dụng nguyên văn các quy tắc “Mỗi nhóm có tối thiểu 30 lượt, điều kiện so sánh trước/sau tương đương.” và “Một kết quả mỗi lượt, lấy thời gian từ cùng đồng hồ. Báo cáo không chứa token, thông tin tài khoản hay dữ liệu học cá nhân.”
- [X] T006 Thu waterfall riêng và đối chiếu hai bản ghi nền tại `specs/009-optimize-initial-load/guest-measurements.md` và `specs/009-optimize-initial-load/learner-measurements.md`. Ghi thời gian và byte truyền cho HTML, bootstrap, mã Flutter, CanvasKit/phông, khôi phục phiên, `/today` và khung hình sẵn sàng. Xác định nút thắt chung và phần riêng của Hôm nay trước khi sửa.

## Giai đoạn 3 — US1: Khách mở ứng dụng và thấy cách bắt đầu (P1)

**Mục tiêu** — Khách thấy trang giới thiệu và dùng được nút đăng nhập/đăng ký. Mở thẳng liên kết đăng nhập đến đúng biểu mẫu.

**Kiểm thử độc lập** — Trên bản release, mở địa chỉ gốc trong ngữ cảnh tải nguội không phiên. Xác minh cả hai nút dẫn đúng biểu mẫu trong các lượt riêng. Mở trực tiếp địa chỉ đăng nhập, xác nhận nhập được. Đo lại luồng gốc theo SC-001 và SC-003.

- [X] T007 [P] [US1] Ghi kết quả trước sửa cho địa chỉ gốc, hai nút, liên kết đăng nhập trực tiếp và liên kết sâu trong các trạng thái phiên hết hạn, chờ xóa và thiếu quyền theo `specs/009-optimize-initial-load/contracts/startup-ui.md`. Mở rộng `client/test/router_redirect_test.dart` để bảo vệ quy tắc giữ đích khi phiên đang được khôi phục nếu tái hiện được lỗi chuyển hướng.
- [X] T008 [US1] Giữ hoặc sửa luồng chuyển hướng qua trạng thái đọc phiên trong `client/lib/router.dart` và `client/lib/router_paths.dart` theo kết quả T007. Áp dụng “Đích giữ qua lần khôi phục. Đích quay lại được kiểm tra bằng quy tắc điều hướng hiện hành. Xóa trạng thái khởi động khi xử lý xong.” Giữ ưu tiên của quy tắc phân quyền và luồng khôi phục tài khoản.
- [X] T009 [US1] Chọn thử nghiệm theo T006 và đo lại sau mỗi thay đổi. Nếu mã lớn nằm trên đường tải chính, thử tách tải nhóm tuyến ngoài hai hành trình trong `client/lib/router.dart`. Nếu tài nguyên tĩnh chiếm ưu thế, thử tối ưu tài nguyên hoặc preload được xác minh trong `client/web/index.html`, `client/pubspec.yaml` hoặc `client/nginx.conf`. Kiểm tra tuyến tải muộn qua lần cập nhật bản, tài nguyên cùng origin, chữ Nhật và CSP theo `backend/tests/unit/web-csp.test.ts`. Ghi bằng chứng và phương án được giữ trong `specs/009-optimize-initial-load/guest-measurements.md`.
- [X] T010 [US1] Chạy checkpoint độc lập cho khách theo `specs/009-optimize-initial-load/quickstart.md` và ghi kết quả chức năng, p75 và tỷ lệ thành công trong `specs/009-optimize-initial-load/guest-measurements.md`. Nếu chưa đạt, dùng trace mới để chọn phép thử tiếp theo trước khi chốt phương án.

## Giai đoạn 4 — US2: Người học mở Hôm nay và bắt đầu học (P1)

**Mục tiêu** — Hiển thị đúng kế hoạch theo phiên và ngày, và mở được bài. Kế hoạch rỗng và lỗi tải có phản hồi phù hợp.

**Kiểm thử độc lập** — Giữ phiên hợp lệ và bỏ qua tài nguyên đã lưu đệm, mở địa chỉ gốc, kiểm tra kế hoạch và mở đúng bài. Lặp với fixture rỗng và với lời gọi kế hoạch thất bại rồi thử lại. Đo p75 và tỷ lệ thành công cho fixture có bài, theo SC-002 và SC-003.

- [X] T011 [P] [US2] Xác nhận hành vi kế hoạch đúng tài khoản, nút mở đúng bài, trạng thái rỗng, đang tải, lỗi và thử lại bằng quy trình trong `specs/009-optimize-initial-load/quickstart.md`. Dùng `client/integration_test/us2_lesson_test.dart` cho luồng học sẵn có và bổ sung hồi quy ở đó nếu thay đổi làm lộ thiếu sót cụ thể.
- [X] T012 [US2] Giữ hoặc khôi phục hành vi retry hiện có của `todayProvider` trong `client/lib/presentation/today/today_screen.dart` và `client/lib/data/learning_repository.dart` theo kết quả T011. Áp dụng “Chỉ nội dung thuộc phiên hiện tại mới được hiển thị. Phân biệt đang tải, lỗi, kế hoạch rỗng và kế hoạch có bài.” và “Điều hướng hoặc đổi phiên phải làm mất hiệu lực kết quả đang chờ thuộc phiên/đích cũ.”
- [X] T013 [US2] Nếu trace cho thấy truy vấn phụ cạnh tranh với kế hoạch, thử ưu tiên dữ liệu Hôm nay trong `client/lib/presentation/today/today_screen.dart` và `client/lib/data/learning_repository.dart`. Nếu thấy đọc hồ sơ trùng, thử chia sẻ yêu cầu đang chạy theo định danh phiên với `client/lib/data/language_sync.dart` và `client/lib/data/account_repository.dart`. Xác nhận vẫn làm mới hồ sơ, đồng bộ ngôn ngữ và hiện đúng thông báo lớp khi dữ liệu phụ đến muộn. Ghi kết quả hoặc lý do không cần chỉnh trong `specs/009-optimize-initial-load/learner-measurements.md`.
- [X] T014 [US2] Nếu trace chỉ ra `/today` là nút thắt sau T013, tách thời gian đọc kế hoạch có sẵn và thời gian lập kế hoạch trong `backend/src/services/daily-plan.ts`. Chỉ giữ thay đổi thứ tự đọc có bằng chứng cải thiện và giữ nguyên DTO, phân quyền, tính đúng đắn của kế hoạch. Ghi bằng chứng hoặc lý do dừng trong `specs/009-optimize-initial-load/learner-measurements.md`.
- [X] T015 [US2] Chạy checkpoint độc lập cho người học theo `specs/009-optimize-initial-load/quickstart.md` và ghi kết quả chức năng, p75 và tỷ lệ thành công trong `specs/009-optimize-initial-load/learner-measurements.md`. Nếu chưa đạt, điều tra chặng chậm nhất trước khi chốt phương án.

## Giai đoạn 5 — Hoàn thiện và nghiệm thu chung

- [X] T016 [P] Trên bản release kết hợp, kiểm tra phiên hết hạn, tài khoản chờ xóa, liên kết sâu được phép và bị giới hạn, không lộ dữ liệu riêng, lỗi kế hoạch/thử lại và mở lại sau khi có mạng theo `specs/009-optimize-initial-load/quickstart.md`. Ghi ca, kết quả và bằng chứng SC-004 trong `specs/009-optimize-initial-load/acceptance.md`.
- [X] T017 [P] Chạy `flutter analyze`, `flutter test` với `client/pubspec.yaml` và kiểm thử `backend/tests/unit/web-csp.test.ts`. Xác minh Console, chữ Nhật, tài nguyên cùng origin và tuyến tải muộn qua bản release cập nhật. Ghi kết quả vào `specs/009-optimize-initial-load/release-regressions.md`.
- [X] T018 Đo lại cả hai luồng trên cùng bản release cuối theo `specs/009-optimize-initial-load/quickstart.md`. Ghi ít nhất 30 lượt mỗi luồng và đối chiếu baseline trong `specs/009-optimize-initial-load/guest-measurements.md` và `specs/009-optimize-initial-load/learner-measurements.md`. Áp dụng “Với n lượt thành công, sắp thời lượng tăng dần và lấy p75 tại vị trí ceil(0,75 × n), đếm từ 1. Tỷ lệ thành công tính trên mọi lượt đã bắt đầu. Nhóm không có lượt thành công thiếu giá trị p75 và trượt nghiệm thu.”
- [X] T019 Tổng hợp kết quả theo FR-001–FR-005 và SC-001–SC-004 trong `specs/009-optimize-initial-load/acceptance.md`. Chỉ đánh dấu đạt khi từng luồng giảm p75 ít nhất 25%, đạt tỷ lệ thành công ít nhất 95%, và toàn bộ trường hợp biên đạt. Nếu chưa đạt, ghi chặng chậm hoặc hồi quy, xử lý theo kết quả và đo lại bản cuối.

## Phụ thuộc và thứ tự

- T001 → T002 → T003 → (T004 ∥ T005) → T006.
- Sau T006, US1 đi theo T007 → T008 → T009 → T010. US2 đi theo T011 → T012 → T013 → T014 → T015. Hai luồng có thể kiểm thử độc lập. T008 và T009 có chung router nên chạy tuần tự. Chốt thay đổi bootstrap chung của T009 trước khi chốt checkpoint T015 để số đo người học phản ánh bản chung.
- Sau T010 và T015, T016 và T017 có thể chạy song song. Chạy T018 trên cùng bản release cuối và hoàn thành T019 sau khi có đủ ba kết quả.
- Dùng hai phiên trình duyệt riêng cho kiểm tra song song. Thu số hiệu năng tuần tự trên máy đo khi việc chạy song song có thể tạo tải cạnh tranh.

## Ví dụ chạy song song

- **US1** — Chạy T007 cho địa chỉ gốc và đăng nhập trực tiếp trong khi T011 xác minh hành trình Hôm nay trên fixture riêng.
- **US2** — Sau T006, chạy T011 trên bộ dữ liệu người học trong khi US1 làm T007 trên hồ sơ khách. Sau khi cả hai kiểm tra xong, T012 và T008 có thể được thực hiện song song vì chỉnh các tệp khác nhau.

## Chiến lược triển khai

MVP kiểm chứng là nền tảng đo và US1, vì luồng khách đơn giản hơn để xác minh tác động của bootstrap. Tiếp theo hoàn thành US2 và hồi quy toàn bộ trên bản release kết hợp. Hai story đều P1 và đều cần đạt trước khi nghiệm thu feature.
