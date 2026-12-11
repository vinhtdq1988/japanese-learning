# Kế hoạch triển khai — Cải thiện luồng học hằng ngày trên web

**Nhánh** `autoflow/20261210-170232-011-fix-frontend` | **Ngày** 2026-12-10 | **Đặc tả** [spec.md](spec.md)

**Đầu vào** [Đặc tả 011](spec.md) · [Brief](brief.md) · [Hiến pháp v1.2.0](../../.specify/memory/constitution.md)

## Tóm tắt

Hoàn tất bài học, gói ôn hoặc bài học thêm bằng một lần bấm từ phản hồi cuối. Sau xác nhận của API, Hôm nay hiện tóm tắt ngay và lấy kế hoạch mới để đưa ra đúng một hành động chính khi còn việc. Mục đã hoàn thành vẫn mở được tóm tắt tại trang bài qua liên kết hợp lệ. Chuẩn hóa bố cục và bàn phím, đồng thời cho khách mở kết quả bài thử ngay từ phản hồi cuối. Thiết kế dùng luồng React hiện có, hợp đồng REST hiện hành và kiểm thử Playwright bằng tiếng Việt và tiếng Anh. [Nghiên cứu](research.md)

## Technical Context

| Hạng mục | Giá trị |
| --- | --- |
| Ngôn ngữ và phiên bản | TypeScript ~5.9.3. Node.js `>=22.12.0 <23` và pnpm `10.30.3` cho frontend. |
| Phụ thuộc chính | React 19, React Router DOM 7 với `HashRouter`, Vite 8, CSS hiện có và Tailwind 4 qua Vite. Backend hiện có dùng Fastify 5. Phạm vi triển khai dự kiến dùng các phụ thuộc hiện có. |
| Lưu trữ | PostgreSQL 16 trong cấu hình dev/test. Backend lưu kế hoạch, snapshot, kết quả và tiến độ. Kết quả vừa chuyển nằm trong bộ nhớ của phiên web. Thiết kế dùng schema hiện tại. |
| Kiểm thử | Playwright Chromium với dự án `isolated` và `real`. Kiểm tra kiểu và build frontend bằng pnpm, hồi quy backend bằng Vitest. |
| Nền tảng đích | Trình duyệt web trên máy tính và thiết bị có màn hình hẹp. Nghiệm thu tại 360, 390, 768, 1280 px. |
| Loại dự án | Ứng dụng web React trong `frontend/`, dùng REST cùng origin qua `/api/v1`. |
| Mục tiêu hiệu năng | Một lần bấm hoàn tất, một lần bấm mở mục ưu tiên khi có. Hiện kết quả ngay sau khi lưu được xác nhận, trong khi yêu cầu kế hoạch mới đang chạy. Khóa thao tác đang lưu và chỉ tải lại kế hoạch khi người học thử lại phần đó. |
| Ràng buộc | Hai ngôn ngữ `vi` và `en`, vùng chạm CTA chính ≥ 44 × 44 px, thao tác bàn phím, 0 cuộn ngang toàn trang trên các mẫu nghiệm thu. Giữ phân quyền, khung thời lượng, cách chấm và hành vi Learning Engine đã có. |
| Quy mô và phạm vi | Giai đoạn 1. Hôm nay, trang phiên/kết quả cho `new_unit`, `review`, `extra`, bài học thử và kết quả khách, lối đi tới Tiến độ/Lộ trình/Điều chỉnh lộ trình. |

[Frontend manifest](../../frontend/package.json) · [Backend manifest](../../backend/package.json) · [Compose](../../docker-compose.yml) · [Cấu hình kiểm thử](../../frontend/playwright.config.ts)

## Constitution Check

### Trước Phase 0

| Nguyên tắc | Đối chiếu đầu vào |
| --- | --- |
| I. Học vi mô | Phù hợp về phạm vi. Brief giữ thời lượng và quỹ thời gian do kế hoạch hiện tại quy định. |
| II. Cá nhân hóa | Phù hợp. Hôm nay nhận thứ tự, trạng thái và thời lượng từ Learning Engine. |
| III. Quyền kiểm soát | Phù hợp. Giữ quyền chọn từng mục và điều chỉnh lộ trình. Học thêm chỉ bắt đầu theo lựa chọn. Phạm vi là học cá nhân. |
| IV. Phương pháp học | Phù hợp. Giữ phản hồi, sửa câu sai, ôn tập, ghi nhận và xem tiến độ. |
| V. Đa nền tảng, ưu tiên Web | Có xung đột với yêu cầu Flutter và mục Framework. Theo D2, áp dụng giả định làm việc về chấp thuận ngoại lệ giới hạn ở luồng web 011. Biện minh nằm trong bảng Theo dõi độ phức tạp. |
| VI. Kiến trúc tách biệt | Phù hợp. REST là ranh giới cho dữ liệu kế hoạch, nội dung và tiến độ. |

