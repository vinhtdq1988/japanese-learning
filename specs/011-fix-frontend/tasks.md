---
description: "Danh sách công việc triển khai 011-fix-frontend"
---

# Công việc — Cải thiện luồng học hằng ngày trên web

**Đầu vào** [plan.md](plan.md) · [spec.md](spec.md) · [data-model.md](data-model.md) · [research.md](research.md) · [quickstart.md](quickstart.md) · [Hợp đồng điều hướng](contracts/navigation.md) · [Hợp đồng REST](contracts/rest-api.md) · [Hiến pháp v1.2.0](../../.specify/memory/constitution.md)

**Phạm vi triển khai** Dùng client React trong `frontend/` và các hợp đồng hiện hành. Dòng trạng thái và điều kiện phê duyệt trong `spec.md` còn phản ánh thời điểm trước khi có kế hoạch. Theo D2, danh sách này lập trên giả định ngoại lệ React đã được chấp thuận riêng cho các luồng web 011 được biện minh trong `plan.md`.

**Định dạng** `- [ ] T### [P?] [US?] mô tả và đường dẫn file`. `[P]` chỉ các công việc có thể làm song song trong nhóm ghi ở mục Dependencies. `[US#]` chỉ xuất hiện ở công việc thuộc câu chuyện tương ứng. Đường dẫn tính từ gốc kho mã.

**Kiểm thử** Trong từng câu chuyện, cập nhật ca Playwright trước khi sửa hành vi và tái hiện lỗi bằng các kỳ vọng mới. Dùng hồ sơ `vi`/`en` cho người học và tùy chọn ngôn ngữ hiện có cho khách. Kiểm tra cả nhãn, thao tác và đích điều hướng ở những bước thay đổi.

## Phase 1

### Setup — Chuẩn bị môi trường

- [ ] T001 [P] Chuẩn bị Node.js `>=22.12.0 <23`, pnpm `10.30.3`, phụ thuộc frontend và Chromium bằng `pnpm --dir frontend install --frozen-lockfile` và `pnpm --dir frontend exec playwright install chromium` theo `frontend/package.json`, `frontend/pnpm-lock.yaml` và `frontend/playwright.config.ts`.
- [ ] T002 [P] Chuẩn bị phụ thuộc backend và môi trường thử riêng PostgreSQL 16, Mailpit, biến môi trường và dữ liệu seed theo `specs/011-fix-frontend/quickstart.md`, `backend/package.json`, `docker-compose.yml` và `backend/tests/web/prepare.ts`.

## Phase 2

### Foundational — Nền tảng dùng chung

- [ ] T003 [P] Dùng lại DTO REST và quy tắc chọn mục chung cho US1/US2 trong `frontend/src/features/learning/study.ts`. Giữ `id`, `localDate`, `budgetMinutes`, `estimatedMinutes` và mảng `items` có thứ tự. Giữ ràng buộc “`summary` tùy chọn là tổng hợp ngày”, “`suggestedExtra` tùy chọn gồm `id`, `title`, `estMinutes`”, “`type` là `new_unit` hoặc `review_batch`”, “`status` là `pending`, `in_progress` hoặc `completed`”, “`itemCount` có thể là null” và “`masterableUnitId` tùy chọn”. Từ mảng mới chọn `in_progress` đầu tiên, rồi mới xét `pending` đầu tiên. Phân biệt mảng rỗng, mảng có mục và tất cả `completed`, `409 PATH_PAUSED`, `404 NOT_FOUND` của `GET /today` và lỗi tải chung, kể cả 404 proxy thiếu mã nghiệp vụ. Giữ thời lượng theo server và tách ID học thêm khỏi mảng mục chính (FR-001, FR-006, FR-008).
- [ ] T004 [P] Bổ sung hoặc dùng lại chuỗi `vi`/`en` trong `frontend/src/ui/messages.ts` theo `specs/011-fix-frontend/contracts/navigation.md` cho nhãn mở mục, hoàn tất, sửa, xem kết quả, đang lưu, đúng/sai và các trạng thái kế hoạch, lỗi, thử lại. Giữ cơ chế chọn ngôn ngữ hiện hành (FR-002, FR-003, FR-006–008, FR-012–014).
- [ ] T005 [P] Chuẩn hóa quy tắc CSS dùng chung cho cột nội dung, khoảng cách, nút và thông báo trong `frontend/src/ui/styles.css`. Tận dụng lớp hiện hành để nội dung và cụm nút xuống dòng, CTA chính đạt 44 × 44 px và focus nhìn thấy được. Giữ `PracticeLayout`, `PracticeProgress` và `RequestState` làm các thành phần dùng chung cho những màn hình áp dụng ở các phase sau (FR-010–013).

