# Nghiên cứu: Tối ưu thời gian tải lần đầu

## Đường tải chung

- **Quyết định** — Dùng bản release cùng origin qua nginx làm chuẩn. Đo waterfall từ điều hướng qua bootstrap, mã Flutter, CanvasKit/phông, phiên và màn hình đích. Ưu tiên giảm mã tải sớm nếu trace xác nhận, bắt đầu với các nhóm tuyến ít liên quan đến hai hành trình.
- **Lý do** — `web/index.html` tải bootstrap async, `router.dart` import tĩnh nhiều màn hình và Dockerfile đóng gói CanvasKit/phông cùng origin. nginx có gzip sẵn. Mức ảnh hưởng từng phần cần số đo.
- **Phương án đã xét** — Preload dựa vào trace và tệp thực tế của bản dựng. Giữ bootstrap ngoài trang để tuân thủ CSP hiện tại. Đổi renderer/SDK hoặc dùng CDN đòi hỏi thay đổi điều kiện triển khai và xác minh tương thích riêng. Cache warm không đại diện lần tải nguội. Khi tách tải, kiểm tra cập nhật giữa hai bản để tránh tài nguyên mã không cùng phiên bản. [Flutter Web initialization](https://docs.flutter.dev/platform-integration/web/initialization) · [Flutter release Web](https://docs.flutter.dev/deployment/web)

## Phiên và đích điều hướng

- **Quyết định** — Dùng SessionController và route guard hiện hành, giữ đích hợp lệ khi khôi phục từ màn hình chờ và kiểm tra lại quyền trước khi hiển thị dữ liệu riêng.
- **Lý do** — Luồng splash hiện chọn màn hình mặc định khi phiên đã được đọc, nên cần xác minh liên kết trực tiếp qua cold start. Dio đã có đường phục hồi 401 và đăng xuất khi phiên hết hiệu lực.
- **Phương án đã xét** — Dự đoán đích từ trạng thái chưa xác nhận hoặc tải trước kế hoạch riêng tạo thêm rủi ro phân quyền. Giữ việc khôi phục trên đường tải chung và kiểm tra từng trạng thái phiên bằng hồi quy.

## Dữ liệu Hôm nay

- **Quyết định** — Đo riêng thời gian nhận kế hoạch và thời gian render. Chỉ dời các lời gọi bổ trợ khỏi thời điểm tải ban đầu khi trace cho thấy chúng cạnh tranh với kế hoạch. Giữ hành vi khi dữ liệu phụ đến muộn hoặc thất bại.
- **Lý do** — `TodayScreen` dựa vào `todayProvider` để hiển thị nội dung và theo dõi thêm thông tin lộ trình, lớp và nhãn bài. Dùng lại hợp đồng, trạng thái lỗi và thao tác thử lại hiện có. Nếu trace xác nhận đồng bộ ngôn ngữ và phần hiển thị thông tin lớp cùng gọi /me, thử chia sẻ yêu cầu đang chạy theo định danh phiên, giữ nguyên các điểm làm mới hồ sơ và loại kết quả thuộc phiên cũ. Nếu /today chiếm phần lớn độ trễ, phân biệt đọc kế hoạch có sẵn và lần tạo kế hoạch trong chẩn đoán backend.
- **Phương án đã xét** — Gộp endpoint hoặc lưu lại kế hoạch trong trình duyệt làm tăng chi phí đồng bộ phiên và dữ liệu. Đo và xử lý vấn đề trong luồng hiện tại trước.

## Đo từ ngoài ứng dụng

- **Quyết định** — Dùng phép đo từ Chrome cho cả hai revision với cùng thiết bị, viewport, mạng, ngôn ngữ, dữ liệu, phiên bản trình duyệt và trạng thái backend. Dùng điểm kết thúc dựa trên nội dung hiển thị và hành động dùng được. Công cụ ngoài ứng dụng cần nhận diện được cả bản nền, có xác minh thao tác và không ghi bí mật.
- **Lý do** — Thời gian bên trong Flutter bỏ qua giai đoạn tải runtime. DevTools hoặc trình điều khiển Chrome có thể bỏ qua cache và service worker HTTP trong khi giữ thông tin phiên. [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/tot/Network/)
- **Phương án đã xét** — Dùng widget test cho hồi quy, và LCP, tải xong tài liệu hoặc hết request làm số chẩn đoán. Các mốc đó không chứng minh đã thực hiện được thao tác chính.
