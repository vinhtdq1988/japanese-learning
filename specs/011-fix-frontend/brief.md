# Brief chỉnh sửa frontend học tiếng Nhật

## Mục tiêu và phạm vi

Giúp người học nhận ra việc cần làm ngay khi mở **Hôm nay**, thao tác thuận tiện khi làm bài trên điện thoại và biết nên làm gì sau khi học xong. Ưu tiên luồng **Hôm nay → bài học hoặc ôn tập → kết quả → hoạt động tiếp theo** trên web React trong `frontend/`. Áp dụng cùng quy tắc hoàn tất cho bài học thêm. Rà soát bố cục và thao tác cuối ở bài học thử để giữ trải nghiệm nhất quán.

## Hiện trạng qua mã nguồn

| Màn hình | Điểm cần chỉnh |
| --- | --- |
| Hôm nay | Các mục đều dùng nhãn **Mở bài học**, kể cả bài đang làm, gói ôn và bài đã xong. Người học phải đọc trạng thái từng mục để tìm việc nên làm tiếp. [Mã nguồn](frontend/src/features/learning/Today.tsx) |
| Bài học, ôn tập và học thêm | Sau phản hồi câu cuối, người học bấm **Tiếp tục**, rồi **Hoàn tất**, rồi **Quay về Hôm nay** để chọn việc tiếp theo. Màn hình tóm tắt phiên chỉ có đường về Hôm nay. [Mã nguồn](frontend/src/features/learning/Lesson.tsx) |
| Bố cục bài học | Đã có thanh tiến độ, hai cột trên màn hình rộng và nút mở tài liệu trên màn hình hẹp. Trên mobile, tài liệu nằm sau khối bài tập, cần kiểm tra vị trí nút mở ở câu có nội dung dài. [Bố cục](frontend/src/ui/PracticeLayout.tsx) · [CSS](frontend/src/ui/styles.css) |
| Bài học thử | Bước cuối đã mở `/trial/finished`. Có thể đổi nhãn **Tiếp tục** ở bước cuối thành **Xem kết quả** để báo trước đích đến. [Mã nguồn](frontend/src/features/trial/TrialLesson.tsx) |

## Chỉnh bố cục và thao tác

- **Hôm nay.** Làm nổi bật một hành động chính. Ưu tiên mục đang làm, nếu không có thì chọn mục chưa bắt đầu đầu tiên theo thứ tự API. Các mục còn lại vẫn truy cập được từ danh sách. Dùng nhãn theo trạng thái và loại mục, ví dụ **Tiếp tục**, **Bắt đầu bài học**, **Bắt đầu ôn tập** và **Xem kết quả**. Đặt học thêm ở nhóm phụ.
- **Bài học và ôn tập.** Canh lề tiêu đề, thanh tiến độ, nội dung câu, phản hồi và cụm nút theo cùng một cột. Đặt nút chính sau nội dung liên quan, nút **Sửa câu trả lời** ở mức phụ. Trên desktop dùng hai cột khi có tài liệu, trên mobile đặt nút mở tài liệu gần câu hỏi để giảm cuộn. Đoạn đọc, chữ Nhật và đáp án dài cần xuống dòng trong khung.
- **Thành phần dùng chung.** Dùng cùng quy tắc khoảng cách, kiểu nút và thông báo trạng thái trên Hôm nay, bài học và kết quả. Vùng chạm của nút chính tối thiểu 44 px, thứ tự Tab theo thứ tự đọc và có viền focus rõ. Phản hồi đúng/sai cần có chữ. Bổ sung nhãn tiếng Việt và tiếng Anh vào bộ thông điệp hiện có.

## Điều hướng sau khi hoàn tất

