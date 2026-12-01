# Kế hoạch triển khai frontend web học tiếng Nhật

**Nhánh làm việc** `fix/production-seed-content` | **Tính năng** `010-rebuild-web-pwa` | **Ngày** 2026-12-01 | **Đặc tả** [spec.md](spec.md)

**Đầu vào** Đặc tả câu chuyện 1 và 2 tại `specs/010-rebuild-web-pwa/spec.md`.

## Tóm tắt

Xây dựng SPA React độc lập trong `frontend/`, dựa trên các luồng tương ứng ở `client/build/web` và mã Flutter. Câu chuyện 1 gồm dùng thử, xếp lớp thử, đăng ký, đăng nhập và khôi phục. Câu chuyện 2 gồm thiết lập lộ trình, học, ôn, xem tiến độ, điều chỉnh lộ trình và quản lý hồ sơ. Backend hiện có vẫn sở hữu tài khoản, nội dung và toàn bộ tính toán học có xác thực. URL dạng fragment giữ được liên kết cũ. Phần PWA trong đợt này gồm manifest và icon. Nghiệm thu qua Playwright và bộ hồi quy backend hiện có. [Nghiên cứu](research.md) · [Hướng dẫn nghiệm thu](quickstart.md)

## Bối cảnh kỹ thuật

**Ngôn ngữ và phiên bản** TypeScript strict, React 19, Node.js 22 LTS từ 22.12 và pnpm 10.30.3.

**Phụ thuộc chính** Vite 8, Tailwind CSS 4 với `@tailwindcss/vite`, React Router 7 với `HashRouter`, `fetch` cùng origin, manifest PWA tĩnh và Playwright Test. Chọn bản vá tương thích và khóa bằng lockfile khi tạo package.

**Lưu trữ** PostgreSQL 16 hiện có qua API. Trong trình duyệt, token và dữ liệu dùng thử cần nối tiếp được tách theo tab qua `sessionStorage`. Dữ liệu học có tài khoản được giữ trong bộ nhớ theo phiên và được tải lại từ API.

**Kiểm thử** Kiểm tra kiểu và bản build, Playwright Chromium trên bản preview, PostgreSQL riêng cùng Mailpit cho luồng tích hợp và fixture xác định cho lỗi hoặc tranh chấp phiên. Chạy test Vitest backend hiện có để xác minh các hồ sơ đại diện.

**Nền tảng đích** Web trên máy tính theo Giai đoạn 1. Bản build tĩnh truy cập REST cùng origin bằng đường dẫn `/api/v1`. Dùng origin riêng trong phát triển và nghiệm thu.

**Loại dự án** Frontend SPA tĩnh độc lập trong cùng kho mã với Flutter, backend và nội dung.

**Mục tiêu hiệu năng** Hiển thị trạng thái chờ và phản hồi có thể thử lại. Nghiệm thu theo SC-001, SC-002 và SC-004. Thời lượng học, ôn và quỹ mỗi ngày giữ theo Learning Engine và dữ liệu của tài khoản.

**Ràng buộc** Giữ hợp đồng REST và đường dẫn Flutter thuộc phạm vi. Dùng hồ sơ, nội dung và tiến độ hiện có. Câu chuyện 3, 4 và 5 nằm ngoài đợt này, gồm quản trị và lớp học, luồng cài đặt, ngoại tuyến, cập nhật ứng dụng và nghiệm thu đa thiết bị. Toàn bộ nghiệm thu là kiểm thử tự động.

**Phạm vi** Hai câu chuyện, sáu yêu cầu FR-001, FR-002, FR-003, FR-004, FR-006 và FR-011. Ngôn ngữ giao diện `vi` và `en` qua thiết lập hồ sơ của câu chuyện 2.

## Kiểm tra hiến pháp (Constitution Check)

### Trước thiết kế

| Nguyên tắc | Kết quả đối chiếu |
| --- | --- |
| I. Học vi mô | Dùng thời lượng và quỹ thời gian do backend trả. Giữ phiên học theo đơn vị ngắn và kiểm tra quỹ thời gian khi đối chiếu dữ liệu |
| II. Cá nhân hóa | Dùng nguyên hợp đồng lộ trình, lịch ngày và lịch ôn của Learning Engine, gồm các thiết lập và xếp lớp hiện có |
| III. Người học nắm quyền kiểm soát | Giữ bỏ qua xếp lớp, điều chỉnh mục tiêu hoặc thời lượng, chọn kỹ năng, đánh dấu thành thạo, tạm dừng, tiếp tục và dựng lại lộ trình cá nhân |
| IV. Học dựa trên bằng chứng | Giữ kết quả xác nhận, chấm bài, lịch ôn và tiến độ do backend quản lý. Kiểm tra hồi quy Learning Engine theo hồ sơ đại diện |
| V. Đa nền tảng, ưu tiên Web | Frontend React là ngoại lệ phạm vi hẹp đối với điều khoản Flutter, được biện minh ở mục Theo dõi độ phức tạp. Flutter tiếp tục là codebase hiện có cho các mặt ngoài phạm vi. Phụ thuộc vào trình duyệt được đặt ở lớp kết nối, phiên và điều hướng |
| VI. Kiến trúc tách biệt | Frontend gọi REST. Backend quản lý dữ liệu và quy tắc học. Nội dung lấy qua hợp đồng hiện có |

