# Công việc triển khai frontend web học tiếng Nhật

**Tính năng** `010-rebuild-web-pwa` · [Đặc tả](spec.md) · [Kế hoạch](plan.md) · [Mô hình dữ liệu](data-model.md) · [Điều hướng](contracts/navigation.md) · [REST](contracts/rest-api.md) · [Nghiệm thu](quickstart.md)

## Pha 1. Khởi tạo package

Dùng các đường dẫn tính từ gốc kho mã. `[P]` đánh dấu các việc có thể làm đồng thời trong cùng nhóm sau khi đủ điều kiện ở cuối tài liệu.

- [X] T001 Tạo package độc lập trong `frontend/package.json` và `frontend/pnpm-lock.yaml` với Node 22 LTS ≥22.12, pnpm 10.30.3, React 19, TypeScript, Vite 8, Tailwind 4, plugin Vite của Tailwind, React Router 7 và Playwright. Khai báo dev, preview, typecheck, build và test:e2e như quickstart.
- [X] T002 [P] Cấu hình strict trong `frontend/tsconfig.json`, cấu hình React, Tailwind và proxy `/api/v1` giữ nguyên tiền tố cho dev và preview trong `frontend/vite.config.ts`. Preview E2E dùng `JL_WEB_E2E_API_ORIGIN`.
- [X] T003 [P] Tạo điểm vào `frontend/index.html`, `frontend/src/main.tsx` và `frontend/src/ui/styles.css`, nạp Tailwind và liên kết manifest. Khai báo id, tên, start_url, scope, màu và display trong `frontend/public/manifest.webmanifest`, bổ sung `frontend/public/icons/icon-192.png` và `frontend/public/icons/icon-512.png` đúng kích thước.

## Pha 2. Nền tảng chung

Hoàn thành pha này trước khi nối màn hình của từng câu chuyện.

- [X] T004 [P] Viết lớp fetch trong `frontend/src/api/http.ts` cho JSON, body rỗng, lỗi `{code,message,fields?}`, bearer, abort và `no-store` cho dữ liệu riêng. Cho lớp phiên điều khiển refresh và phát lại request.
- [X] T005 [P] Tạo `frontend/src/ui/RequestState.tsx` và `frontend/src/ui/messages.ts` cho vi/en, trạng thái đang tải, trống có bước tiếp theo, lỗi có nút thử lại tại chỗ và trạng thái đang gửi. Dùng tên và thứ tự bước trong `client/build/web` và `client/lib/router.dart`.
- [X] T006 [P] Chuẩn bị PostgreSQL 16 kiểm thử trong `backend/tests/web/prepare.ts` bằng migration và seed hiện có, chỉ chạy trên CSDL E2E riêng quy định trong quickstart. Tạo tài khoản riêng mỗi ca với múi giờ cố định, tài khoản chờ xóa và hồ sơ có lịch sử. Đặt lịch ôn đến hạn trước lần sinh kế hoạch ngày, mở phiên và ghi một câu đã xác nhận trước khi trình duyệt đọc Hôm nay. Trả ID mục và kết quả kỳ vọng cho test.
- [X] T007 Thiết lập hai project Chromium (API thật và fixture cô lập) trong `frontend/playwright.config.ts` và `frontend/tests/e2e/global-setup.ts`. Gọi bộ chuẩn bị dữ liệu, chạy API ở 33010 và bản build preview ở 4173, đợi readiness, kiểm tra Mailpit và dừng với lỗi nếu thiếu dịch vụ. Cho chạy riêng từng story bằng tag.
- [X] T008 Tạo `frontend/src/app/SessionProvider.tsx` để giữ cặp token và expiresIn, xác minh `/me` khi mở tab, xử lý pending deletion và disabled, chỉ refresh một lần đồng thời theo phiên và phát lại tối đa một lần. “`id` nhận từ `/me` xác định chủ sở hữu của mọi kết quả cá nhân trong frontend.” “Giữ cặp token trong `sessionStorage` của tab để hỗ trợ tải lại. Mật khẩu và token reset chỉ tồn tại trong thao tác tương ứng.” Đổi tài khoản, logout hoặc yêu cầu xóa phải hủy state, request và bỏ mọi phản hồi cũ kể cả refresh. Kiểm tra lại phiên trước khi hiện dữ liệu khi quay lại bằng history/pageshow.
- [X] T009 Nối HashRouter và provider vào `frontend/src/main.tsx` và `frontend/src/app/routes.tsx` theo `specs/010-rebuild-web-pwa/contracts/navigation.md`. Giải quyết `/me` trước redirect, giữ `item`, `token`, `feature` theo route và `from` nội bộ thuộc danh sách route bảo vệ qua login, reload và onboarding. Chặn dữ liệu ngoài quyền, hiển thị thông báo cho nguồn học lớp và lối quay lại cho route, tham số hoặc mục không hợp lệ. “Nguồn học `personal` nằm trong phạm vi của câu chuyện 2”.

