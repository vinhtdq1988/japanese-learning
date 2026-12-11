# Báo cáo triển khai 011-fix-frontend

## Phạm vi

Đã đánh dấu hoàn tất 26/27 công việc. T027 để mở vì môi trường thiếu lệnh Docker. Các dịch vụ thử cục bộ đã dừng và đã xác nhận các cổng thử được giải phóng.

Đã đọc toàn bộ tài liệu đầu vào và hai hợp đồng của tính năng. Checklist có 43/49 mục được đánh dấu. Lượt triển khai tiếp tục theo quyết định đã cung cấp. Không có phase Convergence trong danh sách công việc của lượt này.

| Công việc | Kết quả |
| --- | --- |
| T001–T002 | Xác nhận Node.js, pnpm, phụ thuộc, Chromium headless và dịch vụ thử. Tạo hai CSDL riêng cho Playwright và Vitest. |
| T003–T005 | Dùng chung DTO, ưu tiên mục, nhãn hai ngôn ngữ và quy tắc bố cục. |
| T006–T013 | Hoàn tất từ phản hồi cuối hoặc phiên đủ câu, đồng bộ câu thiếu, giữ phản hồi khi lỗi, bàn giao kết quả một lần về Hôm nay và đọc lại kết quả đã lưu từ trang bài. Thêm ca API giả lập và API thật. |
| T014–T016 | Dùng cùng quy tắc cho Hôm nay mở trực tiếp, giữ liên kết từng mục và học thêm theo lựa chọn. |
| T017–T019 | Đưa nút tài liệu lên trước vùng trả lời ở màn hình hẹp, giữ hai cột trên màn hình rộng và kiểm tra bàn phím, focus, kích thước nút và nội dung dài. |
| T020–T022 | Hiện nút xem kết quả ở phản hồi cuối toàn lượt thử, tính cả câu cuối và gửi một sự kiện. Thêm ca dữ liệu seed và ca nhiều đơn vị ở bốn kích thước. |
| T023–T024 | Cập nhật hướng dẫn cho người học cá nhân và khách dùng thử. |
| T025–T026 | Đối chiếu các tiêu chí với Playwright và chạy hồi quy Learning Engine trên bộ unit và CSDL riêng. |
| T027 | Lệnh Docker theo task trả mã 1 vì thiếu chương trình. Đã dừng PostgreSQL bằng `pg_ctl` và dừng tiến trình Mailpit của lượt thử. |

`.gitignore` đã bao phủ phụ thuộc, dữ liệu môi trường, thư mục build, Dart và kết quả Playwright. `.dockerignore` đã bổ sung `**/build`.

## Môi trường

- Công cụ chính của lượt chạy là Node.js 22.23.5 và pnpm 10.30.3 có sẵn trong workspace. Cài frontend qua `pnpm --dir frontend install --frozen-lockfile --offline --store-dir D:/.pnpm-store` đạt.
- `pnpm --dir frontend exec playwright install chromium` gặp `EACCES` khi tải Chrome for Testing. Chromium headless shell v1255 đã có trong bộ nhớ đệm. `pnpm --dir frontend exec playwright install chromium --only-shell` trả mã 0 khi trỏ tới bộ nhớ đệm qua thư mục tạm và đúng trình duyệt này chạy các ca Playwright.
- `pnpm --dir backend install --frozen-lockfile --offline` bằng pnpm 10 gặp khác biệt với bộ phụ thuộc đã liên kết từ kho pnpm 11. Xác nhận lockfile bằng `--lockfile-only` với pnpm 10. Lệnh cài đóng băng chạy lại với pnpm 11.28.10, `--offline --store-dir D:/.pnpm-store --pm-on-fail=ignore --ignore-scripts`, trả mã 0 và dùng các mô-đun đã cài để chạy thử.
- Dùng PostgreSQL 16.16 cục bộ ở cổng 35432 và Mailpit cục bộ ở cổng 1025/8025 vì máy không có Docker. Playwright dùng `japanese_learning_e2e`. Vitest dùng `japanese_learning_vitest` qua `TEST_DATABASE_URL`. Bộ `real` dùng tệp nạp tạm qua `NODE_OPTIONS` để xử lý lỗi `uv_os_get_passwd` của `tsx` trong sandbox Windows. Tệp này chỉ dùng khi chạy thử.

## Lệnh kiểm tra

