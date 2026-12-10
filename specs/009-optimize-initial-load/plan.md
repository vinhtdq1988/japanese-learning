# Kế hoạch triển khai: Tối ưu thời gian tải lần đầu

**Nhánh làm việc** `master` | **Feature** `009-optimize-initial-load` | **Ngày** 2026-11-18 | **Đặc tả** [spec.md](spec.md)

## Tóm tắt

Đo bản Web release từ lúc mở địa chỉ đến khi trang giới thiệu hoặc kế hoạch Hôm nay hiển thị và thao tác chính dùng được. Phân tích đường tải chung và phần chờ kế hoạch riêng của người học. Thử từng thay đổi có thể đo riêng, giữ những thay đổi có hiệu quả và xác nhận lại toàn bộ hành trình trên bản release cuối.

## Bối cảnh kỹ thuật

- **Ngôn ngữ và nền tảng** — Dart >=3.8, Flutter >=3.32 theo `client/pubspec.yaml`, đích chính là Chrome desktop. Ghim bản Flutter cụ thể khi đo.
- **Thành phần** — Flutter Web, Riverpod, go_router, Dio, nginx HTTPS và REST API cùng origin. Bản nền dùng CanvasKit. Bản tối ưu dùng build WebAssembly để Chrome chạy skwasm, kèm JavaScript/CanvasKit dự phòng. Cả hai bản tự phục vụ bộ kết xuất và phông chữ.
- **Lưu trữ** — Dùng TokenStore hiện hành và PostgreSQL của môi trường thử nghiệm. Kết quả đo nằm trong tệp cục bộ đã loại thông tin phiên.
- **Kiểm thử** — Flutter unit/widget, Chrome trên bản release qua nginx, kiểm thử CSP hiện có. Quy trình tại [quickstart.md](quickstart.md).
- **Mục tiêu** — p75 giảm ít nhất 25% và tỷ lệ thành công ít nhất 95% cho mỗi luồng. Tối thiểu 30 lần mở mỗi luồng mỗi bản. Đạt toàn bộ trường hợp biên trong SC-004.
- **Phạm vi** — Khách và người học có phiên hợp lệ trong lần tải nguội. Kiểm thử tải đồng thời thuộc feature 002. Quy tắc phân quyền, bảo vệ tài nguyên Web và chữ Nhật là điều kiện triển khai.

## Kiểm tra hiến pháp

| Nguyên tắc | Trước nghiên cứu | Sau thiết kế |
|---|---|---|
| I. Học vi mô | Đạt. Giảm thời gian chờ vào buổi học. | Hành động bắt đầu bài vẫn dùng kế hoạch hiện hành và thời lượng đã phân bổ. |
| II. Cá nhân hóa | Đạt. API hiện hành là nguồn kế hoạch. | Hôm nay chỉ hiển thị dữ liệu đã nhận cho phiên hiện tại. |
| III. Người học kiểm soát | Đạt. Giữ lựa chọn và quyền truy cập hiện hành. | Kiểm tra chuyển hướng, quyền truy cập, thử lại và các trạng thái tài khoản. |
| IV. Phương pháp học | Đạt. Tập trung vào thời gian mở ứng dụng. | Giữ thuật toán học, ôn và tiến độ hiện hành. Kiểm thử bắt đầu bài thực tế. |
| V. Flutter, ưu tiên Web | Đạt. Tối ưu trong client hiện tại. | Bootstrap và phép đo trình duyệt nằm ở biên Web. Màn hình và trạng thái nghiệp vụ dùng Flutter. |
| VI. Kiến trúc tách biệt | Đạt. Dùng hợp đồng REST hiện hành. | Xác thực và dữ liệu học thuộc backend. Thay đổi dự kiến dùng client và cách phục vụ bản Web, với hợp đồng API hiện hành. |

Không cần ngoại lệ hiến pháp.

## Cấu trúc dự án

- `client/web/index.html`, `client/Dockerfile`, `client/nginx.conf` — bootstrap và phân phối bản Web.
- `client/lib/app.dart`, `client/lib/router.dart`, `client/lib/data/session_controller.dart` — khởi động, khôi phục phiên và điều hướng.
- `client/lib/presentation/today/`, các provider liên quan — dữ liệu cần để bắt đầu học và nội dung bổ trợ.
- `client/test/`, `client/integration_test/`, `client/tool/` — hồi quy và công cụ đo. `backend/tests/unit/web-csp.test.ts` kiểm tra CSP.
- Tài liệu feature gồm [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [hợp đồng UI](contracts/startup-ui.md) và [hướng dẫn nghiệm thu](quickstart.md).

## Trình tự triển khai và nghiệm thu

1. Khóa revision nền và môi trường. Đo hai luồng với cùng bộ đo ngoài ứng dụng, thu trace cho bootstrap, tải tài nguyên, khôi phục phiên, dữ liệu kế hoạch và khung hình sẵn sàng.
2. So sánh kích thước truyền qua mạng và thời gian tải/biên dịch tài nguyên sớm. Nếu mã ứng dụng chiếm đường tải chính, thử tách tải các nhóm màn hình ngoài hai hành trình. Chỉ tối ưu font hoặc preload nếu trace cho thấy chúng nằm trên đường tải chính và thử nghiệm giữ được chữ Nhật, CSP cùng tài nguyên cùng origin.
3. Đảm bảo phục hồi phiên giữ đích hợp lệ qua lần chuyển hướng đầu. Dùng trạng thái tải/lỗi/thử lại hiện có ở Hôm nay. Nếu trace cho thấy cạnh tranh, ưu tiên kế hoạch trước các truy vấn phụ, rồi tải thông tin bổ trợ và kiểm tra thông báo lớp, quyền theo vai trò, đồng bộ ngôn ngữ. Điều tra độ trễ API hiện có nếu nó chiếm phần lớn thời gian sau khi vào Hôm nay.
4. Đo lại sau từng thay đổi, chọn tổ hợp đạt cả hai mục tiêu, chạy hồi quy và ghi kết quả. Nếu chưa đạt, ghi thời gian từng chặng và tiếp tục xác minh điểm nghẽn trước khi đánh dấu nghiệm thu.
