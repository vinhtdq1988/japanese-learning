# Nghiệm thu trên bản Web release

## Chuẩn bị

Cần Docker Compose, Chrome desktop, chứng chỉ HTTPS được máy đo tin cậy và môi trường thử nghiệm với các tài khoản tổng hợp. Làm theo mục triển khai của [backend/README.md](../../backend/README.md) để thiết lập TLS và JWT_SECRET. Dùng checkout riêng cho revision nền và revision cần nghiệm thu, chạy lần lượt trên cùng hostname và bộ dữ liệu. Ghi revision, phiên bản Flutter/Chrome, thiết bị, viewport, ngôn ngữ, mạng và ngày học. Chuẩn bị một người học có mục tiêu và bài chưa bắt đầu, một người học có kế hoạch rỗng và tài khoản thử các trạng thái phiên.

Từ thư mục gốc của mỗi checkout:

```powershell
docker compose --profile app build --build-arg FLUTTER_VERSION=<flutter-tag> web
docker compose --profile app up -d
docker compose exec api node dist/src/seed/index.js
```

Thay `<flutter-tag>` bằng cùng tag Flutter đã chọn cho cả hai bản. Kiểm tra API và dữ liệu thử nghiệm trước khi đo. Đọc địa chỉ điều hướng thực tế của bản Web, kể cả phần hash nếu router dùng hash.

### Cấu hình đo feature 009

- Revision nền `6df2b0141823781179f7b112240549dfeb01f963`. Flutter `3.47.9` (`c197ca5199e9ee5661e865596c9c07294dfab51c`), Dart `3.13.7`, Chrome `157.0.8103.79`.
- Windows x64, Chrome headless, viewport 1440 × 1000, DPR 1, CPU 1×. Độ trễ 40 ms, tải xuống 1.250.000 byte/s, tải lên 625.000 byte/s, timeout 30 giây. Giữ cùng máy, múi giờ, ngôn ngữ và fixture cho phép so sánh.
- Trên máy đo này Docker Compose không có sẵn. Bản release nền được dựng bằng `flutter build web --release --no-web-resources-cdn --base-href / --no-pub` sau khi đã chuẩn bị phụ thuộc. Phục vụ tại `https://localhost:8443/` bằng nginx Windows 1.27.5 từ cấu hình repo, với cổng, TLS, document root và upstream trỏ vào môi trường loopback riêng. API và PostgreSQL 17 chạy cục bộ với dữ liệu tổng hợp. Giữ cách triển khai này giống nhau giữa hai bản và dùng pin chứng chỉ cục bộ cho phiên Chrome đo.
- Khi dựng bản tối ưu theo cách cục bộ, dùng cùng SDK và thêm `--wasm`. Chrome hỗ trợ WebAssembly GC sẽ dùng skwasm. Flutter vẫn tạo gói JavaScript/CanvasKit dự phòng. Dockerfile và script release dùng cùng bước đóng gói để chọn WOFF2 và gắn SHA-256 của từng gói mã vào URL trong bootstrap.

```powershell
Push-Location client
flutter build web --release --wasm --no-web-resources-cdn --base-href / --no-pub
dart tool/prepare_web_fonts.dart build/web
Pop-Location
```

Phông WOFF2 là bản chuyển đổi đầy đủ từ TTF đi kèm. Khi cập nhật phông, dùng fontTools 4.68.0 và Brotli 1.2.1, mở TTF với `TTFont(..., recalcTimestamp=False)`, đặt `font.flavor = 'woff2'` và lưu vào `client/assets/fonts/NotoSansJP.woff2`. Kiểm tra ánh xạ glyph và hiển thị trong Chromium trước khi phát hành.

## Đo hai luồng

Có thể tự động hóa bằng Node.js có WebSocket tích hợp và Chrome desktop. Chạy từ thư mục gốc với đường dẫn Chrome và revision của bản đang được phục vụ:

```powershell
node client/tool/measure_startup.mjs --url https://localhost:8443/ --chrome '<chrome.exe>' --revision '<revision>' --flutter 3.47.9 --runs 30
```