1. **Giữ bước xem phản hồi.** Sau khi máy chủ xác nhận câu cuối, đổi nút chính ngay trên màn hình phản hồi thành **Hoàn tất**. Người học vẫn có thể sửa đáp án sai. Khi chỉ còn bước hoàn tất mà không có phản hồi đang mở, chẳng hạn khi quay lại phiên đã trả lời đủ câu, hiển thị **Hoàn tất** trực tiếp.
2. **Tự chuyển sang Hôm nay khi ghi nhận thành công.** Một lần bấm **Hoàn tất** gọi `POST /sessions/:id/complete`. Khi thành công, mở `/#/today` và đặt kết quả phiên vừa xong ở đầu trang, gồm tóm tắt và thông báo thành tựu theo tùy chọn hiệu ứng hiện có. Chuyển focus đến tiêu đề kết quả. Dùng điều hướng thay thế để nút Back không quay lại bước gửi hoàn tất.
3. **Hiển thị việc tiếp theo theo kế hoạch mới.** Tải lại `GET /today` sau khi về trang. Nếu còn mục chính, đưa nút mở mục được ưu tiên lên cạnh kết quả để người học bắt đầu bằng một lần bấm. Khi kế hoạch ngày đã hoàn thành, hiển thị trạng thái tương ứng và lối sang **Tiến độ**. Nếu kế hoạch trống hoặc tạm dừng, dùng trạng thái và lối điều hướng tương ứng trên Hôm nay. Học thêm là lựa chọn chủ động. Áp dụng cùng quy tắc sau bài ôn và bài học thêm.
4. **Giữ kết quả khi có lỗi tải kế hoạch.** Trong lúc hoàn tất, hiển thị đang lưu và khóa nút để tránh gửi lặp. Nếu hoàn tất lỗi, giữ màn hình hiện tại và cho thử lại. Với `SESSION_INCOMPLETE`, tải lại trạng thái phiên để đưa người học đến câu còn thiếu nếu có. Nếu hoàn tất thành công nhưng tải kế hoạch lỗi, giữ kết quả trên Hôm nay và chỉ thử tải lại kế hoạch.
5. **Mở lại bài đã xong để xem kết quả.** Truy cập mục đã hoàn thành hoặc mở trực tiếp liên kết bài đã xong phải hiển thị tóm tắt phiên tại trang bài. Chỉ lần hoàn tất do người học vừa thực hiện mới tự chuyển trang. Khi tải lại Hôm nay, lấy kế hoạch từ API và cho mở lại kết quả từ mục đã hoàn thành. Gắn kết quả vừa chuyển sang Hôm nay với phiên tài khoản hiện tại để đăng xuất hoặc đổi tài khoản sẽ xóa trạng thái này.

Luồng đề xuất giảm từ **3 xuống 1 lần bấm** kể từ khi thấy phản hồi câu cuối đến khi Hôm nay hiện kết quả. Nếu còn bài, người học bấm thêm một lần để mở thẳng mục tiếp theo. Dùng các route và API hiện có. [Hợp đồng điều hướng](specs/010-rebuild-web-pwa/contracts/navigation.md) · [Hợp đồng REST](specs/010-rebuild-web-pwa/contracts/rest-api.md)

## Tiêu chí nghiệm thu

- [ ] Ở độ rộng 360, 390, 768 và 1280 px, Hôm nay, bài học và kết quả có lề nhất quán. Câu tiếng Nhật dài, đáp án và cụm nút nằm trong khung, không gây cuộn ngang toàn trang.
- [ ] Có thể mở tài liệu, trả lời, sửa đáp án và hoàn tất bằng bàn phím. Focus hiển thị rõ và đến tiêu đề kết quả sau khi tự chuyển trang.
- [ ] Hôm nay dùng đúng nhãn cho các mục chưa làm, đang làm và đã xong. Mục đang làm được ưu tiên, sau đó đến mục chưa làm đầu tiên theo thứ tự API.
- [ ] Bài học, gói ôn và bài học thêm đều giữ phản hồi câu cuối. Một lần bấm **Hoàn tất** ghi nhận kết quả và tự mở Hôm nay khi máy chủ xác nhận. Bài học thử vẫn mở trang kết quả dành cho khách.
- [ ] Khi còn mục trong kế hoạch, nút cạnh kết quả mở đúng mục được ưu tiên. Khi hết mục, trang hiện trạng thái hoàn thành ngày và lối sang Tiến độ, học thêm chỉ bắt đầu khi người học chọn.
- [ ] Thử phản hồi hoàn tất chậm, lỗi mạng, `SESSION_INCOMPLETE` và lỗi tải lại Hôm nay sau khi đã lưu. Kiểm tra nút Back, tải lại trang, mở liên kết bài đã xong và đổi tài khoản. Trạng thái được hiển thị đúng, kết quả đã lưu vẫn xem lại được và tiến độ không bị ghi nhận trùng.
- [ ] Kịch bản Playwright hiện có được cập nhật theo luồng mới và chạy được với nhãn tiếng Việt lẫn tiếng Anh. [Kiểm thử học tập](frontend/tests/e2e/study.isolated.spec.ts) · [Kiểm thử bài học thử](frontend/tests/e2e/trial.real.spec.ts)
