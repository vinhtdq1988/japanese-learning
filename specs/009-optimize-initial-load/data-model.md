# Mô hình dữ liệu và trạng thái

Dùng dữ liệu nghiệp vụ hiện có. Bản ghi đo phục vụ nghiệm thu được lưu ngoài dữ liệu người học.

| Đối tượng | Trường và quan hệ | Quy tắc |
|---|---|---|
| Phiên khởi động | Đích ban đầu, trạng thái khôi phục, trạng thái truy cập và đích được phép | Đích giữ qua lần khôi phục. Đích quay lại được kiểm tra bằng quy tắc điều hướng hiện hành. Xóa trạng thái khởi động khi xử lý xong. |
| Kế hoạch Hôm nay | Kết quả kế hoạch của phiên truy cập hiện tại, ngày học và các mục bài hiện hành | Chỉ nội dung thuộc phiên hiện tại mới được hiển thị. Phân biệt đang tải, lỗi, kế hoạch rỗng và kế hoạch có bài. |
| Nhóm phép đo | Revision, hành trình, phiên bản Flutter/Chrome, cấu hình mạng/thiết bị, bộ dữ liệu và thời điểm chạy | Mỗi nhóm có tối thiểu 30 lượt, điều kiện so sánh trước/sau tương đương. |
| Lượt đo | Mã lượt, nhóm, thời lượng ms khi thành công, kết quả kiểm tra hành động hoặc lý do thất bại | Một kết quả mỗi lượt, lấy thời gian từ cùng đồng hồ. Báo cáo không chứa token, thông tin tài khoản hay dữ liệu học cá nhân. |

Chuyển trạng thái chính: khôi phục → định tuyến theo quyền → đang tải đích → sẵn sàng hoặc lỗi. Thử lại từ lỗi quay về đang tải đích. Nếu backend xác nhận hết phiên thì xử lý qua luồng xác thực hiện hành. Điều hướng hoặc đổi phiên phải làm mất hiệu lực kết quả đang chờ thuộc phiên/đích cũ.

Với n lượt thành công, sắp thời lượng tăng dần và lấy p75 tại vị trí ceil(0,75 × n), đếm từ 1. Tỷ lệ thành công tính trên mọi lượt đã bắt đầu. Nhóm không có lượt thành công thiếu giá trị p75 và trượt nghiệm thu.
