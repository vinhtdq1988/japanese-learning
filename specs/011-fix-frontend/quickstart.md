# Hướng dẫn nghiệm thu — 011-fix-frontend

Chạy từ gốc kho mã sau khi triển khai thiết kế. Dùng Node.js 22 từ 22.12.0 đến dưới 23 và pnpm 10.30.3. Bộ `isolated` chạy với phản hồi API được kiểm soát. Bộ `real` cần Docker Compose, PostgreSQL 16 và Mailpit. Playwright khởi động Vite preview ở cổng 4173 và, với bộ `real`, API ở cổng 33010. [Cấu hình Playwright](../../frontend/playwright.config.ts)

## Kiểm tra kiểu, bản build và luồng cô lập

```powershell
pnpm --dir frontend install --frozen-lockfile
pnpm --dir frontend exec playwright install chromium
pnpm --dir frontend typecheck
pnpm --dir frontend build
pnpm --dir frontend test:e2e --project=isolated
```

## Kiểm tra API thật và tiến độ

Dùng môi trường Compose thử riêng và để trống các cổng 5432, 1025 và 8025. Playwright cũng cần cổng 4173 và 33010 để khởi động dịch vụ thử. Lệnh `createdb` chỉ chạy một lần cho CSDL thử mới. Bộ Playwright chuẩn bị dữ liệu seed và khởi động API. [Hướng dẫn chuẩn bị môi trường 010](../010-rebuild-web-pwa/quickstart.md) · [Chuẩn bị dữ liệu E2E](../../backend/tests/web/prepare.ts)

```powershell
$env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$env:NODE_ENV = 'test'
$env:DATABASE_URL = 'postgres://japanese:japanese@127.0.0.1:5432/japanese_learning_e2e'
$env:APP_BASE_URL = 'http://127.0.0.1:4173'
$env:EMAIL_PROVIDER = 'smtp'
$env:SMTP_URL = 'smtp://127.0.0.1:1025'
$env:JL_WEB_E2E_MAILPIT_ORIGIN = 'http://127.0.0.1:8025'
$env:CONTENT_RELEASES = '000-baseline'
$env:RATE_LIMIT_AUTH_PER_MIN = '120'
$env:RATE_LIMIT_TRIAL_GRADE_PER_MIN = '60'
docker compose -p jl-web-e2e up -d --wait db mailpit
docker compose -p jl-web-e2e exec -T db createdb -U japanese japanese_learning_e2e
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend test:e2e --project=real
```

Chạy hồi quy dưới đây với CSDL riêng do Testcontainers khởi động, hoặc cấu hình `TEST_DATABASE_URL` trỏ tới CSDL chuyên dùng cho Vitest. Bộ `db` có thể đặt lại dữ liệu. Xác nhận các ca DB được thực thi. [Thiết lập Vitest](../../backend/tests/integration/setup.ts)

```powershell
pnpm --dir backend exec vitest run --project unit tests/unit/daily-plan.test.ts tests/unit/daily-plan-extra.test.ts tests/unit/path.test.ts tests/unit/difficulty-weakness.test.ts tests/unit/srs.test.ts
pnpm --dir backend exec vitest run --project db tests/integration/us2-lesson.test.ts tests/integration/us3-review.test.ts tests/integration/us4-progress.test.ts tests/integration/concurrency.test.ts
```

## Ma trận nghiệm thu

Dùng hồ sơ `vi`/`en` cho người học và thiết lập ngôn ngữ có sẵn cho khách. Các ca có nhãn mới phải xác nhận nhãn hiển thị, thao tác và route đích ở cả hai ngôn ngữ.

