# Đo tải Web lần đầu — Người học

## Bản nền

- Revision 6df2b0141823781179f7b112240549dfeb01f963, Flutter 3.47.9, Chrome/157.0.8103.79. Ngày đo 2026-11-18, giờ Asia/Bangkok.
- Chrome headless 1440 × 1000, DPR 1, CPU 1×, 40 ms, tải xuống 1.250.000 byte/s, tải lên 625.000 byte/s, timeout 30 giây. HTTPS cùng origin qua nginx Windows 1.27.5.
- Phiên hợp lệ được chuẩn bị ngoài thời gian đo, fixture có một bài chưa bắt đầu. Khôi phục trạng thái bài trước mỗi lượt. Kiểm tra đúng bài qua thao tác bấm Bắt đầu.
- 30/30 lượt thành công, p75 **13534 ms**.

### Chẩn đoán

Lượt chẩn đoán riêng trước tối ưu ghi nhận JavaScript khoảng 356–3.506 ms, CanvasKit 353–3.566 ms, TTF 4.019–12.015 ms và bắt đầu tải kế hoạch lúc 12.990 ms. `/today` kết thúc lúc 14.657 ms, đồng thời có bốn lần đọc `/me` và một lần đọc `/path`. Ưu tiên giảm byte của phông và dùng chung các yêu cầu hồ sơ đang chạy theo tài khoản. Các số thời gian ở đoạn này đến từ một lượt chẩn đoán, còn p75 dùng đủ 30 lượt ở bảng dưới.

Thử nghiệm WOFF2 biến thiên đầy đủ và chia sẻ lượt đọc hồ sơ ngày 2026-11-19 đạt 30/30 lượt, p75 10.742 ms. Log nginx ghi một lượt `/me` trong lần tải Hôm nay. `/path` vẫn chạy cùng lúc với `/today` trong thử nghiệm này. Bản kế tiếp chờ kế hoạch trước khi yêu cầu thông báo phạm vi từ `/path`, và giới hạn thông báo lớp vào phiên hiện tại.

Trace bản release `working-tree-c96e7722539d` cho thấy gói ứng dụng WebAssembly tải xong lúc 3.198 ms và phông WOFF2 tải xong lúc 7.095 ms. Một lượt `/me` chạy từ 9.185 đến 10.443 ms. `/today` chạy từ 9.186 đến 10.442 ms, hiển thị nút bắt đầu đúng bài lúc 10.971 ms. Yêu cầu bổ trợ `/path` bắt đầu sau đó, lúc 11.047 ms. Kiểm thử Flutter xác minh lần đọc hồ sơ mới sau thao tác làm mới, đồng bộ ngôn ngữ, thông báo lớp và giới hạn phạm vi xuất hiện khi phản hồi đến.

Yêu cầu kế hoạch đã chuẩn bị chiếm 1.256 ms trong khoảng 10.971 ms đến điểm sẵn sàng. Phần khởi tạo phía trình duyệt chiếm hơn 9 giây trước yêu cầu đó. Giữ đường đọc kế hoạch hiện hành trong backend. Đây là lượt chẩn đoán riêng, chạy trong lúc bộ kiểm thử Flutter đang hoạt động.

| Lượt | Kết quả | Thời gian (ms) | Thao tác hoặc lý do |
|---:|---|---:|---|
| 1 | success | 16783 | start-lesson |
| 2 | success | 12712 | start-lesson |
| 3 | success | 12706 | start-lesson |
| 4 | success | 13534 | start-lesson |
| 5 | success | 12915 | start-lesson |
| 6 | success | 12582 | start-lesson |
| 7 | success | 12547 | start-lesson |
| 8 | success | 12961 | start-lesson |
| 9 | success | 12769 | start-lesson |
| 10 | success | 12709 | start-lesson |
| 11 | success | 13211 | start-lesson |
| 12 | success | 13292 | start-lesson |
| 13 | success | 15990 | start-lesson |
| 14 | success | 17527 | start-lesson |
| 15 | success | 13961 | start-lesson |
| 16 | success | 12781 | start-lesson |
| 17 | success | 12817 | start-lesson |
| 18 | success | 12910 | start-lesson |
| 19 | success | 12589 | start-lesson |
| 20 | success | 12688 | start-lesson |
| 21 | success | 12686 | start-lesson |
| 22 | success | 12863 | start-lesson |
| 23 | success | 12680 | start-lesson |
| 24 | success | 12636 | start-lesson |
| 25 | success | 13069 | start-lesson |
| 26 | success | 12772 | start-lesson |
| 27 | success | 12959 | start-lesson |
| 28 | success | 16853 | start-lesson |
| 29 | success | 14921 | start-lesson |
| 30 | success | 13633 | start-lesson |

## Đối chiếu hai bản phát hành cùng ngày

Ngày đo 2026-11-19 (Asia/Bangkok). Bản nền `6df2b0141823781179f7b112240549dfeb01f963` và bản tối ưu `working-tree-c96e7722539d` dùng cùng hostname, SDK, trình duyệt và cấu hình mạng như phần chuẩn bị trong [quickstart.md](quickstart.md). Kiểm tra SHA-256 của tài nguyên trả về qua HTTPS trước và sau mỗi nhóm đo.

| Bản | Thành công | Thất bại | p75 (ms) |
|---|---:|---:|---:|
| Nền (CanvasKit) | 30/30 | 0 | 12917 |
| Tối ưu (skwasm) | 30/30 | 0 | 8793 |

Mức giảm p75 **31,93%**. Tỷ lệ thành công sau tối ưu **100%**.

| Lượt | Nền (ms hoặc lỗi) | Tối ưu (ms hoặc lỗi) | Đích tối ưu |
|---:|---:|---:|---|
| 1 | 12909 | 9082 | start-lesson |
| 2 | 13368 | 8944 | start-lesson |
| 3 | 13085 | 8901 | start-lesson |
| 4 | 12644 | 8861 | start-lesson |
| 5 | 12762 | 8586 | start-lesson |
| 6 | 12947 | 8793 | start-lesson |
| 7 | 12823 | 8721 | start-lesson |
| 8 | 12706 | 8704 | start-lesson |
| 9 | 12917 | 8535 | start-lesson |
| 10 | 13092 | 8602 | start-lesson |
| 11 | 12782 | 8616 | start-lesson |
| 12 | 12681 | 8552 | start-lesson |
| 13 | 12816 | 8594 | start-lesson |
| 14 | 12713 | 8652 | start-lesson |
| 15 | 12629 | 8697 | start-lesson |
| 16 | 12916 | 8632 | start-lesson |
| 17 | 12913 | 8639 | start-lesson |
| 18 | 12675 | 8838 | start-lesson |
| 19 | 12961 | 8639 | start-lesson |
| 20 | 12691 | 8908 | start-lesson |
| 21 | 12759 | 8628 | start-lesson |
| 22 | 12723 | 8715 | start-lesson |
| 23 | 12884 | 8624 | start-lesson |
| 24 | 12911 | 8850 | start-lesson |
| 25 | 12556 | 8652 | start-lesson |
| 26 | 12990 | 8753 | start-lesson |
| 27 | 12587 | 8579 | start-lesson |
| 28 | 12675 | 8576 | start-lesson |
| 29 | 12697 | 8619 | start-lesson |
| 30 | 13234 | 8543 | start-lesson |