Với chứng chỉ thử nghiệm, thêm `--trusted-cert <pem>`. Với luồng người học, thêm `--lane learner --session-file <json>`, `--item-id <id>`, `--plan-label <tên bài>` và `--reset-fixture <script-mjs>`. Tệp phiên cục bộ cần hai trường `accessToken` và `refreshToken` của tài khoản tổng hợp, còn script đặt lại cần đưa bài về trạng thái ban đầu trước mỗi lượt. Tạo phiên còn đủ thời gian cho toàn bộ nhóm mẫu. Dùng `--trace` cho lượt chẩn đoán riêng.

1. Mở Chrome với hồ sơ thử nghiệm. Trong DevTools bật Disable cache, Bypass for network cho service worker nếu có, và đặt cùng cấu hình mạng/CPU. Bắt đầu mỗi lượt từ trang trống với tab hoặc context mới. Với khách, xóa dữ liệu phiên. Với người học, đăng nhập trong bước chuẩn bị ngoài thời gian đo và giữ dữ liệu phiên hợp lệ trong context đo. Đảm bảo phiên chưa hết hạn và khôi phục fixture nếu thao tác thử làm đổi trạng thái bài.
2. Mở địa chỉ gốc và ghi thời gian từ navigation đến điểm sẵn sàng trong [hợp đồng UI](contracts/startup-ui.md). Dùng Performance recording có screenshots và xác minh thao tác ngay tại điểm sẵn sàng. Khi dùng công cụ đo tự động, xác thực bộ nhận diện trên cả hai bản Flutter trước khi thu hàng loạt. Flutter Web dùng skwasm hoặc CanvasKit để vẽ nội dung lên canvas. Khi dùng bộ nhận diện accessibility, bật semantics giống nhau ở cả hai bản và kiểm tra nó nhận đúng nội dung và nút đang hiển thị. Dùng cùng phương pháp quan sát cho hai bản. Chốt trước timeout chung, ví dụ 30 giây. Đếm sai đích, timeout và thao tác thất bại là lượt thất bại.
3. Lặp ít nhất 30 lượt mỗi luồng mỗi bản. Với luồng khách, xác nhận cả hai nút hoạt động qua các lượt kiểm tra riêng. Với luồng Hôm nay, xác nhận đúng kế hoạch và nút mở đúng bài. Thu vài waterfall chẩn đoán riêng để tránh bật ghi trace nặng chỉ ở một trong hai bản.
4. Tính p75 theo [data-model.md](data-model.md) và tỷ lệ thành công. Mỗi luồng phải đạt mức giảm p75 ít nhất 25% và tỷ lệ thành công sau tối ưu ít nhất 95%. Ghi các điều kiện, số lượt và lỗi cùng kết quả. Thiếu số đo nền hoặc nhóm đối chứng tương đương thì chưa thể nghiệm thu hiệu năng.

## Hồi quy chức năng

Trên bản release, mở trực tiếp đăng nhập, thử liên kết sâu được phép và bị giới hạn với phiên phù hợp, thử phiên hết hạn, tài khoản chờ xóa và kế hoạch rỗng. Để tái hiện FR-004, chặn riêng lời gọi kế hoạch trong DevTools, mở Hôm nay, xác nhận trạng thái lỗi, bỏ chặn và thử lại ngay trên màn hình. Thử mở khi mất mạng trước bootstrap rồi mở lại sau khi kết nối. Kiểm tra DevTools Console và Network để xác nhận CSP, tài nguyên cùng origin, chữ Nhật và việc tải tuyến ngoài luồng chính sau khi khởi động.

Chạy bộ hồi quy hiện có sau khi chuẩn bị SDK và sinh mã client theo [hướng dẫn API client](../../client/lib/data/api/README.md):

```powershell
Push-Location client
flutter analyze
flutter test
Pop-Location
Push-Location backend
pnpm exec vitest run tests/unit/web-csp.test.ts
Pop-Location
```