Kế hoạch tiếp tục thiết kế với ngoại lệ có biện minh theo mục Quản trị của hiến pháp v1.2.0. Ngoại lệ chỉ áp dụng cho hai câu chuyện của tính năng 010. Mở rộng thành quy tắc cho mọi client cần thực hiện quy trình sửa hiến pháp và phê duyệt của chủ dự án. [Hiến pháp](../../.specify/memory/constitution.md)

### Sau thiết kế

- **I và II** Mô hình kế hoạch ngày sử dụng `budgetMinutes`, `estimatedMinutes` và thứ tự mục chính thức. Thiết lập và lựa chọn xếp lớp dùng API hiện hành. Nhóm kiểm thử thật đối chiếu lộ trình và lịch ôn. [Mô hình dữ liệu](data-model.md) · [Hợp đồng REST](contracts/rest-api.md)
- **III và IV** Hợp đồng giao diện gồm các điều khiển lộ trình và hồ sơ. Hoàn tất bài và ôn bằng phiên cùng API với Flutter. Kiểm thử sau tải lại lấy tóm tắt và tiến độ do backend xác nhận. [Hợp đồng giao diện](contracts/navigation.md) · [Nghiệm thu và hồi quy](quickstart.md)
- **V** Phạm vi React giữ ở Giai đoạn 1, với manifest và tài nguyên riêng của package. Thiết kế giữ liên kết hiện có và lựa chọn host cùng origin API theo từng môi trường. Ngoại lệ Flutter đã ghi ở bảng Theo dõi độ phức tạp.
- **VI** Backend tiếp tục là nguồn dữ liệu chính thức qua REST. Dữ liệu thử được chuẩn bị trên PostgreSQL kiểm thử riêng, dùng cùng hợp đồng và schema hiện hành.

## Cấu trúc dự án

### Tài liệu của tính năng

```text
specs/010-rebuild-web-pwa/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── navigation.md
    └── rest-api.md
```

### Mã nguồn tại thư mục gốc

```text
frontend/
├── public/
│   ├── manifest.webmanifest
│   └── icons/
├── src/
│   ├── app/
│   ├── api/
│   ├── features/
│   │   ├── auth/
│   │   ├── trial/
│   │   └── learning/
│   └── ui/
└── tests/e2e/
backend/
├── src/
└── tests/
    └── web/
client/
content/
```

**Quyết định cấu trúc** `frontend/` chứa giao diện React và kiểm thử trình duyệt. `backend/tests/web/` chỉ chứa chuẩn bị hoặc adapter dữ liệu phiên kiểm thử cần dùng lại migration, seed và bộ tạo dữ liệu backend. `client/`, `backend/src/` và `content/` cung cấp bản tham chiếu và các hợp đồng đang vận hành.

**Thứ tự triển khai** Tạo package, lớp kết nối API, điều hướng và dữ liệu phiên. Sau đó triển khai câu chuyện 1 kèm nghiệm thu tự động. Câu chuyện 2 dùng lại phiên, router và UI trạng thái để triển khai các luồng học. Chạy hai nhóm Playwright, kiểm tra manifest và hồi quy backend theo quickstart. Quy trình phát hành hoặc chuyển traffic được xem xét riêng dựa trên kết quả nghiệm thu.

## Theo dõi độ phức tạp (Complexity Tracking)

| Ngoại lệ hoặc chi phí | Lý do và giới hạn | Phương án đơn giản đã cân nhắc |
| --- | --- | --- |
| Nguyên tắc V và mục Framework yêu cầu Flutter cho client, trong khi tính năng 010 yêu cầu React | Một frontend web mới theo stack đã chỉ định là mục tiêu của tính năng. Giới hạn package React ở hai câu chuyện, dùng cùng REST và giữ Flutter cho các chức năng ngoài đợt này. Cô lập module phiên, định tuyến và tài nguyên web để giới hạn chi phí duy trì | Sửa giao diện Flutter sẽ giữ một codebase client và phù hợp quy tắc hiện tại. Cách đó không đáp ứng yêu cầu tạo frontend React riêng |
| Bổ sung React Router và Playwright trong một package frontend thứ hai | HashRouter mở link Flutter sẵn có và Playwright cung cấp bằng chứng tự động trong trình duyệt. Dùng `fetch`, state của React, preview tĩnh và xuất manifest trực tiếp để giữ số phụ thuộc thấp | Tự viết router cần xử lý lịch sử, query và khôi phục đích. Kiểm thử API hiện có hỗ trợ đối chiếu nghiệp vụ, còn kiểm thử trình duyệt cần để xác minh điều hướng và giữ phiên khi tải lại |