**Cổng trước nghiên cứu** — Đủ cơ sở để lập thiết kế với phạm vi ngoại lệ được ghi trong kế hoạch này. 011 có biện minh riêng để đưa vào rà soát theo mục Quản trị.

### Sau Phase 1

| Nguyên tắc | Kết quả đối chiếu thiết kế |
| --- | --- |
| I. Học vi mô | Đạt. UI đọc thời lượng gốc, tái sử dụng điều kiện học thêm và lối điều chỉnh quỹ thời gian. Dùng hồi quy kế hoạch để xác nhận. |
| II. Cá nhân hóa | Đạt. Chọn CTA theo trạng thái và thứ tự API, tính lại sau mỗi lần tải mới. Không thay thuật toán cá nhân hóa, lập lịch hay độ khó. |
| III. Quyền kiểm soát | Đạt. Danh sách giữ quyền mở từng mục, học thêm là thao tác phụ chủ động. Giữ thao tác đánh dấu thành thạo và đường điều chỉnh lộ trình. |
| IV. Phương pháp học | Đạt. Dùng phản hồi và snapshot server, giữ lịch ôn và cách tính tiến độ. Tạm khóa lượt sửa trong lúc lưu hoặc đồng bộ câu thiếu, rồi khôi phục quyền sửa nếu lỗi và phản hồi sai cuối vẫn còn mở. Kiểm tra hoàn tất idempotent, đọc lại kết quả và lối sang Tiến độ. |
| V. Đa nền tảng, ưu tiên Web | Ngoại lệ React được biện minh riêng và giới hạn ở các luồng web 011. Giữ hợp đồng REST dùng chung. Chi tiết ở bảng Theo dõi độ phức tạp. |
| VI. Kiến trúc tách biệt | Đạt. Dùng route/DTO hiện hành, tóm tắt và tiến độ do backend sở hữu; dữ liệu chuyển tiếp chỉ phục vụ hiển thị. Dùng lại các thành phần UI sẵn có. |

**Cổng sau thiết kế** — I–IV và VI phù hợp. Theo D2, kế hoạch áp dụng giả định chấp thuận ngoại lệ React giới hạn ở 011. Biện minh cho V và Framework đáp ứng điều kiện đưa hồ sơ vào rà soát theo Quản trị v1.2.0. Phê duyệt chính thức thuộc quy trình rà soát dự án.

## Cấu trúc dự án

### Tài liệu của tính năng

```text
specs/011-fix-frontend/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── navigation.md
│   └── rest-api.md
└── tasks.md              # Tài liệu Phase 2
```

### Mã nguồn từ gốc kho

```text
frontend/
├── src/
│   ├── api/http.ts
│   ├── app/
│   │   ├── SessionProvider.tsx
│   │   ├── routes.tsx
│   │   └── session.ts
│   ├── features/
│   │   ├── learning/
│   │   │   ├── Today.tsx
│   │   │   ├── Lesson.tsx
│   │   │   ├── StudyFields.tsx
│   │   │   ├── Exercises.tsx
│   │   │   └── study.ts
│   │   └── trial/TrialLesson.tsx
│   └── ui/
│       ├── Load.tsx
│       ├── PracticeLayout.tsx
│       ├── RequestState.tsx
│       ├── messages.ts
│       └── styles.css
└── tests/e2e/
    ├── study.isolated.spec.ts
    ├── study.real.spec.ts
    └── trial.real.spec.ts
backend/
├── src/
│   ├── api/                # daily.ts, sessions.ts, trial.ts
│   └── services/           # daily-plan.ts, lesson-session.ts
└── tests/
    ├── unit/               # Hồi quy Learning Engine
    └── integration/        # Hồi quy tiến độ và hoàn tất đồng thời
```

**Quyết định cấu trúc** — Giữ logic phiên xác thực và ba nhóm màn hình theo cấu trúc hiện có của `frontend/`. Backend cung cấp dữ liệu và bảo đảm lưu idempotent. Dùng lại layout và bộ thông điệp để tránh tạo hai đường hiển thị cho bài xác thực và bài thử.

## Thiết kế triển khai