| Tiêu chí | Ca chạy và tín hiệu đạt |
| --- | --- |
| SC-001, SC-004 | Với bài kế hoạch, gói ôn và học thêm, bắt đầu tại phản hồi cuối đúng/sai hoặc mở lại phiên đủ câu. Kiểm tra sửa câu sai ở mức phụ, một lần bấm hoàn tất, một yêu cầu logic, focus ở tiêu đề kết quả và một lần bấm mở mục ưu tiên khi có. Chạy cả ca hiệu ứng bật/tắt và ca thử lại sau mất phản hồi đầu, trong đó API xác nhận tóm tắt nhưng phản hồi thử lại thiếu `celebrations`. |
| SC-002 | Lần lượt tải kế hoạch có nhiều mục đang làm và mục chưa bắt đầu đứng trước, kế hoạch chỉ còn mục chưa bắt đầu, kế hoạch đổi thứ tự sau lưu, ngày đã xong, danh sách trống, tạm dừng và chưa có kế hoạch. Xác nhận đúng một CTA chính khi còn việc, các mục vẫn mở được, link đúng và 0 lần tự mở học thêm. Xác nhận chính xác nhãn ở CTA cạnh tóm tắt trong cả hai ngôn ngữ với mục đang làm, bài chưa bắt đầu và gói ôn chưa bắt đầu. Kiểm tra hai phản hồi nghiệp vụ lúc mở trực tiếp, reload, sau hoàn tất và sau thử lại, với 0 lỗi tải chung và 0 nút thử lại. |
| SC-003, SC-004 | Ở 360, 390, 768 và 1280 px, dùng fixture đoạn đọc tiếng Nhật và đáp án dài trên Hôm nay, bài, kết quả và bài thử. Đo `scrollWidth <= clientWidth` của trang, khung hiển thị của nội dung/cụm nút và vùng chạm CTA chính ít nhất 44 × 44 px. So sánh lề, nút và thông báo giữa các màn hình. Tại trang bài kiểm tra tiêu đề, thanh tiến độ, câu, phản hồi và cụm nút thẳng theo cột nội dung chính, với nút chính nằm sau nội dung mà nó tác động. Kiểm tra nút tài liệu trước vùng trả lời trên 360/390, trong khung trên 768 và hai cột tại 1280. Dùng Tab/Enter/Space để mở tài liệu, trả lời, sửa và hoàn tất. Kiểm tra focus rõ, thứ tự Tab và chữ đúng/sai. |
| SC-005 | Trì hoãn POST hoàn tất, làm mất phản hồi sau ghi thành công, trả `409 SESSION_INCOMPLETE` với snapshot có thể hoặc không thể phục hồi và gây lỗi mạng, 5xx hoặc 404 proxy thiếu mã nghiệp vụ ở GET kế hoạch. Khi snapshot khớp phiên và có nhiều câu thiếu, mở trực tiếp câu thiếu đầu tiên, trả lời các câu thiếu theo snapshot mới rồi xác nhận hoàn tất được. Kiểm tra khóa nút, giữ phản hồi, phục hồi đúng câu, giữ kết quả trong khi tải/lỗi và nút thử lại chỉ gửi thêm một GET. Với từng phản hồi `PATH_PAUSED` và `NOT_FOUND` sau lỗi tải chung, xác nhận giữ tóm tắt, mở được `/path/adjust`, lỗi chung và nút thử lại biến mất. Trong ca API thật, cho POST đầu tới backend rồi làm mất phản hồi ở trình duyệt, đối chiếu API tiến độ và tóm tắt sau thử lại để xác nhận chỉ ghi nhận một lần. Kiểm tra Back, reload lúc tải/lỗi, mục hoàn thành từ danh sách và link trực tiếp, rồi rời sang bài khác trong cùng tài khoản khi POST còn chờ. Xác nhận phản hồi cũ không điều hướng từ bài mới hay xuất hiện trên Hôm nay. Tách các ca đăng xuất và đổi tài khoản, lần lượt giữ phản hồi hoàn tất hoặc tải kế hoạch cũ đến sau thao tác và xác nhận tài khoản hiện tại không thấy dữ liệu cũ. |
| SC-006 | Với khách `vi`/`en`, dùng fixture có nhiều đơn vị và kiểm tra nút xem kết quả chỉ ở phản hồi cuối toàn lượt. Một lần bấm mở `/#/trial/finished`, điểm cộng một khi câu cuối đúng và giữ nguyên khi câu cuối sai. Kích hoạt lặp nhanh để xác nhận chỉ gửi một sự kiện hoàn thành và kiểm tra trang vẫn mở khi sự kiện lỗi. |

Trong `frontend/tests/e2e/study.isolated.spec.ts`, chạy ca FR-003, FR-004 và FR-007 với cả `vi` và `en`. Từ phản hồi sai của câu cuối, bấm **Hoàn tất** một lần và giữ `POST /sessions/:sessionId/complete` đang chờ bằng `page.route`. Kiểm tra trạng thái đang lưu, cả **Hoàn tất** lẫn **Sửa câu trả lời** đều bị vô hiệu hóa, phản hồi sai vẫn hiển thị và chỉ có một POST. Giải phóng POST với mã 500. Kiểm tra lỗi hiển thị ngay trên cùng phản hồi, cả hai nút được bật lại và chọn **Sửa câu trả lời** mở được câu vừa trả lời sai để sửa.

Cập nhật các bộ kiểm thử học cô lập, học API thật và bài thử có sẵn theo ma trận. Tín hiệu hoàn tất là các lệnh kiểm tra trả mã 0 và từng tiêu chí nêu trên có ca chạy tương ứng. [Học cô lập](../../frontend/tests/e2e/study.isolated.spec.ts) · [Học API thật](../../frontend/tests/e2e/study.real.spec.ts) · [Bài học thử](../../frontend/tests/e2e/trial.real.spec.ts) · [Hợp đồng giao diện](contracts/navigation.md) · [Hợp đồng REST](contracts/rest-api.md)

Khi xong, dừng các dịch vụ của môi trường thử.

```powershell
docker compose -p jl-web-e2e stop db mailpit
```