## Phase 3 — US1 · Hoàn tất phiên và biết việc tiếp theo (P1, MVP)

**Mục tiêu** Từ phản hồi cuối, hoàn tất bằng một lần bấm, xem kết quả đã lưu ngay và nhận hành động theo kế hoạch mới.

**Kiểm thử độc lập** Dùng phiên `new_unit`, `review` và `extra` ở câu cuối, có ca mở lại khi đủ câu. Từ phản hồi cuối, bấm **Hoàn tất** một lần, kiểm tra kết quả, focus và Back. Khi còn việc, bấm một lần để mở đúng mục. Thử lỗi lưu, lỗi tải, mở lại kết quả và xác nhận tiến độ chỉ ghi nhận một lần.

### Kiểm thử US1

- [ ] T006 [P] [US1] Cập nhật ca `vi`/`en` trong `frontend/tests/e2e/study.isolated.spec.ts` cho `new_unit`, `review`, `extra`, phản hồi cuối đúng/sai và phiên đủ câu mở lại. Xác nhận **Hoàn tất** là nút chính và **Sửa câu trả lời** là nút phụ trên phản hồi sai. Giữ POST bằng `page.route` để kiểm tra đang lưu, đúng một POST, cả hai nút bị khóa và phản hồi còn mở. Trả 500, kiểm tra lỗi, cả hai nút được bật lại và nút sửa mở đúng câu. Kiểm tra thử lại cùng ID phiên sau lỗi mạng và `409 SESSION_INCOMPLETE` khi snapshot khớp và có câu thiếu, khi sai ID, khi tải lại lỗi hoặc khi thiếu câu chưa xác định được. Kiểm tra cả khoảng chờ đồng bộ, vị trí câu thiếu đầu tiên và khả năng thử lại từ phản hồi cũ (FR-003, FR-004, FR-007, FR-014, SC-001, SC-005).
- [ ] T007 [P] [US1] Mở rộng `frontend/tests/e2e/study.real.spec.ts` bằng dữ liệu seed để kiểm tra kết quả lưu thật mở lại từ mục đã hoàn thành và từ liên kết hợp lệ. Để POST hoàn tất đầu tới backend rồi làm mất phản hồi ở trình duyệt, thử lại cùng ID phiên và đối chiếu tóm tắt cùng API tiến độ trước/sau để xác nhận chỉ ghi nhận một lần (FR-004, FR-009, SC-005).
- [ ] T008 [US1] Kiểm tra Hôm nay trong `frontend/tests/e2e/study.isolated.spec.ts` sau đúng một lần bấm **Hoàn tất** cho từng loại phiên với cả hai ngôn ngữ. Trì hoãn `GET /today` để xác nhận kết quả hiện ngay, focus ở tiêu đề, Back bỏ qua bước gửi và CTA chờ dữ liệu mới. Đổi thứ tự kế hoạch và kiểm tra trên toàn trang Hôm nay, kể cả trong danh sách, chỉ có đúng một hành động mở mục được làm nổi bật. Hành động đó nằm cạnh kết quả và mở đúng mục ưu tiên bằng một lần bấm. Xác nhận các mục trong danh sách vẫn mở được qua liên kết phụ. Với cả `vi` và `en`, kích hoạt **Hoàn tất** bằng bàn phím và xác nhận focus chuyển tới tiêu đề kết quả sau khi Hôm nay mở. Kiểm tra các đích `/progress`, `/path`, `/path/adjust` cho ngày đã xong, danh sách trống, tạm dừng và chưa có kế hoạch, mỗi ca đều giữ tóm tắt phiên. Gây lỗi mạng/5xx, xác nhận thử lại chỉ gửi GET và hai lỗi nghiệp vụ ẩn lỗi chung/nút thử lại. Kiểm tra hiệu ứng bật/tắt và POST thử lại thành công chỉ có tóm tắt khi phản hồi thiếu `celebrations`. Reload khi đang tải hoặc tải lỗi phải ẩn tóm tắt vừa chuyển và gửi GET mới. Kiểm tra rời Hôm nay rồi quay lại, đăng xuất và đổi tài khoản khi phản hồi lưu hoặc tải kế hoạch của tài khoản cũ còn chờ (FR-001, FR-005, FR-006, FR-008, FR-009, FR-014, SC-001, SC-002, SC-004, SC-005).

