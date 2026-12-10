# Đặc tả tính năng: Tối ưu thời gian tải lần đầu

**Thư mục tính năng**: `009-optimize-initial-load`
**Ngày tạo**: 2026-11-18
**Trạng thái**: Bản nháp
**Đầu vào**: “optimize thời gian load lần đầu”
**Giai đoạn**: Giai đoạn 1 (MVP). Hỗ trợ tiêu chí hiến pháp (1), giúp người học bắt đầu học mà không cần tự xây dựng kế hoạch.

## Kịch bản người dùng và kiểm thử

### Câu chuyện 1 – Khách mở ứng dụng và thấy ngay cách bắt đầu (P1)

Khách lần đầu mở ứng dụng web muốn sớm thấy trang giới thiệu và có thể chọn đăng nhập hoặc đăng ký.

**Vì sao ưu tiên này**: Trang đầu tiên quyết định khách có thể bắt đầu sử dụng sản phẩm hay vẫn phải chờ.

**Kiểm thử độc lập**: Mở địa chỉ gốc trong trình duyệt với dữ liệu tải trước đã được xóa và chưa có phiên đăng nhập. Đo từ lúc bắt đầu mở địa chỉ đến khi tiêu đề và các nút đăng nhập, đăng ký hiển thị và dùng được.

**Kịch bản chấp nhận**

1. **Cho** khách chưa đăng nhập, **Khi** mở địa chỉ gốc lần đầu, **Thì** trang giới thiệu hiển thị và cả hai nút dẫn đúng đến biểu mẫu tương ứng.
2. **Cho** khách mở trực tiếp liên kết đăng nhập, **Khi** ứng dụng mở lần đầu, **Thì** biểu mẫu đăng nhập sẵn sàng nhập thông tin.

### Câu chuyện 2 – Người học quay lại và thấy việc cần làm hôm nay (P1)

Người học có phiên hợp lệ và đã thiết lập mục tiêu muốn xem kế hoạch hôm nay ngay khi mở ứng dụng trong một trình duyệt chưa có tài nguyên ứng dụng được lưu đệm.

**Vì sao ưu tiên này**: Thời gian chờ làm giảm quỹ thời gian dành cho phiên học ngắn.

**Kiểm thử độc lập**: Chuẩn bị tài khoản có phiên hợp lệ và có kế hoạch học. Giữ thông tin phiên, xóa tài nguyên ứng dụng đã lưu đệm và mở địa chỉ gốc. Đo đến khi kế hoạch hôm nay hiển thị và thao tác bắt đầu học dùng được.

**Kịch bản chấp nhận**

1. **Cho** phiên hợp lệ và có bài được giao hôm nay, **Khi** người học mở ứng dụng, **Thì** họ thấy đúng kế hoạch của tài khoản và có thể bắt đầu bài học.
2. **Cho** phiên hợp lệ và hôm nay không có bài, **Khi** người học mở ứng dụng, **Thì** màn hình Hôm nay hiển thị rõ trạng thái không có bài.

### Trường hợp biên

- Phiên hết hạn hoặc tài khoản chờ xóa được đưa đến màn hình phù hợp theo quy tắc truy cập hiện hành. Nội dung học cá nhân chỉ hiển thị sau khi xác nhận quyền truy cập.
- Với liên kết sâu hợp lệ, người dùng đến đúng đích theo quy tắc truy cập hiện hành, kể cả khi cần đăng nhập trước.
- Nếu việc tải màn hình thất bại sau khi ứng dụng đã khởi động, người dùng thấy thông báo lỗi và có thể thử lại. Nếu trình duyệt không kết nối được ngay từ đầu, lần mở lại sau khi có mạng có thể tải ứng dụng bình thường.

## Yêu cầu

### Yêu cầu chức năng

- **FR-001** — Lần mở địa chỉ gốc của khách phải hiển thị trang giới thiệu với hai thao tác dùng được là đăng nhập và đăng ký. Liên kết đăng nhập trực tiếp phải mở biểu mẫu dùng được.
- **FR-002** — Lần mở địa chỉ gốc với phiên hợp lệ của người học đã thiết lập mục tiêu phải hiển thị kế hoạch Hôm nay với thao tác bắt đầu học, hoặc trạng thái không có bài nếu phù hợp.
- **FR-003** — Lần tải đầu phải tuân thủ quy tắc truy cập hiện hành cho phiên hết hạn, tài khoản chờ xóa và liên kết sâu, đồng thời bảo vệ nội dung cá nhân trong lúc xác nhận phiên.
- **FR-004** — Trong lúc ứng dụng đã khởi động và đang chờ dữ liệu cần thiết cho màn hình đích, người dùng phải thấy trạng thái đang tải. Khi việc tải thất bại, người dùng phải thấy thông báo và có thể thử lại ngay tại đó.
- **FR-005** — Việc nghiệm thu phải ghi lại số đo trước và sau theo từng luồng, cấu hình kiểm thử, số lần đo và số lần thất bại. Mỗi lần đo bắt đầu khi mở địa chỉ và kết thúc khi nội dung chính hiển thị cùng thao tác chính có thể sử dụng. Màn hình chờ và thông báo lỗi không được tính là đã sẵn sàng.

## Tiêu chí thành công

### Kết quả đo lường được

- **SC-001** — Với khách mở địa chỉ gốc, thời gian tải lần đầu ở phân vị 75 (p75) giảm ít nhất 25% so với phiên bản trước tối ưu.
- **SC-002** — Với người học có phiên hợp lệ và bài học hôm nay, thời gian tải lần đầu ở p75 giảm ít nhất 25% so với phiên bản trước tối ưu.
- **SC-003** — Ít nhất 95% số lần thử của từng luồng trong SC-001 và SC-002 đến đúng màn hình và thao tác chính hoạt động ngay lần thử đầu tiên dưới điều kiện kiểm thử ổn định.
- **SC-004** — Tất cả kịch bản kiểm thử phiên hết hạn, tài khoản chờ xóa, liên kết sâu và phục hồi sau lỗi tải đều đạt kết quả đã mô tả.

## Giả định

- Phạm vi là lần mở ứng dụng web khi trình duyệt chưa lưu đệm tài nguyên ứng dụng, cho cả khách và người học có phiên hợp lệ. Kiểm thử tải đồng thời thuộc đặc tả [002-performance](../002-performance/spec.md). Chuyển màn hình trong phiên, công cụ quản trị và luồng giáo viên nằm ngoài phạm vi tối ưu.
- Mức giảm 25% là mục tiêu nghiệm thu đề xuất vì chưa có số đo nền. Đo trước và sau trên cùng bản dựng phát hành tương ứng, thiết bị, trình duyệt, cấu hình mạng và dữ liệu kiểm thử đại diện, tối thiểu 30 lần mở cho mỗi luồng ở mỗi phiên bản. Trạng thái đăng nhập tương ứng được thiết lập trước mỗi lần đo. Lần thất bại được ghi riêng, và p75 được tính trên các lần thành công cùng với ngưỡng tỷ lệ thành công tại SC-003.