## Pha 3. US1 · Dùng thử và vào đúng nơi sau khi đăng nhập (P1, MVP)

**Mục tiêu** Khách làm bài mẫu, xếp lớp, tạo hoặc khôi phục tài khoản và mở đúng đích.

**Nghiệm thu độc lập** Từ tab sạch, chạy các ca `@us1` với API thật và fixture. Xác minh phản hồi bài mẫu, kết quả xếp lớp, đăng ký vào thiết lập, link giữ đúng bài khi đăng nhập và tải lại, đổi mật khẩu bằng email và khôi phục tài khoản chờ xóa. Kiểm tra ID và nội dung ở đích bằng API.

- [X] T010 [P] [US1] Viết ca `@us1` trong `frontend/tests/e2e/trial.real.spec.ts` cho trang gốc, bài mẫu, account-required, xếp lớp thử, đăng ký và mở nháp thiết lập. Đối chiếu các request công khai và ID kết quả có chủ sở hữu sau chuyển tiếp.
- [X] T011 [P] [US1] Viết ca `@us1` trong `frontend/tests/e2e/auth.real.spec.ts` cho link bài có query qua login và reload, reset qua polling Mailpit giới hạn theo email riêng, đăng nhập bằng mật khẩu mới, link đã dùng, restore rồi refresh và đọc hồ sơ.
- [X] T012 [P] [US1] Viết ca `@us1` trong `frontend/tests/e2e/auth.isolated.spec.ts` cho hết phiên ngay trên link, đích không hợp lệ, mục bị xóa, token reset hết hạn, restore 410, tài khoản disabled, chờ tải và retry, lỗi gửi sự kiện bài mẫu, logout/Back và phản hồi muộn sau đổi tài khoản. Kiểm tra không lộ nội dung người trước kể cả trong lúc chờ.
- [X] T013 [P] [US1] Xây `frontend/src/features/trial/TrialLesson.tsx` cho giới thiệu, bài mẫu, kết quả và account-required. Lấy `/trial/content?lang=…`, đối chiếu `client/lib/domain/trial_grading.dart`. “Chấm ở frontend theo quy tắc của bản tham chiếu. Không tạo lịch ôn hay tiến độ học có tài khoản”. Gửi `/trial/events` mỗi lượt hoàn thành, vẫn hiển thị kết quả khi sự kiện lỗi.
- [X] T014 [P] [US1] Xây `frontend/src/features/trial/Placement.tsx` để tải câu theo ngôn ngữ, thu `questionId`, `choice`, thời lượng tùy chọn và gọi `/trial/placement/grade`. “`choice` là chỉ số từ 0 hoặc `null`. Kết quả công khai có `id: null`.” Giữ câu trả lời gốc dùng một lần trong tab để nối tiếp đăng ký, cung cấp lựa chọn đăng ký từ kết quả.
- [X] T015 [P] [US1] Xây `frontend/src/features/auth/Recovery.tsx` cho request/confirm reset (202 và 204), xử lý `RESET_TOKEN_INVALID`, xóa token khỏi URL bằng replace sau sử dụng. Với tài khoản chờ xóa cho phép restore hoặc logout, báo `ACCOUNT_DELETED` nếu 410, refresh và xác minh lại `/me` sau restore.
- [X] T016 [US1] Triển khai login, register và logout trong `frontend/src/features/auth/AccountEntry.tsx`. Đăng ký gửi `fromTrial` khi thích hợp và mở phiên ngay. “Nếu người học muốn dùng kết quả sau đăng ký, gửi câu trả lời gốc để tạo kết quả có ID thuộc tài khoản”. Giới hạn dữ liệu chuyển tiếp cho đúng tài khoản mới, trả về đích hợp lệ sau các bước bắt buộc.
- [X] T017 [US1] Tạo phần mở bài trong `frontend/src/features/learning/Lesson.tsx` bằng `POST /sessions` với `planItemId` của query `item`, hiển thị snapshot hoặc tóm tắt đã lưu. Tạo phần mở nháp trong `frontend/src/features/learning/Onboarding.tsx` bằng `GET /onboarding`. Nối các đích và màn hình US1 vào `frontend/src/app/routes.tsx`, xác minh link phục hồi đúng mục thực và tài khoản mới đọc được thiết lập của mình.

## Pha 4. US2 · Học, ôn và xem tiến độ với tài khoản hiện có (P1)

**Mục tiêu** Người học thiết lập và điều chỉnh lộ trình, tiếp tục bài đang dở, ôn đến hạn và xem kết quả đã lưu.

