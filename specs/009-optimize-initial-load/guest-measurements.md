# Đo tải Web lần đầu — Khách

## Bản nền

- Revision 6df2b0141823781179f7b112240549dfeb01f963.
- Flutter 3.47.9, Chrome/157.0.8103.79. Ngày đo 2026-11-18, giờ Asia/Bangkok.
- Chrome headless 1440 × 1000, DPR 1, CPU 1×, 40 ms, tải xuống 1.250.000 byte/s, tải lên 625.000 byte/s, timeout 30 giây. HTTPS cùng origin qua nginx Windows 1.27.5.
- Tải nguội, không có phiên. Xác nhận CTA đăng nhập/đăng ký bằng thao tác thật sau mốc sẵn sàng.
- 30/30 lượt thành công, p75 **12807 ms**.

### Chẩn đoán

Waterfall của bản nền cho thấy mã và CanvasKit tải trước, còn phông Noto Sans JP tải trong lúc Flutter khởi tạo bộ kết xuất. nginx nhận diện tệp TTF là loại mặc định, nên gửi đủ 9.589.900 byte dù client chấp nhận gzip. Thử nghiệm sửa MIME trên cùng bản JavaScript đưa số byte truyền xuống 6.136.234. Phương án WOFF2 giảm tiếp xuống 4.350.080 byte, giữ nguyên ánh xạ glyph và dành định dạng TTF cho bản dựng Flutter native và kiểm tra nội dung của backend.

Thử nghiệm WOFF2 biến thiên đầy đủ ngày 2026-11-19 đạt 30/30 lượt, p75 11.202 ms, giảm 12,5% so với số đo nền ngày 2026-11-18. Bộ kiểm thử Flutter chạy trong một phần phép thử này. Kết quả dùng để chọn phép thử tiếp theo. Bản WOFF2 giữ đủ 16.732 điểm mã nhưng vẫn truyền 4.350.080 byte trên đường tải chính.

Phương án giảm WOFF2 xuống một độ đậm đạt khoảng 8 giây trong hai lượt chẩn đoán, nhưng mất độ đậm của tiêu đề và nút trên ảnh chụp màn hình. Preload phông đầy đủ đưa thời điểm bắt đầu tải phông từ 3.817 ms về 348 ms, nhưng hai lượt đó chậm hơn bản không preload. Giữ phông WOFF2 biến thiên đầy đủ.

Thử nghiệm skwasm và WOFF2 đạt 2/2 lượt, lượt chậm nhất 8.652 ms. Trace ghi 1.709.888 byte cho skwasm và 1.574.574 byte cho gói ứng dụng WebAssembly. Bản phát hành chọn cách dựng này với JavaScript/CanvasKit dự phòng. Gói mã có định danh SHA-256 trong URL để trình duyệt lấy đúng phiên bản sau cập nhật.

| Lượt | Kết quả | Thời gian (ms) | Đích sau khi bấm |
|---:|---|---:|---|
| 1 | success | 12823 | /login |
| 2 | success | 13082 | /register |
| 3 | success | 12512 | /login |
| 4 | success | 12526 | /register |
| 5 | success | 12689 | /login |
| 6 | success | 12723 | /register |
| 7 | success | 12461 | /login |
| 8 | success | 13079 | /register |
| 9 | success | 12800 | /login |
| 10 | success | 12897 | /register |
| 11 | success | 12347 | /login |
| 12 | success | 12744 | /register |
| 13 | success | 12121 | /login |
| 14 | success | 12530 | /register |
| 15 | success | 13221 | /login |
| 16 | success | 12807 | /register |
| 17 | success | 12546 | /login |
| 18 | success | 12868 | /register |
| 19 | success | 12519 | /login |
| 20 | success | 12550 | /register |
| 21 | success | 12539 | /login |
| 22 | success | 12664 | /register |
| 23 | success | 12803 | /login |
| 24 | success | 12730 | /register |
| 25 | success | 12715 | /login |
| 26 | success | 12480 | /register |
| 27 | success | 12817 | /login |
| 28 | success | 12405 | /register |
| 29 | success | 12658 | /login |
| 30 | success | 12510 | /register |

## Đối chiếu hai bản phát hành cùng ngày

Ngày đo 2026-11-19 (Asia/Bangkok). Bản nền `6df2b0141823781179f7b112240549dfeb01f963` và bản tối ưu `working-tree-c96e7722539d` dùng cùng hostname, SDK, trình duyệt và cấu hình mạng như phần chuẩn bị trong [quickstart.md](quickstart.md). Kiểm tra SHA-256 của tài nguyên trả về qua HTTPS trước và sau mỗi nhóm đo.

| Bản | Thành công | Thất bại | p75 (ms) |
|---|---:|---:|---:|
| Nền (CanvasKit) | 30/30 | 0 | 12132 |
| Tối ưu (skwasm) | 30/30 | 0 | 8437 |

Mức giảm p75 **30,46%**. Tỷ lệ thành công sau tối ưu **100%**.

| Lượt | Nền (ms hoặc lỗi) | Tối ưu (ms hoặc lỗi) | Đích tối ưu |
|---:|---:|---:|---|
| 1 | 12580 | 8637 | /login |
| 2 | 13170 | 8618 | /register |
| 3 | 12254 | 8303 | /login |
| 4 | 12029 | 8339 | /register |
| 5 | 12219 | 8560 | /login |
| 6 | 12002 | 8346 | /register |
| 7 | 12036 | 8356 | /login |
| 8 | 12008 | 8467 | /register |
| 9 | 12016 | 8347 | /login |
| 10 | 12176 | 8425 | /register |
| 11 | 11999 | 8373 | /login |
| 12 | 12021 | 8457 | /register |
| 13 | 12062 | 8341 | /login |
| 14 | 12006 | 8286 | /register |
| 15 | 12019 | 8437 | /login |
| 16 | 12063 | 8413 | /register |
| 17 | 12132 | 8326 | /login |
| 18 | 12351 | 8303 | /register |
| 19 | 12197 | 8416 | /login |
| 20 | 12039 | 8371 | /register |
| 21 | 12032 | 8432 | /login |
| 22 | 12017 | 8349 | /register |
| 23 | 12020 | 8360 | /login |
| 24 | 12022 | 8407 | /register |
| 25 | 12054 | 8396 | /login |
| 26 | 12016 | 8438 | /register |
| 27 | 12022 | 8436 | /login |
| 28 | 12028 | 8283 | /register |
| 29 | 12056 | 8500 | /login |
| 30 | 12052 | 8387 | /register |
