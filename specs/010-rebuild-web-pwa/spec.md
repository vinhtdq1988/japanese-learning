# Đặc tả tính năng xây dựng lại web học tiếng Nhật

**Thư mục tính năng** `specs/010-rebuild-web-pwa`  
**Ngày tạo** 2026-12-01  
**Trạng thái** Bản nháp  
**Đầu vào** Xây dựng frontend web mới dựa trên bản web đã build, sử dụng React + TypeScript + Vite + Tailwind CSS + PWA.  
**Giai đoạn** Giai đoạn 1 (học cá nhân). Hỗ trợ các tiêu chí (1), (2), (3) và (5) của hiến pháp về bắt đầu học ngay, phiên học 5–15 phút, lộ trình phù hợp và theo dõi tiến độ.  
**Điều kiện về hiến pháp** Lựa chọn công nghệ trong đầu vào xung đột với Nguyên tắc V và mục Ràng buộc công nghệ & phạm vi của hiến pháp v1.2.0, vốn yêu cầu Flutter cho mọi client. Kế hoạch phải ghi nhận cách xử lý xung đột trong mục đối chiếu hiến pháp trước khi triển khai. Nếu cần sửa hiến pháp, bản sửa phải được chủ dự án phê duyệt theo quy trình quản trị. [Hiến pháp dự án](../../.specify/memory/constitution.md)

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện người dùng 1 – Dùng thử và vào đúng nơi sau khi đăng nhập (P1)

Khách có thể xem trang giới thiệu và làm bài mẫu trước khi quyết định đăng ký. Người có tài khoản dùng thông tin đăng nhập hiện có và có thể tiếp tục từ liên kết đã mở.

**Kiểm thử tự động độc lập** — Dùng phiên trình duyệt sạch và dữ liệu tài khoản kiểm thử để xác minh luồng dùng thử, đăng ký, đăng nhập từ liên kết và khôi phục mật khẩu hoặc tài khoản.

**Kịch bản chấp nhận**

1. **Cho** khách chưa đăng nhập, **khi** mở trang giới thiệu, **thì** họ có thể đăng ký, đăng nhập hoặc vào bài mẫu. Bài mẫu cho phản hồi và hiển thị kết quả. Khách thử tính năng cần tài khoản sẽ thấy cách đăng nhập hoặc đăng ký. (FR-001)
2. **Cho** người dùng có tài khoản và quyền truy cập, **khi** mở liên kết trực tiếp đến bài học sau khi phiên hết hạn, **thì** ứng dụng yêu cầu đăng nhập rồi đưa họ đến đúng bài học. Tải lại trang vẫn giữ đúng đích. (FR-002)
3. **Cho** người dùng quên mật khẩu hoặc có tài khoản đang chờ xóa, **khi** đi theo luồng khôi phục tương ứng, **thì** họ thấy đúng trạng thái của tài khoản và có thể thực hiện các bước mà bản web tham chiếu đang hỗ trợ. (FR-001, FR-002)
4. **Cho** khách chưa có tài khoản, **khi** hoàn thành bài đánh giá xếp lớp dùng thử, **thì** họ thấy kết quả và cách đăng ký để nhận lộ trình cá nhân. (FR-001)
5. **Cho** khách chưa có tài khoản, **khi** hoàn tất đăng ký bằng thông tin hợp lệ, **thì** họ có thể truy cập luồng thiết lập lộ trình cá nhân với tài khoản vừa tạo. (FR-001)

### Câu chuyện người dùng 2 – Học, ôn và xem tiến độ với tài khoản hiện có (P1)

Người học muốn thấy việc cần làm hôm nay, hoàn thành một phiên ngắn và tiếp tục lộ trình đang học khi chuyển sang bản web mới.

**Kiểm thử tự động độc lập** — Dùng dữ liệu của một tài khoản mới và một tài khoản có lịch sử học, bài được giao và mục đến hạn ôn. Tự động hoàn thành một bài học và một lượt ôn, xác minh tiến độ trước và sau, rồi kiểm tra các lựa chọn trong lộ trình và hồ sơ.

**Kịch bản chấp nhận**

1. **Cho** người học chưa có lộ trình, **khi** thiết lập mục tiêu, trình độ, thời gian và lựa chọn làm hoặc bỏ qua bài xếp lớp, **thì** họ nhận được kế hoạch cá nhân và thấy việc có thể bắt đầu trong ngày. (FR-003)
2. **Cho** người học đã có tiến độ, **khi** đăng nhập, mở Hôm nay, tiếp tục bài đang dở và làm một lượt ôn đến hạn, **thì** họ thấy lộ trình, lịch ôn và lịch sử đã có. Câu trả lời, phản hồi, kết quả và tiến độ tương ứng hiển thị sau khi được xác nhận. (FR-003, FR-004)
3. **Cho** người học theo lộ trình cá nhân, **khi** mở phần điều chỉnh lộ trình và hồ sơ, **thì** họ có thể đổi mục tiêu hoặc thời gian, ưu tiên kỹ năng, bỏ qua nội dung đã thành thạo, tạm dừng, tiếp tục hoặc yêu cầu tạo lại lộ trình. Các lựa chọn ngôn ngữ và quản lý tài khoản hiện có vẫn sử dụng được. (FR-004)

### Trường hợp biên