**Nghiệm thu độc lập** Chạy các ca `@us2` bằng tài khoản được cấp phiên qua API. Dùng hồ sơ mới cho hai nhánh xếp lớp và hồ sơ có lịch sử cho bài đang dở, lượt ôn, các điều khiển và tiến độ sau reload. Đối chiếu theo ID, ngày học và kết quả thật của từng hồ sơ.

- [X] T018 [P] [US2] Viết ca `@us2` trong `frontend/tests/e2e/onboarding.real.spec.ts` cho lưu và mở lại nháp, làm hoặc bỏ qua xếp lớp, dùng kết quả đã mang sang và tiếp tục `from`. Đối chiếu mục tiêu, thứ tự mục và quỹ phút của Hôm nay với API.
- [X] T019 [P] [US2] Viết ca `@us2` trong `frontend/tests/e2e/study.real.spec.ts` để mở bài đang dở từ Hôm nay, giữ câu đã xác nhận, hoàn tất bài và một gói ôn đến hạn. Đối chiếu lịch ôn, hai tóm tắt mở lại, lịch sử trên Hôm nay/lộ trình và số liệu tiến độ trước và sau reload.
- [X] T020 [P] [US2] Viết ca `@us2` trong `frontend/tests/e2e/controls.real.spec.ts` cho thay đổi mục tiêu, quỹ phút, kỹ năng, thành thạo, pause/resume/rebuild, hồ sơ, ngôn ngữ, email, mật khẩu, tùy chọn và xóa tài khoản. Đọc lại kết quả bằng API.
- [X] T021 [P] [US2] Viết ca `@us2` trong `frontend/tests/e2e/study.isolated.spec.ts` cho tải/trống/lỗi rồi retry, lịch chưa có ôn, nội dung hết, khóa quyền, gửi lại câu khi mất phản hồi, sửa câu sai, complete lặp lại và mật khẩu biểu mẫu sai. Sau logout, đổi tài khoản, Back và phản hồi muộn, kiểm tra nội dung riêng chưa từng xuất hiện ngoài phiên sở hữu.
- [X] T022 [P] [US2] Hoàn thiện `frontend/src/features/learning/Onboarding.tsx` với `/study-defaults`, GET/PUT nháp, `/placement/submit` và `/onboarding/complete`. “Lưu toàn bộ nháp khi cập nhật. Có thể làm hoặc bỏ xếp lớp. Mục tiêu JLPT cần `targetLevel`. Quỹ thời gian là 5, 10, 15 hoặc 30 phút. Chọn kỹ năng theo điều kiện quỹ thời gian do backend trả”. Giữ `currentLevel`, `goalType`, `skills` và các trường tùy chọn `targetLevel?`, `targetDate?`, `timezone?`, `placementResultId?`. Theo dõi `not_started`, `in_progress`, `completed`, chỉ mở đích sau xác nhận hoàn tất.
- [X] T023 [P] [US2] Tạo `frontend/src/features/learning/Today.tsx` hiển thị kế hoạch, ngân sách, thời lượng, kết quả ngày và đường dẫn mục. “Ngày tính theo múi giờ hồ sơ. Mục là `new_unit` hoặc `review_batch` với ID và trạng thái riêng. Thứ tự, thời lượng và ôn đến hạn theo API”. Hỗ trợ `/today/extra`, 404 chưa có lộ trình, `PATH_PAUSED` và `CONTENT_EXHAUSTED` với bước tiếp theo.
- [X] T024 [P] [US2] Xây `frontend/src/features/learning/Exercises.tsx` cho snapshot và tra cứu `/lookup`. “`multiple_choice` nhận chỉ số từ 0. `matching` nhận mảng cặp trái–phải. `fill_blank` nhận chuỗi.” Hiển thị nội dung và phản hồi đúng ngôn ngữ của phiên.
- [X] T025 [P] [US2] Triển khai `frontend/src/features/learning/Path.tsx` và `frontend/src/features/learning/AdjustPath.tsx`. “Đọc theo bộ lọc và phân trang API. Trạng thái thành thạo, tạo lại và tạm dừng do backend quyết định. Các cập nhật hồ sơ được đọc lại sau giao dịch”. PATCH mục tiêu/thời lượng/kỹ năng, cho đánh dấu hoặc bỏ thành thạo đơn vị hay mục Kanji, pause/resume/rebuild với ID xếp lớp tùy chọn, xử lý `CLASS_MANAGED` và `PRACTICE_LOCKED`.
- [X] T026 [P] [US2] Xây `frontend/src/features/learning/Progress.tsx` từ `/progress` cho phút học, độ chính xác ôn, chuỗi ngày, số bài và mục tiêu. Dùng `isEmpty` cho trạng thái đầu tiên và đọc lại số liệu khi quay lại sau hoàn tất.
- [X] T027 [P] [US2] Xây `frontend/src/features/learning/Profile.tsx` cho tên, ngôn ngữ, múi giờ, email kèm mật khẩu hiện tại, đổi mật khẩu, âm thanh, hiệu ứng, logout và yêu cầu xóa. “Ngôn ngữ `vi` hoặc `en`. Múi giờ theo IANA. Trường chưa được thiết lập có thể vắng mặt trong phản hồi. Giữ khác biệt giữa trường không đổi và giá trị `null` trong bản sửa khi API cho phép”. Xác minh `/me` khi biểu mẫu mật khẩu trả 401, giữ biểu mẫu nếu phiên còn hợp lệ. Áp dụng locale sau PATCH và hủy phiên sau yêu cầu xóa thành công.
- [X] T028 [US2] Hoàn thiện `frontend/src/features/learning/Lesson.tsx` cho “`kind` là `new_unit`, `review` hoặc `extra`”. “Khi mở lại sử dụng câu đã xác nhận để tiếp tục. Phiên đã hoàn thành mở tóm tắt được lưu. Snapshot giữ ngôn ngữ và thứ tự của phiên”. Gửi `exerciseId`, `answer`, `answeredAt?`, `isRetry?` qua endpoint answers. “Gửi lại yêu cầu chưa xác nhận giữ ID của lượt gửi. Lượt sửa dùng ID mới”. Lượt sửa có `isRetry: true`. Hiển thị `isCorrect`, `feedback`, `correctAnswer?`, `nextReviewDate`, `duplicate` theo phản hồi thật.
- [X] T029 [US2] Nối complete và các màn hình US2 trong `frontend/src/features/learning/Lesson.tsx` và `frontend/src/app/routes.tsx`. Xử lý `SESSION_INCOMPLETE`, hiển thị `correct`, `total`, `minutesSpent`, `dayCompleted`. “Sau hoàn tất, lấy lại số liệu qua API. Kiểm tra kết quả đã lưu trên Hôm nay, lộ trình và tóm tắt khi mở lại phiên. Phản hồi có hiệu ứng bổ sung chỉ được dùng theo dữ liệu từ lần hoàn tất tương ứng”. Chỉ phát hiệu ứng một lần.