### Triển khai US1

- [ ] T009 [P] [US1] Tạo bàn giao kết quả một lần trong bộ nhớ phía trên màn hình có khóa theo route trong `frontend/src/app/SessionProvider.tsx` và `frontend/src/app/routes.tsx`, gắn tóm tắt và `sessionId` với ID tài khoản và `generation`. Cho lần mở Hôm nay kế tiếp nhận kết quả vào state của màn hình. Hủy hoặc bỏ qua phản hồi khi route hoặc phiên xác thực hết hiệu lực, xóa khi reload, rời lần hiển thị, đăng xuất hoặc đổi tài khoản. Giữ guard và cơ chế refresh hiện có theo `frontend/src/app/session.ts`, để history và Web Storage nằm ngoài cơ chế bàn giao (FR-005, FR-009).
- [ ] T010 [P] [US1] Cập nhật luồng lưu trong `frontend/src/features/learning/Lesson.tsx` dựa trên snapshot có “`kind` là `new_unit`, `review` hoặc `extra`” và “`answered` gồm `exerciseId`, `isCorrect`”. Dùng cùng thao tác hoàn tất tại phản hồi cuối hoặc khi mở lại phiên đủ câu. Khóa **Hoàn tất** và **Sửa câu trả lời** trong cùng lượt `useMutation` khi lưu và đồng bộ. Gửi lại `POST /sessions/:sessionId/complete` với cùng `sessionId` khi thử lại. Với `409 SESSION_INCOMPLETE`, gọi `POST /sessions` với `planItemId` gốc, chỉ áp dụng snapshot khớp `session.id` và tìm câu thiếu đầu theo thứ tự `exercises` dựa trên `answered`. Khi tìm được, xóa phản hồi/trạng thái sửa cũ và chuyển thẳng đến câu thiếu. Khi đồng bộ lỗi hoặc chưa xác định được câu, báo lỗi theo ngôn ngữ hiện tại, giữ bước và mở lại hai nút nếu còn ở phản hồi sai cuối. Giữ quy tắc `clientEventId` và `isRetry` của thao tác sửa/trả lời (FR-003, FR-004, FR-007).
- [ ] T011 [US1] Nối xác nhận thành công từ nút **Hoàn tất** với bàn giao kết quả và `replace` tới `/today` trong `frontend/src/features/learning/Lesson.tsx`. Kiểm tra route và chủ phiên còn hiệu lực trước khi bàn giao. Khi snapshot mở từ danh sách hoặc liên kết hợp lệ có `status: 'completed'`, dùng `POST /sessions/:sessionId/complete` theo nhánh đọc idempotent và hiển thị `SummaryView` tại trang bài. Giữ xử lý phân quyền, hết phiên và liên kết hết hiệu lực (FR-005, FR-009).
- [ ] T012 [US1] Hiện kết quả đã xác nhận ở đầu `frontend/src/features/learning/Today.tsx`, ngoài `Load` của kế hoạch, dùng `SummaryView` trong `frontend/src/features/learning/StudyFields.tsx`. Đặt focus một lần ở tiêu đề có `tabIndex={-1}`. Dùng `correct`, `total`, `minutesSpent`, `dayCompleted` từ API và giữ quy tắc “`celebrations` tùy phản hồi”, với `dayCompleted` và `achievements` gồm `code`, `name`, `description`. Hiện thành tựu khi phản hồi có `celebrations` và tùy chọn hiệu ứng bật. Nếu thử lại thành công với phản hồi thiếu `celebrations`, hiển thị tóm tắt đã lưu (FR-005, FR-009).
- [ ] T013 [US1] Nối mỗi lần tải mới trong `frontend/src/features/learning/Today.tsx` và `frontend/src/ui/Load.tsx` với phân loại T003. Khi kế hoạch mới còn việc sau lưu, chỉ làm nổi bật một hành động mở mục trên toàn trang. Đặt CTA đó cạnh kết quả và mở `/lesson?item=…` theo mục ưu tiên. Giữ mọi mục trong danh sách mở được qua liên kết phụ, kể cả mục ưu tiên, và đổi các liên kết đang dùng kiểu nút chính sang kiểu liên kết phụ. Dùng `/progress` cho ngày đã xong, `/path` cho danh sách trống và `/path/adjust` với thông báo riêng khi tạm dừng hoặc chưa có kế hoạch. Khi đang tải hoặc lỗi, giữ kết quả và chờ dữ liệu mới trước khi đề xuất mục. Chỉ thử lại `GET /today` khi lỗi tải chung, bỏ dữ liệu đến muộn và ẩn lỗi chung cùng nút thử lại với hai trạng thái nghiệp vụ (FR-001, FR-006, FR-008, FR-009).