| Lệnh | Kết quả |
| --- | --- |
| `python -B .specify/scripts/python/check_prerequisites.py --json --require-tasks --include-tasks` | Mã 0, đúng thư mục `specs/011-fix-frontend`. |
| `pnpm --dir frontend typecheck` và `pnpm --dir frontend build` | Đạt. |
| `pnpm --dir frontend test:e2e --project=isolated --grep 'en preserves feedback.*save-error' --workers=1 --timeout=8000` | Ca TDD trên bản build cũ thất bại tại bước tìm nút **Complete** ở phản hồi cuối. Ca này đạt sau triển khai. |
| `pnpm --dir frontend test:e2e --project=isolated --workers=3` | 63 ca đạt tại mốc nghiệm thu cô lập. |
| `pnpm --dir backend exec tsx tests/web/prepare.ts setup` | Mã 0 với tệp nạp tạm của sandbox. Đã chạy migrate và seed trên CSDL Playwright. |
| `pnpm --dir frontend test:e2e --project=real --workers=2` | Lần đầu dừng khi khởi động vì lỗi `uv_os_get_passwd`. Lần chạy lại với tệp nạp tạm đạt 19 ca, gồm ca làm mất phản hồi sau khi backend đã lưu kết quả. |
| `pnpm --dir frontend test:e2e --workers=3` | Lượt cuối trên bản build production trả mã 0. 82 ca đạt, gồm 63 ca cô lập và 19 ca API thật. |
| `pnpm --dir backend typecheck` | Mã 2. Lỗi TypeScript TS2345 tại `src/db/repositories/progress.ts:36` vì giá trị truyền vào truy vấn có thể là chuỗi rỗng. File này không có thay đổi trong lượt triển khai. |
| `pnpm --dir backend test:unit` | Lần đầu có 5 timeout mặc định 5 giây ở các ca kiểm tra nội dung, 1.140 ca đạt và 11 ca bỏ qua. |
| `pnpm --dir backend test:unit --testTimeout=30000 --maxWorkers=2` | 62 file đạt, 1.145 ca đạt và 11 ca bỏ qua theo điều kiện của bộ kiểm thử (`COVERAGE_FINAL` và `RUNWAY_REAL`). |
| `pnpm --dir backend exec vitest run --project unit tests/unit/daily-plan.test.ts tests/unit/daily-plan-extra.test.ts tests/unit/path.test.ts tests/unit/difficulty-weakness.test.ts tests/unit/srs.test.ts` | 5 file và 92 ca đạt. |
| `pnpm --dir backend exec vitest run --project db tests/integration/us2-lesson.test.ts tests/integration/us3-review.test.ts tests/integration/us4-progress.test.ts tests/integration/concurrency.test.ts` | 4 file và 42 ca thực sự chạy trên CSDL riêng, tất cả đều đạt. |
| `git -c core.safecrlf=false diff --check` | Mã 0. So sánh `tasks.md` với bản gốc cũng xác nhận phần thay đổi chỉ gồm các dấu hoàn tất. |
| `docker compose -p jl-web-e2e stop db mailpit` | Mã 1 do PowerShell không tìm thấy `docker`. |
| `pg_ctl -D <thư mục PostgreSQL thử> -m fast -w stop` và `Stop-Process` cho Mailpit | PostgreSQL báo `server stopped`. Đã xác nhận cả hai tiến trình đã thoát và không còn dịch vụ thử nghe trên 35432, 1025, 8025, 4173 và 33010. |

Flutter nằm ngoài phạm vi thay đổi của lượt này nên không chạy `flutter analyze` và `flutter test`.

## Đối chiếu nghiệm thu

| Tiêu chí | Ca kiểm thử |
| --- | --- |
| FR-001, FR-002, FR-006, FR-008, SC-002 | `study.isolated.spec.ts` kiểm tra ưu tiên theo thứ tự server, nhãn mục, liên kết phụ, học thêm và các trạng thái tải hoặc thử lại trên Hôm nay. |
| FR-003–005, FR-007, FR-009, SC-001, SC-004, SC-005 | `study.isolated.spec.ts` kiểm tra ba loại phiên, bàn giao và focus, Back, reload, đổi route và tài khoản, lỗi lưu và đồng bộ câu thiếu. `study.real.spec.ts` so sánh tiến độ trước lần lưu, sau khi mất phản hồi và sau lần thử lại, rồi mở lại tóm tắt đã lưu. |
| FR-010–012, FR-014, SC-003, SC-004 | `study.isolated.spec.ts` kiểm tra bố cục, nút tài liệu, thứ tự bàn phím, focus và nội dung dài tại 360, 390, 768 và 1280 px bằng tiếng Việt và tiếng Anh. |
| FR-013, FR-014, SC-006 | `trial.real.spec.ts` kiểm tra dữ liệu seed và hai đơn vị giả lập, điểm khi câu cuối đúng hoặc sai, kích hoạt lặp, lỗi ghi sự kiện, nhãn hai ngôn ngữ và bốn kích thước màn hình. |