## Pha 5. Nghiệm thu toàn bộ

Đối chiếu ba tiêu chí SC-001, SC-002 và SC-004 trên bản preview.

- [X] T030 Kiểm tra bản build bằng `frontend/tests/e2e/build.spec.ts` trên Chromium. Đọc manifest từ liên kết trong HTML, kiểm tra metadata và tải/giải mã icon cùng origin ở kích thước 192 và 512. Mở URL fragment trực tiếp và kiểm tra request `/api/v1` đi qua preview.
- [X] T031 Chạy typecheck, build, cả hai nhóm Playwright và các lệnh Vitest unit/db trong `specs/010-rebuild-web-pwa/quickstart.md` với CSDL hồi quy riêng. Xác nhận mọi ca bắt buộc đã chạy và đạt, hai kết quả bài/ôn khớp sau reload và số lần lộ dữ liệu ngoài quyền bằng 0. Sửa lỗi và chạy lại nhóm bị ảnh hưởng trước khi nghiệm thu.

## Phụ thuộc và cách chia việc

`Khởi tạo → Nền tảng → US1 (MVP) → US2 → Nghiệm thu toàn bộ`

- Sau T001, chạy T002 và T003 song song. Sau pha 1, chạy T004–T006 song song. T007 dùng T006, T008 dùng T004 và T009 tích hợp T005, T008.
- **US1** Viết T010–T012 song song và xác nhận từng ca thất bại ở hành vi cần xây. Sau đó triển khai T013–T015 song song trên các file riêng. T016 sử dụng dữ liệu chuyển tiếp từ T014. T017 nối các màn hình và hoàn tất điểm kiểm tra MVP.
- **US2** Dùng phần mở nháp và mở bài từ T017. Viết T018–T021 song song, xác nhận các ca thất bại trước khi triển khai. Chia T022–T027 theo màn hình sau khi có các ca kiểm thử. T028 dùng T024. T029 nối toàn bộ màn hình rồi kiểm tra lại cả hai story.

## Chiến lược bàn giao

Bàn giao MVP sau T017 khi nhóm `@us1` đạt trên preview. Tiếp theo nghiệm thu US2 với hai hồ sơ độc lập. Chạy T030–T031 trên cùng bản build để xác minh manifest, toàn bộ luồng và hồi quy Learning Engine trước khi kết thúc tính năng.