## Phase 4 — US2 · Nhận ra việc cần làm từ Hôm nay (P2)

**Mục tiêu** Vào Hôm nay trực tiếp và thấy một hành động chính, với lối mở riêng cho mọi mục còn lại và nhóm học thêm tự chọn.

**Kiểm thử độc lập** Mở Hôm nay trực tiếp với kế hoạch có một mục `pending` trước nhiều mục `in_progress`, sau đó thử kế hoạch chỉ có mục `pending`. Kiểm tra nhãn, thứ tự, các liên kết, lựa chọn học thêm và hai trạng thái nghiệp vụ khi mở trực tiếp, reload hoặc thử tải lại.

### Kiểm thử US2

- [ ] T014 [P] [US2] Cập nhật `frontend/tests/e2e/study.isolated.spec.ts` cho Hôm nay mở trực tiếp bằng `vi`/`en`. Kiểm tra chọn `in_progress` đầu tiên hoặc `pending` đầu tiên, chỉ một CTA chính, bốn nhãn theo loại/trạng thái và các mục khác vẫn mở đúng route. Kiểm tra nhóm học thêm ở các trạng thái được phép và không tự mở. Với `409 PATH_PAUSED` và `404 NOT_FOUND`, thử mở trực tiếp, reload và thử lại từ lỗi tải chung, xác nhận đúng nhãn, đích `/path/adjust`, không còn lỗi chung hay nút thử lại. Phân biệt 404 proxy thiếu mã nghiệp vụ và giữ ca chặn tài khoản lớp (FR-001, FR-002, FR-006, FR-008, FR-009, FR-014, SC-002).

### Triển khai US2

- [ ] T015 [US2] Dùng phân loại và lựa chọn của T003 ở Hôm nay mở trực tiếp trong `frontend/src/features/learning/Today.tsx`. Áp dụng cùng quy tắc với T013 để toàn trang chỉ làm nổi bật một hành động mở mục khi còn việc. Khi mở trực tiếp, đặt CTA ở đầu kế hoạch. Giữ thứ tự danh sách và dùng liên kết phụ `/lesson?item=…` cho từng mục, kể cả mục ưu tiên, với nhãn **Tiếp tục**, **Bắt đầu bài học**, **Bắt đầu ôn tập**, **Xem kết quả** theo `messages[lang]`. Dùng chung trạng thái kế hoạch ở lần mở trực tiếp, reload và thử lại. Khi ghép với US1, đặt CTA duy nhất cạnh kết quả nếu có tóm tắt vừa chuyển (FR-001, FR-002, FR-006, FR-008, FR-009, FR-014).
- [ ] T016 [US2] Giữ ngày, thời lượng, tóm tắt ngày và thao tác đánh dấu thành thạo trong `frontend/src/features/learning/Today.tsx`. Đặt học thêm vào nhóm phụ và chỉ mở theo lựa chọn chủ động. Liên kết đề xuất dùng ID đơn vị từ `suggestedExtra`. Thao tác lấy bài gửi `POST /today/extra` và giữ cách xử lý `404 CONTENT_EXHAUSTED` hiện có (FR-002, SC-002).