| Luồng | Thay đổi dự kiến |
| --- | --- |
| Hoàn tất, thử lại và mở lại (FR-003–005, FR-007, FR-009) | Dùng snapshot để nhận biết hết câu chính và cùng thao tác lưu ở cả hai vị trí. Trong `Lesson.tsx`, khóa **Hoàn tất** và **Sửa câu trả lời** xuyên suốt quá trình lưu và đồng bộ câu thiếu để giữ phản hồi cuối. Với `SESSION_INCOMPLETE`, mở lại snapshot bằng ID mục trên route. Nếu snapshot khớp phiên và có câu thiếu, cập nhật tập ID đã trả lời rồi chuyển thẳng đến câu thiếu đầu tiên. Nếu đồng bộ thất bại hoặc chưa tìm được câu thiếu, giữ bước hiện tại và báo lỗi theo ngôn ngữ giao diện. Nếu vẫn ở phản hồi sai cuối, mở lại cả hai nút. Chỉ lần lưu thành công do bấm nút mới chuyển kết quả trong phạm vi phiên và `replace` tới Hôm nay. Dùng nhánh tóm tắt đã lưu ở route bài cho mục đã hoàn thành. |
| Hôm nay và việc tiếp theo (FR-001–002, FR-006, FR-008–009) | Tách khối kết quả vừa chuyển khỏi vùng tải kế hoạch. Tính một mục ưu tiên duy nhất từ phản hồi mới và dùng chung quy tắc nhãn cho CTA và danh sách, đặt CTA tại một vị trí chính. Áp dụng chung phân loại đang tải, còn việc, đã xong, trống, tạm dừng, chưa có kế hoạch và lỗi tải. Dùng callback thử lại của `Load` cho 404 proxy thiếu mã nghiệp vụ. Lần thử lại chỉ tải kế hoạch và giữ kết quả bên ngoài vùng tải. Giữ danh sách, thao tác hiện có và nhóm học thêm phụ. |
| Bố cục và bài thử (FR-010–014) | Đồng bộ cột nội dung và trạng thái với UI sẵn có. Đưa điều khiển tài liệu lên trước vùng trả lời ở màn hình hẹp, giữ hai cột ở 1280 px. Kiểm tra wrap, focus, phản hồi bằng chữ và vùng chạm. Trên bài thử, đi thẳng tới kết quả từ phản hồi cuối toàn lượt, tính điểm theo kết quả câu cuối và gửi tối đa một sự kiện hoàn thành mỗi lượt. |
| Nghiệm thu (SC-001–006) | Cập nhật ba bộ e2e hiện có, kiểm tra nhãn và route ở `vi`/`en`. Dùng ca cô lập cho trạng thái, lỗi và thời điểm phản hồi; dùng ca API thật cho mở lại, ghi nhận một lần và bài thử với dữ liệu seed. |

[Nghiên cứu Phase 0](research.md) · [Mô hình dữ liệu](data-model.md) · [Giao diện](contracts/navigation.md) · [REST](contracts/rest-api.md) · [Nghiệm thu](quickstart.md)

## Theo dõi độ phức tạp

| Vi phạm | Vì sao cần ngoại lệ | Phương án đơn giản hơn và lý do loại |
| --- | --- | --- |
| Nguyên tắc V và mục Framework của hiến pháp v1.2.0 yêu cầu Flutter cho mọi client. 011 đề xuất sửa React cho Hôm nay, bài học/ôn tập/học thêm, kết quả và bài học thử trên web. | Brief yêu cầu cải thiện luồng đang chạy trong `frontend/`. Tái sử dụng route, guard, cơ chế phiên, API, nội dung, bố cục và Playwright đang chạy đúng trên client này. Ngoại lệ giới hạn ở các luồng nêu trên của 011. Khi cùng duy trì `frontend/` và `client/`, các thay đổi UI, chuỗi và nghiệm thu trình duyệt có thể phải làm hai lần, và hành vi có thể lệch giữa hai client. Hợp đồng REST dùng chung giữ một nguồn dữ liệu và một nơi ghi nhận tiến độ. Chi phí triển khai 011 dự kiến gồm sửa luồng React và mở rộng các ca kiểm thử sẵn có. | Flutter-only giảm chi phí duy trì hai bản UX về dài hạn và phù hợp mục tiêu đa nền tảng. Với brief hiện tại, chuyển sang Flutter cần thay đích frontend, chuyển điều hướng và trạng thái phiên/kết quả sang router và state Flutter, thiết kế lại bố cục/focus bằng widget và xây lại ca nghiệm thu trình duyệt cho cả hai ngôn ngữ. Việc đó có phạm vi rộng hơn sửa luồng React đã có và không cải thiện trực tiếp client mà brief chỉ định. Dùng cả hai cho 011 sẽ lặp lại các thay đổi trên. Chi phí đánh giá theo thành phần cần sửa và kiểm chứng, vì 011 chưa có ước lượng thời gian di trú thực nghiệm. |