- Trong lúc chờ dữ liệu, người dùng thấy trạng thái đang tải. Khi chưa có kế hoạch hoặc chưa đến hạn ôn, người dùng thấy trạng thái trống và bước tiếp theo nếu có. Khi tải dữ liệu thất bại rồi dịch vụ phục hồi, người dùng có thể thử lại tại màn hình đó và thấy dữ liệu. (FR-011)
- Với liên kết cũ hết hạn, nội dung bị xóa hoặc địa chỉ sai, người dùng thấy thông báo phù hợp và có đường quay lại khu vực dùng được theo quyền của họ. (FR-002)
- Sau khi đăng xuất hoặc đổi tài khoản trên cùng thiết bị, liên kết và lịch sử trình duyệt chỉ hiển thị dữ liệu học mà phiên hiện tại có quyền xem. (FR-006)

## Yêu cầu *(bắt buộc)*

### Yêu cầu chức năng

- **FR-001** — Bản web mới PHẢI cung cấp trang giới thiệu, dùng thử, xếp lớp dùng thử, đăng ký, đăng nhập, đặt lại mật khẩu và khôi phục tài khoản chờ xóa theo hành vi hiện có.
- **FR-002** — Với các luồng trong câu chuyện 1 và 2, bản web mới PHẢI mở đúng đích cho liên kết hiện có, giữ đích hợp lệ khi tải lại hoặc phải đăng nhập trước, và thông báo rõ khi liên kết không còn dùng được. Việc hiển thị nội dung PHẢI tuân theo trạng thái tài khoản và quyền hiện hành.
- **FR-003** — Người học PHẢI dùng được lộ trình cá nhân hóa từ dữ liệu học hiện có. Luồng thiết lập mục tiêu, xếp lớp tùy chọn, Hôm nay, bài học, ôn tập và tiến độ PHẢI phục vụ cùng mục tiêu học, quỹ thời gian, lịch ôn và cách xác định hoàn thành như bản tham chiếu.
- **FR-004** — Người học PHẢI tiếp tục được bài đang dở, làm các dạng bài hiện có, nhận phản hồi, xem kết quả và lịch sử, quản lý hồ sơ, đổi ngôn ngữ và sử dụng các lựa chọn điều chỉnh lộ trình theo phạm vi quyền của mình.
- **FR-006** — Bản web mới PHẢI áp dụng quyền truy cập theo tài khoản cho hồ sơ và dữ liệu học cá nhân, kể cả khi mở liên kết trực tiếp, đã đăng xuất hoặc đổi tài khoản trên cùng thiết bị.
- **FR-011** — Màn hình lấy dữ liệu PHẢI thể hiện trạng thái đang tải, không có dữ liệu hoặc lỗi nếu tương ứng. Khi lỗi tải có thể phục hồi, người dùng PHẢI có thao tác thử lại trên màn hình đó.

### Đối tượng chính

- **Tài khoản** — Danh tính, trạng thái tài khoản, ngôn ngữ, vai trò và quyền truy cập của người dùng.
- **Lộ trình và việc học hôm nay** — Mục tiêu, trình độ, quỹ thời gian, các mục được giao hoặc đến hạn ôn và lựa chọn điều chỉnh của người học.
- **Phiên học và kết quả** — Bài học hoặc lượt ôn, câu trả lời, phản hồi, kết quả đã xác nhận và tác động đến tiến độ.
- **Bài mẫu công khai** — Nội dung, câu hỏi và phản hồi dùng thử dành cho khách.

## Tiêu chí thành công *(bắt buộc)*

### Kết quả đo lường được

- **SC-001** — 100% kịch bản chấp nhận và trường hợp biên của câu chuyện 1 và 2 đạt kết quả mong đợi khi chạy tự động. Với dữ liệu học tương đương, lộ trình, lịch ôn và tiến độ khớp với kết quả của bản tham chiếu.
- **SC-002** — Kiểm thử tự động hoàn thành ít nhất một bài học được mở từ Hôm nay và một lượt ôn đến hạn. Cả hai kết quả đã xác nhận xuất hiện đúng trong lịch sử và tiến độ sau khi tải lại trang.
- **SC-004** — 100% ca kiểm thử tự động về liên kết hết hạn, phiên hết hạn, đăng xuất hoặc đổi tài khoản đưa người dùng đến trạng thái phù hợp. Có 0 trường hợp hiển thị dữ liệu học cá nhân ngoài quyền truy cập.

## Giả định

- Bản dựng sẵn trong `client/build/web` là mốc về giao diện và hành vi cho hai câu chuyện trong phạm vi. [Điều hướng hiện có](../../client/lib/router.dart) · [Học cá nhân](../001-phase1-mvp/spec.md)
- Bản web mới dùng cùng tài khoản, quyền, dữ liệu học và quy tắc nghiệp vụ phía sau bản hiện có. Tính năng nghiệp vụ mới, chuyển dữ liệu và phát hành ứng dụng Android hoặc iOS riêng nằm ngoài phạm vi.
- Câu chuyện 3 (lớp học và quản trị), câu chuyện 4 (cài đặt, học ngoại tuyến và cập nhật ứng dụng) và câu chuyện 5 (trải nghiệm đa thiết bị) nằm ngoài phạm vi đợt này. PWA vẫn là ràng buộc công nghệ theo đầu vào. Đổi ngôn ngữ trong hồ sơ thuộc câu chuyện 2.
- Toàn bộ nghiệm thu được xác minh bằng kiểm thử tự động, sử dụng dữ liệu thử đại diện cho khách, tài khoản mới và tài khoản đã có lịch sử học. Kết quả chạy kiểm thử là căn cứ nghiệm thu.