## Phase 5 — US3 · Thao tác trên màn hình hẹp và bằng bàn phím (P3)

**Mục tiêu** Hôm nay, phiên học và kết quả dễ đọc ở bốn độ rộng. Có thể mở tài liệu, trả lời, sửa và hoàn tất bằng bàn phím.

**Kiểm thử độc lập** Mở trực tiếp Hôm nay, phiên có đoạn đọc tiếng Nhật và đáp án dài, cùng trang bài có kết quả đã lưu ở 360, 390, 768 và 1280 px. Dùng Tab, Enter và Space để mở tài liệu, trả lời, sửa câu sai và kích hoạt **Hoàn tất**. Kiểm tra focus trong phiên, phản hồi bằng chữ, vùng chạm và độ rộng trang.

### Kiểm thử US3

- [ ] T017 [P] [US3] Thêm fixture nội dung dài và ca Playwright `vi`/`en` trong `frontend/tests/e2e/study.isolated.spec.ts` cho Hôm nay, bài và kết quả đã lưu. Đo `scrollWidth <= clientWidth`, khung nội dung/cụm nút và CTA ≥ 44 × 44 px tại 360, 390, 768, 1280 px. Kiểm tra nút tài liệu ở trước vùng trả lời tại 360/390, trong khung tại 768 và hai cột tại 1280. Dùng Tab/Enter/Space mở tài liệu, trả lời, sửa câu sai và kiểm tra nút **Hoàn tất** kích hoạt được bằng bàn phím trên route phiên hiện có. Kiểm tra thứ tự Tab, focus rõ, bảng tài liệu đang ẩn không nhận Tab và chữ đúng/sai. Mở trực tiếp trang bài có kết quả đã lưu để đo bố cục kết quả (FR-010–012, FR-014, SC-003, SC-004).

### Triển khai US3

- [ ] T018 [US3] Cập nhật `frontend/src/ui/PracticeLayout.tsx` và `frontend/src/ui/styles.css` để nút tài liệu thuộc khối câu hỏi trước vùng trả lời trên màn hình hẹp, vừa khung ở 768 px và tài liệu ở cột bên cạnh tại 1280 px. Giữ thứ tự DOM theo thứ tự đọc, đồng bộ `aria-expanded` với vùng tài liệu và loại thao tác đang ẩn khỏi thứ tự Tab (FR-011, FR-012).
- [ ] T019 [US3] Áp dụng cột và quy tắc dùng chung cho `frontend/src/features/learning/Today.tsx`, `frontend/src/features/learning/Lesson.tsx`, `frontend/src/features/learning/Exercises.tsx` và `frontend/src/features/learning/StudyFields.tsx`. Canh tiêu đề, tiến độ, câu hỏi, phản hồi và cụm nút trong cùng cột. Đặt nút chính sau nội dung liên quan, giữ chữ Nhật, đoạn đọc và đáp án dài trong khung. Dùng điều khiển nhận Tab, focus rõ và phản hồi đúng/sai có chữ theo ngôn ngữ hiện hành (FR-010, FR-012, FR-014).

## Phase 6 — US4 · Xem kết quả bài học thử (P4)

**Mục tiêu** Từ phản hồi cuối toàn lượt, khách mở kết quả bằng một lần bấm và thấy điểm đã tính cả câu cuối.

**Kiểm thử độc lập** Mở bài thử nhiều đơn vị khi chưa đăng nhập bằng `vi` và `en`, hoàn thành đến phản hồi cuối rồi mở `/#/trial/finished`. Kiểm tra điểm, hành vi khi sự kiện lỗi và bố cục ở bốn độ rộng.

### Kiểm thử US4

