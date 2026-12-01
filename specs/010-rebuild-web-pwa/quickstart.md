# Hướng dẫn nghiệm thu tự động

Các lệnh dưới đây chạy sau khi triển khai package `frontend/` và bộ kiểm thử. Chạy từ thư mục gốc kho mã bằng PowerShell. Cần Node.js 22 LTS từ 22.12, pnpm 10.30.3 và Docker Compose có PostgreSQL 16 cùng Mailpit theo cấu hình dự án. [Cách chạy backend](../../backend/README.md) · [Cài Chromium cho Playwright](https://playwright.dev/docs/browsers#install-browsers)

## Chuẩn bị môi trường kiểm thử

Dùng môi trường Docker cục bộ riêng. Các cổng 5432, 1025 và 8025 của cấu hình Compose phải còn trống. Tiến trình kiểm thử dùng thêm cổng 33010 cho API và 4173 cho bản frontend preview.

```powershell
$env:JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$env:NODE_ENV = 'test'
$env:DATABASE_URL = 'postgres://japanese:japanese@127.0.0.1:5432/japanese_learning_e2e'
$env:APP_BASE_URL = 'http://127.0.0.1:4173'
$env:PORT = '33010'
$env:EMAIL_PROVIDER = 'smtp'
$env:SMTP_URL = 'smtp://127.0.0.1:1025'
$env:JL_WEB_E2E_API_ORIGIN = 'http://127.0.0.1:33010'
$env:JL_WEB_E2E_MAILPIT_ORIGIN = 'http://127.0.0.1:8025'
$env:CONTENT_RELEASES = '000-baseline'
$env:RATE_LIMIT_AUTH_PER_MIN = '120'
$env:RATE_LIMIT_TRIAL_GRADE_PER_MIN = '60'

docker compose -p jl-web-e2e up -d --wait db mailpit
```

Chạy lệnh tạo CSDL một lần trên môi trường Compose này. Bộ kiểm thử tự tạo tài khoản riêng mỗi lần chạy và chỉ chuẩn bị dữ liệu trên CSDL thử được chỉ định.

```powershell
docker compose -p jl-web-e2e exec -T db createdb -U japanese japanese_learning_e2e
```

## Cài phụ thuộc và chạy bộ nghiệm thu

```powershell
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
pnpm --dir frontend exec playwright install chromium

pnpm --dir frontend typecheck
pnpm --dir frontend build
pnpm --dir frontend test:e2e
```

`test:e2e` chuẩn bị CSDL thử, khởi động backend và bản Vite preview đã build, đợi hai tiến trình sẵn sàng rồi chạy Playwright. Phần chuẩn bị dùng migration và hàm seed hiện có, thiết lập hồ sơ có lịch ôn đến hạn và có bài đang dở trước lần đọc Hôm nay đầu tiên. Chạy cả nhóm API thật và nhóm phản hồi cô lập. Nhóm API thật phải báo lỗi nếu backend, PostgreSQL hoặc Mailpit không sẵn sàng. Mailpit được đọc tự động theo email thử của từng ca. [Hợp đồng điều hướng](contracts/navigation.md) · [Hợp đồng REST](contracts/rest-api.md)

| Nhóm ca tự động | Kết quả phải xác nhận |
| --- | --- |
| Câu chuyện 1, khách và tài khoản mới | Bài mẫu có phản hồi và kết quả, xếp lớp thử hiển thị ước lượng, chức năng cần tài khoản dẫn sang đăng nhập hoặc đăng ký, tài khoản mới vào được thiết lập lộ trình |
| Câu chuyện 1, liên kết và khôi phục | Liên kết bài học giữ đích qua phiên hết hạn và tải lại. Mở link reset do Mailpit nhận, dùng mật khẩu mới để đăng nhập, kiểm tra link hết hạn hoặc đã dùng. Khôi phục được tài khoản chờ xóa đủ điều kiện và xác nhận hồ sơ sau khi refresh |
| Câu chuyện 2, thiết lập và lựa chọn | Làm hoặc bỏ qua xếp lớp. Xác minh lộ trình và thời lượng do backend trả. Thử đổi mục tiêu, thời gian, ưu tiên kỹ năng, đánh dấu thành thạo, tạm dừng, tiếp tục, dựng lại theo chức năng hiện có và đổi ngôn ngữ trong hồ sơ |
| Câu chuyện 2, bài học và ôn tập | Mở bài đang dở từ Hôm nay, giữ các câu đã xác nhận, hoàn thành bài và gói ôn. Tải lại, đối chiếu trạng thái hoàn thành, tóm tắt mở lại và các chỉ số tiến độ với kỳ vọng của hồ sơ kiểm thử |
| Trạng thái biên và quyền truy cập | Trạng thái đang tải, trống, lỗi tải và thử lại đúng. Liên kết hỏng có đường quay lại. Sau khi đăng xuất hoặc đổi tài khoản, lịch sử điều hướng, link và phản hồi đến muộn chỉ hiển thị dữ liệu được phép |
| Bản build | Manifest được HTML liên kết, các icon cùng nguồn tải được và route dạng fragment gọi đúng API |

Nghiệm thu đạt khi `typecheck`, `build` và `test:e2e` trả mã 0, toàn bộ ca bắt buộc được thực thi và SC-001, SC-002, SC-004 đạt. Ca Playwright sử dụng dữ liệu ổn định theo múi giờ hồ sơ. Các trạng thái đã lưu được đối chiếu sau tải lại với dữ liệu backend thật.

## Chạy hồi quy Learning Engine hiện có

Chạy sau phần nghiệm thu frontend. Nhóm `db` dùng PostgreSQL riêng do Testcontainers khởi động theo thiết lập hiện có hoặc CSDL riêng qua `TEST_DATABASE_URL`. Các test `db` có thể đặt lại dữ liệu, nên dùng CSDL kiểm thử riêng dành cho nhóm này. [Cấu hình Vitest](../../backend/vitest.config.ts) · [Chuẩn bị môi trường test](../../backend/tests/integration/setup.ts)

```powershell
pnpm --dir backend exec vitest run --project unit tests/unit/path.test.ts tests/unit/daily-plan.test.ts tests/unit/difficulty-weakness.test.ts tests/unit/srs.test.ts
pnpm --dir backend exec vitest run --project db tests/integration/us1-onboarding.test.ts tests/integration/us2-lesson.test.ts tests/integration/us3-review.test.ts tests/integration/us4-progress.test.ts
```

Các ca hồi quy đã chọn phải chạy và đạt. Kiểm tra kết quả cho hồ sơ mới, học và ôn có dữ liệu đã lưu, cùng thay đổi lịch ôn và tổng hợp tiến độ.

Khi kết thúc phiên thử, dừng môi trường test nếu đã khởi động ở trên.

```powershell
docker compose -p jl-web-e2e stop db mailpit
```