- [ ] T020 [P] [US4] Mở rộng `frontend/tests/e2e/trial.real.spec.ts` với dữ liệu seed và fixture nhiều đơn vị để kiểm tra cả `vi`/`en`. Xác nhận nhãn **Xem kết quả** / **View results** chỉ có tại phản hồi cuối toàn lượt, một lần bấm mở `/#/trial/finished`, điểm gồm câu cuối và `lesson_completed` được gửi một lần, kể cả ca trang kết quả vẫn mở khi API sự kiện lỗi. Kiểm tra nội dung dài, cụm nút, cuộn ngang, CTA ≥ 44 × 44 px ở 360, 390, 768 và 1280 px, thứ tự Tab, focus và chữ đúng/sai (FR-013, FR-014, SC-006).

### Triển khai US4

- [ ] T021 [US4] Dùng tùy chọn ngôn ngữ khách hiện hành và `GET /trial/content?lang=vi|en` trong `frontend/src/features/trial/TrialLesson.tsx`. Giữ thao tác tiếp tục ở các bước còn câu hoặc đơn vị. Tại phản hồi cuối toàn lượt, dùng **Xem kết quả** / **View results**, chuyển `score` và `total` qua cơ chế hiện hành tới `/trial/finished` với điểm câu cuối được tính một lần. Gửi `POST /trial/events` với `{event: 'lesson_completed'}` một lần khi chọn xem kết quả và mở trang ngay cả khi gửi sự kiện lỗi (FR-013, FR-014).
- [ ] T022 [US4] Áp dụng `PracticeLayout`, `PracticeProgress`, `RequestState` và CSS dùng chung cho câu hỏi, phản hồi và kết quả trong `frontend/src/features/trial/TrialLesson.tsx` và `frontend/src/ui/styles.css`. Kiểm tra xuống dòng, cụm nút, vùng chạm, thứ tự Tab, focus và chữ đúng/sai ở các kích thước và ngôn ngữ yêu cầu (FR-013, FR-014).

## Phase 7 — Polish và nghiệm thu

- [ ] T023 [P] Cập nhật mục học mỗi ngày trong `docs/huong-dan-su-dung/nguoi-hoc-ca-nhan.md` theo luồng mới. Mô tả cách nhận biết mục ưu tiên và chọn mục khác, học thêm chủ động, mở tài liệu ở màn hình hẹp, sửa câu sai và hoàn tất từ phản hồi cuối. Giải thích cách xem lại kết quả sau khi tải lại Hôm nay, thử tải lại kế hoạch và mở Tiến độ, Lộ trình hoặc Điều chỉnh lộ trình theo trạng thái.
- [ ] T024 [P] Cập nhật `docs/huong-dan-su-dung/khach-dung-thu.md` với bước chọn **Xem kết quả** ngay từ phản hồi câu cuối, dẫn tới kết quả bài mẫu và giữ hướng dẫn xếp lớp ở bước riêng.
- [ ] T025 [P] Chạy `pnpm --dir frontend typecheck`, `pnpm --dir frontend build`, `pnpm --dir frontend test:e2e --project=isolated` và `pnpm --dir frontend test:e2e --project=real` theo `specs/011-fix-frontend/quickstart.md` và `frontend/playwright.config.ts`. Chạy hai project Playwright tuần tự vì dùng chung cổng preview. Đối chiếu FR-001–014 và SC-001–006 với các ca chạy `vi`/`en` trong `frontend/tests/e2e/study.isolated.spec.ts`, `frontend/tests/e2e/study.real.spec.ts` và `frontend/tests/e2e/trial.real.spec.ts`.
- [ ] T026 [P] Chạy hai lệnh Vitest của `specs/011-fix-frontend/quickstart.md` trên CSDL riêng cho hồi quy kế hoạch, học thêm, lộ trình, độ khó và SRS trong `backend/tests/unit/daily-plan.test.ts`, `backend/tests/unit/daily-plan-extra.test.ts`, `backend/tests/unit/path.test.ts`, `backend/tests/unit/difficulty-weakness.test.ts`, `backend/tests/unit/srs.test.ts`, cùng hồi quy bài học, ôn tập, tiến độ và đồng thời trong `backend/tests/integration/us2-lesson.test.ts`, `backend/tests/integration/us3-review.test.ts`, `backend/tests/integration/us4-progress.test.ts`, `backend/tests/integration/concurrency.test.ts`. Xác nhận các ca DB thực sự chạy.
- [ ] T027 Sau khi nghiệm thu xong, chạy `docker compose -p jl-web-e2e stop db mailpit` theo `specs/011-fix-frontend/quickstart.md` để dừng dịch vụ thử trong `docker-compose.yml`.

## Dependencies

### Thứ tự thực hiện

- **Giữa các phase.** Setup → Foundational → các câu chuyện → Polish. Thứ tự tích hợp mặc định là US1 → US2 → US3 → US4. Chạy riêng ca của từng câu chuyện trước khi chuyển phase.
- **US1.** Bắt đầu sau T003–T005. T006 và T007 có thể soạn song song, T008 tiếp sau T006 vì cùng file kiểm thử. Sau khi có các ca tái hiện lỗi, T009 và T010 có thể triển khai song song với hành vi bàn giao nối ở T011. T011 cần cả hai, T012 cần T011 và T013 cần T012 cùng T003.
- **US2.** T014 → T015 → T016. Có thể nghiệm thu độc lập bằng cách mở Hôm nay trực tiếp dựa trên T003–T005. Khi tích hợp chung, làm T015 và T016 sau T013 vì cùng sửa `Today.tsx`, rồi chạy cả ca Hôm nay trực tiếp và ca trở về sau lưu.
- **US3.** T017 → T018 → T019. Nghiệm thu độc lập trên các route hiện có sau Foundational. Kiểm tra bàn phím tới lúc kích hoạt **Hoàn tất** trên trang phiên và mở trực tiếp trang bài có kết quả đã lưu để kiểm tra bố cục. T008 của US1 kiểm tra chuyển focus tới tiêu đề kết quả trên Hôm nay sau khi hoàn tất bằng bàn phím. Khi ghép thay đổi, thực hiện T019 sau các thay đổi cùng file của US1/US2.
- **US4.** T020 → T021 → T022. Nghiệm thu khách độc lập với luồng xác thực. Khi tích hợp chung, xếp T022 sau T018 vì dùng chung `PracticeLayout` và `styles.css`.
- **Polish.** T023 và T024 dùng các hành vi đã nghiệm thu của từng vai trò. T025 và T026 chỉ chạy đồng thời khi Vitest dùng CSDL riêng theo quickstart. T027 theo sau cả hai.

## Ví dụ chạy song song

| Phạm vi | Công việc có thể làm cùng lúc | Điều kiện |
| --- | --- | --- |
| Setup và Foundational | T001 với T002. Sau Setup, T003, T004 và T005 có thể chia theo file. | Mỗi nhóm bắt đầu sau khi phase trước hoàn tất. |
| US1 | T006 và T007. Sau các ca tái hiện, T009 và T010. | Ghép luồng tại T011 sau khi T009 và T010 hoàn tất. |
| US2 và US4 | Soạn T014 ở `study.isolated.spec.ts` trong khi soạn T020 ở `trial.real.spec.ts`. | T006 và T008 đã sửa xong file cô lập. |
| US3 và US4 | Soạn T017 ở `study.isolated.spec.ts` trong khi soạn T020 ở `trial.real.spec.ts`. | T014 đã sửa xong file cô lập. Nếu T020 đã xong, có thể soạn T017 trong khi triển khai T021. |
| Polish | T023 và T024. T025 và T026 có thể chạy đồng thời. | Tách CSDL Vitest khỏi CSDL Playwright khi chạy đồng thời. |

## Chiến lược MVP và bàn giao

1. Hoàn tất Setup và Foundational. Triển khai US1 và nghiệm thu riêng cả ba loại phiên, gồm một lần bấm hoàn tất, kết quả tức thời, một lần bấm mở mục ưu tiên, phục hồi lỗi và tiến độ chỉ ghi nhận một lần.
2. Bổ sung US2 và nghiệm thu Hôm nay từ lần mở trực tiếp. Chạy lại ca trở về Hôm nay từ US1 để xác nhận dùng cùng quy tắc chọn bước tiếp theo.
3. Bổ sung US3 rồi US4, nghiệm thu ở bốn kích thước và hai ngôn ngữ theo từng câu chuyện.
4. Hoàn tất hướng dẫn theo vai trò và nghiệm thu toàn bộ theo `quickstart.md`.
