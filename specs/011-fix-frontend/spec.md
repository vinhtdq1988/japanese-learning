# Feature Specification: Cải thiện luồng học hằng ngày trên web

**Nhánh tính năng** `autoflow/20261210-170232-011-fix-frontend`

**Ngày tạo** 2026-12-10

**Trạng thái** Bản nháp — kế hoạch đã có biện minh cho ngoại lệ React và đủ điều kiện đưa vào rà soát theo hiến pháp v1.2.0.

**Đầu vào** [Brief chỉnh sửa frontend học tiếng Nhật](brief.md)

**Giai đoạn** Giai đoạn 1 (MVP học cá nhân). Tính năng hỗ trợ tiêu chí (1) bắt đầu học theo kế hoạch có sẵn và (5) theo dõi tiến độ. Việc giữ thời lượng và quỹ thời gian do kế hoạch hiện có xác định góp phần duy trì tiêu chí (2).

**Phạm vi** Luồng Hôm nay → bài học, gói ôn tập hoặc bài học thêm → kết quả → hoạt động tiếp theo trên web, cùng bố cục và thao tác cuối của bài học thử dành cho khách. Việc thay đổi nội dung học, cách lập kế hoạch cá nhân, quỹ thời gian, quy tắc chấm điểm, quản lý lớp và ứng dụng di động cài đặt riêng nằm ngoài phạm vi.

**Điều kiện về hiến pháp** Tính năng dùng kế hoạch cá nhân và tiến độ đã được xác nhận, giữ quyền chọn mục học và chỉ bắt đầu học thêm khi người học chủ động chọn. Brief yêu cầu sửa client React hiện có trong `frontend/`, trong khi Nguyên tắc V và mục Framework của hiến pháp v1.2.0 yêu cầu Flutter cho mọi client. Biện minh trong kế hoạch 010 chỉ áp dụng cho 010.

**Hướng đề xuất** Dùng ngoại lệ React giới hạn ở các luồng web thuộc phạm vi 011. Mục Theo dõi độ phức tạp của `plan.md` đã nêu lợi ích của việc tái sử dụng luồng web và kiểm thử trình duyệt hiện có, chi phí duy trì hai codebase client và chi phí chuyển các thay đổi sang Flutter. Kế hoạch đã đối chiếu Nguyên tắc I–VI trước và sau thiết kế. [Kế hoạch 011](plan.md)

**Điều kiện phê duyệt** Theo D2, chấp thuận ngoại lệ React giới hạn ở 011 là giả định làm việc. Quyết định chính thức thuộc quy trình rà soát dự án theo mục Quản trị của hiến pháp v1.2.0. [Brief](brief.md) · [Hiến pháp](../../.specify/memory/constitution.md) · [Kế hoạch 011](plan.md)

## Clarifications

### Session 2026-12-10

- Khi người học tải lại toàn bộ trang Hôm nay, khối kết quả vừa hoàn tất ở đầu trang sẽ ẩn.
- Hôm nay hiển thị lộ trình tạm dừng và chưa có kế hoạch theo trạng thái tương ứng, với hành động điều chỉnh lộ trình.
- Q: Khi kế hoạch có nhiều mục đang làm, Hôm nay ưu tiên mục nào theo thứ tự kế hoạch? → A: Mục đang làm đầu tiên
- Q: Khi nào Hôm nay áp dụng thông báo và lối điều chỉnh cho lộ trình tạm dừng hoặc chưa có kế hoạch? → A: Mọi lần tải kế hoạch
- Q: Tính năng 011 nên xử lý xung đột giữa yêu cầu React trong brief và Nguyên tắc V trước khi phê duyệt bằng cách nào? → A: Biện minh trong `plan.md`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hoàn tất phiên và biết việc tiếp theo (Priority: P1)

Người học đã đăng nhập đọc phản hồi câu cuối, có thể sửa câu trả lời sai rồi hoàn tất phiên bằng một lần bấm. Khi việc lưu được xác nhận, họ thấy kết quả và việc tiếp theo trên Hôm nay.

**Lý do ưu tiên** Đây là đoạn có nhiều thao tác thừa nhất trong luồng học chính và ảnh hưởng trực tiếp đến việc ghi nhận tiến độ.

**Kiểm thử độc lập** Mở một phiên trực tiếp ở câu cuối. Thử từng loại phiên với kế hoạch còn mục, đã hoàn thành, trống hoặc tạm dừng và với các lỗi lưu hoặc tải lại kế hoạch.

**Kịch bản nghiệm thu**

1. **Cho trước** câu cuối của bài học, gói ôn hoặc bài học thêm đã được xác nhận, **khi** hiển thị phản hồi, **thì** nút chính là **Hoàn tất** và phản hồi sai vẫn có **Sửa câu trả lời** ở mức phụ.
2. **Cho trước** phiên đã trả lời đủ và người học quay lại khi phản hồi đã đóng, **khi** trang phiên mở, **thì** người học thấy ngay **Hoàn tất**.
3. **Cho trước** người học chọn **Hoàn tất** và việc lưu thành công, **khi** Hôm nay mở, **thì** tóm tắt phiên nằm đầu trang, thông báo thành tựu hiển thị theo tùy chọn hiệu ứng hiện có, tiêu điểm bàn phím ở tiêu đề kết quả và nút Quay lại của trình duyệt bỏ qua bước gửi hoàn tất.
4. **Cho trước** Hôm nay đang hiển thị kết quả vừa lưu, **khi** nhận phản hồi tải kế hoạch, **thì** trang giữ kết quả và hiển thị hành động tương ứng với từng trường hợp.
   - Kế hoạch còn việc thì nút cạnh kết quả mở đúng mục ưu tiên bằng một lần bấm.
   - Kế hoạch đã xong thì trang hiện trạng thái hoàn thành và lối sang **Tiến độ**.
   - Kế hoạch có danh sách trống thì trang hiện trạng thái trống và lối sang **Lộ trình**.
   - Phản hồi xác định lộ trình tạm dừng thì trang hiện thông báo tạm dừng và lối sang trang điều chỉnh lộ trình. Ca này kiểm tra nút thử tải lại không xuất hiện.
   - Phản hồi xác định chưa có kế hoạch thì trang hiện thông báo chưa có kế hoạch và lối sang trang điều chỉnh lộ trình. Ca này kiểm tra nút thử tải lại không xuất hiện.
5. **Cho trước** việc lưu đang chờ, gặp lỗi hoặc báo thiếu câu, **khi** người học theo dõi hoặc thử lại, **thì** họ thấy trạng thái đang lưu với nút bị khóa, thấy lỗi và có thể thử lại khi lỗi lưu thông thường, hoặc được đưa về câu còn thiếu sau khi đồng bộ trạng thái phiên.
6. **Cho trước** Hôm nay đang hiển thị kết quả vừa lưu, **khi** tải kế hoạch thất bại do lỗi mạng hoặc lỗi máy chủ, **thì** trang giữ kết quả, hiện thông báo lỗi và nút thử lại. Chọn thử lại chỉ tải lại kế hoạch. Nếu phản hồi của lần thử lại xác định lộ trình tạm dừng hoặc chưa có kế hoạch, trang vẫn giữ kết quả, hiện thông báo tương ứng và lối sang trang điều chỉnh lộ trình, đồng thời ẩn lỗi tải chung và nút thử lại.
7. **Cho trước** một mục đã hoàn thành, **khi** người học mở mục từ Hôm nay hoặc bằng liên kết trực tiếp còn hiệu lực, **thì** tóm tắt đã lưu hiện tại trang bài. Khi người học tải lại toàn bộ trang Hôm nay, khối kết quả vừa hoàn tất biến mất, trang lấy kế hoạch mới và kết quả của mục vẫn mở lại được. Khi đăng xuất hoặc đổi tài khoản, kết quả vừa chuyển được xóa. Trong mỗi trường hợp đăng xuất và đổi tài khoản, trì hoãn phản hồi hoàn tất hoặc phản hồi tải kế hoạch của tài khoản cũ cho đến sau thao tác đó và xác nhận khối kết quả của tài khoản cũ không xuất hiện trên Hôm nay.
8. **Cho trước** kết nối gián đoạn trong lúc hoàn tất, **khi** người học thử lại và nhận xác nhận đã lưu, **thì** phiên chỉ được tính một lần vào tiến độ, kể cả khi lần lưu trước đã thành công nhưng phản hồi chưa đến.

### User Story 2 - Nhận ra việc cần làm từ Hôm nay (Priority: P2)

Người học nhìn thấy một hành động chính theo kế hoạch của mình và có thể tự chọn bất kỳ mục nào trong danh sách.

**Lý do ưu tiên** Người học bắt đầu nhanh hơn và vẫn kiểm soát hoạt động mình chọn.

**Kiểm thử độc lập** Mở Hôm nay trực tiếp với kế hoạch có bài học, gói ôn và các mục ở nhiều trạng thái. Kiểm tra nhãn, thứ tự ưu tiên, khả năng mở các mục khác và nhóm học thêm.

**Kịch bản nghiệm thu**

1. **Cho trước** kế hoạch có ít nhất hai mục đang làm và một mục chưa bắt đầu đứng trước chúng, **khi** Hôm nay mở, **thì** chỉ mục đang làm đầu tiên theo thứ tự kế hoạch được chọn làm hành động chính và các mục còn lại vẫn mở được từ danh sách.
2. **Cho trước** kế hoạch có mục chưa bắt đầu và không có mục đang làm, **khi** Hôm nay mở, **thì** mục chưa bắt đầu đầu tiên theo thứ tự kế hoạch là hành động chính. Nhãn trên từng mục cho biết người học sẽ bắt đầu bài học, bắt đầu ôn tập, tiếp tục hay xem kết quả.
3. **Cho trước** có lựa chọn học thêm, **khi** Hôm nay hiển thị với bất kỳ trạng thái kế hoạch nào cho phép học thêm, **thì** lựa chọn nằm ở nhóm phụ và chỉ mở khi người học chủ động chọn.
4. **Cho trước** phản hồi tải kế hoạch xác định lộ trình tạm dừng hoặc chưa có kế hoạch, **khi** người học mở Hôm nay trực tiếp hoặc tải lại toàn bộ trang, **thì** Hôm nay hiện thông báo tương ứng và lối sang trang điều chỉnh lộ trình, ẩn thông báo lỗi tải chung và nút thử tải lại. Sau khi tải lại toàn bộ trang, khối kết quả vừa hoàn tất biến mất nếu trước đó đang hiển thị.

### User Story 3 - Thao tác bài học trên màn hình hẹp và bằng bàn phím (Priority: P3)

Người học đọc được câu hỏi và đáp án dài trong khung, mở tài liệu gần câu hỏi và dùng bàn phím để hoàn tất bài.

**Lý do ưu tiên** Bố cục dễ đọc và thao tác rõ ràng giúp người học thực hiện trọn vẹn luồng học trên các kích thước màn hình được hỗ trợ.

**Kiểm thử độc lập** Mở Hôm nay, một bài có tài liệu và nội dung dài, rồi mở một kết quả đã lưu. Kiểm tra bố cục ở bốn độ rộng yêu cầu và làm bài chỉ bằng bàn phím.

**Kịch bản nghiệm thu**

1. **Cho trước** Hôm nay, một bài có đoạn đọc tiếng Nhật và đáp án dài, cùng trang kết quả, **khi** mở từng màn hình ở 360, 390, 768 và 1280 px, **thì** lề, khoảng cách, kiểu nút và thông báo trạng thái nhất quán. Nội dung và cụm nút nằm trong khung, nội dung dài xuống dòng, trang không cuộn ngang và nút chính có vùng chạm ít nhất 44 × 44 px.
2. **Cho trước** bài có tài liệu, **khi** mở trên màn hình hẹp, **thì** nút mở tài liệu xuất hiện cùng phần câu hỏi trước khối trả lời. Trên màn hình rộng, tài liệu và bài tập xuất hiện cạnh nhau.
3. **Cho trước** người học chỉ dùng bàn phím, **khi** họ di chuyển qua bài để mở tài liệu, trả lời, sửa câu sai và hoàn tất, **thì** thứ tự Tab theo thứ tự đọc, tiêu điểm nhìn thấy rõ và phản hồi đúng hoặc sai có chữ.

### User Story 4 - Xem kết quả bài học thử (Priority: P4)

Khách đọc phản hồi câu cuối và biết nút tiếp theo sẽ mở kết quả bài học thử.

**Lý do ưu tiên** Bài học thử cần báo trước đích đến và giữ trải nghiệm bố cục nhất quán với luồng học chính.

**Kiểm thử độc lập** Mở bài học thử với tư cách khách, hoàn thành đến câu cuối và kiểm tra nhãn, bố cục và trang đích.

**Kịch bản nghiệm thu**

1. **Cho trước** khách đang xem phản hồi câu cuối, **khi** chọn **Xem kết quả**, **thì** trang kết quả bài học thử mở và hiển thị kết quả dành cho khách.
2. **Cho trước** nội dung câu hỏi hoặc đáp án dài, **khi** khách đọc câu và phản hồi, **thì** bố cục giữ nội dung và cụm nút trong khung, với tiêu điểm bàn phím và phản hồi bằng chữ.

Các kịch bản liên quan đến nhãn và thông báo mới được nghiệm thu tự động với cả tiếng Việt và tiếng Anh cho luồng học đã đăng nhập và bài học thử.

### Edge Cases

- **Nhiều mục đang làm** Áp dụng FR-001 theo thứ tự hiện tại. Nếu kế hoạch mới đổi thứ tự hoặc trạng thái, xác định lại mục ưu tiên từ kế hoạch mới.
- **Chậm hoặc thất bại khi lưu** Khóa nút hoàn tất trong lúc chờ. Khi chưa xác nhận lưu thành công, giữ bước hiện tại và phản hồi đang mở để người học thử lại.
- **Phiên báo còn câu chưa trả lời** Cập nhật trạng thái phiên rồi chuyển tới câu còn thiếu đầu tiên nếu có. Nếu không tìm thấy câu còn thiếu hoặc không cập nhật được phiên, giữ bước hiện tại, hiển thị lỗi và cho thử lại.
- **Kết quả đã lưu nhưng kế hoạch chưa sẵn sàng** Hiển thị kết quả ngay. Trong lúc tải kế hoạch mới hoặc khi tải lỗi, chưa đề xuất mục kế tiếp. Thử lại phần kế hoạch mà không ghi nhận phiên lần nữa.
- **Tải lại toàn bộ trang Hôm nay sau khi lưu** Khối kết quả vừa hoàn tất biến mất kể cả khi kế hoạch đang tải hoặc lần tải kế hoạch trước gặp lỗi. Tóm tắt đã lưu vẫn mở lại được từ mục đã hoàn thành.
- **Kế hoạch không còn mục để học** Phân biệt kế hoạch đã hoàn thành, kế hoạch trống, lộ trình tạm dừng và chưa có kế hoạch. Khi ngày đã hoàn thành, người học có thể tự chọn mở Tiến độ. Hai trạng thái lộ trình tạm dừng và chưa có kế hoạch áp dụng theo FR-006 trong mọi lần tải kế hoạch trên Hôm nay.
- **Rời phiên hoặc đổi tài khoản trong lúc chờ** Xóa kết quả vừa chuyển và bỏ qua dữ liệu đến muộn thuộc tài khoản cũ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** — Hôm nay phải làm nổi bật đúng một hành động mở mục chính khi kế hoạch còn việc. Chọn mục đang làm đầu tiên theo thứ tự kế hoạch được cung cấp, kể cả khi mục chưa bắt đầu đứng trước. Nếu không có mục đang làm, chọn mục chưa bắt đầu đầu tiên theo cùng thứ tự. Mọi mục còn lại phải mở được từ danh sách.
- **FR-002** — Hôm nay phải dùng nhãn **Tiếp tục** cho mục đang làm, **Bắt đầu bài học** cho bài chưa bắt đầu, **Bắt đầu ôn tập** cho gói ôn chưa bắt đầu và **Xem kết quả** cho mục đã hoàn thành. Học thêm phải nằm ở nhóm phụ và chỉ bắt đầu khi người học chọn.
- **FR-003** — Bài học, gói ôn và bài học thêm phải giữ phản hồi sau khi câu cuối được xác nhận và đặt **Hoàn tất** làm nút chính ngay tại đó. Phản hồi sai phải giữ nút phụ **Sửa câu trả lời**. Phiên đã trả lời đủ và không có phản hồi mở phải hiển thị **Hoàn tất** trực tiếp.
- **FR-004** — Mỗi lần chọn **Hoàn tất** phải bắt đầu đúng một lần ghi nhận phiên. Trong lúc chờ xác nhận, hiển thị đang lưu và khóa nút hoàn tất. Mỗi phiên chỉ được tính một lần vào tiến độ, kể cả khi người học thử lại sau lỗi mạng.
- **FR-005** — Sau khi xác nhận lưu từ thao tác hoàn tất của người học, hệ thống phải tự mở Hôm nay, đặt tóm tắt phiên vừa xong ở đầu trang, chuyển tiêu điểm bàn phím đến tiêu đề kết quả và hiện thông báo thành tựu theo tùy chọn hiệu ứng hiện có. Nút Quay lại của trình duyệt phải bỏ qua bước gửi hoàn tất.
- **FR-006** — Sau khi về Hôm nay từ phiên vừa hoàn tất, hệ thống phải tải kế hoạch mới và áp dụng FR-001 cho nút cạnh kết quả. Nếu kế hoạch có mục và mọi mục đều hoàn thành, trang phải hiện trạng thái hoàn thành ngày và lối sang **Tiến độ**. Nếu kế hoạch có danh sách trống, trang phải hiện trạng thái trống và lối sang **Lộ trình**. Trong mọi lần tải kế hoạch trên Hôm nay, kể cả khi mở trực tiếp, tải lại toàn bộ trang hoặc thử tải lại kế hoạch, nếu phản hồi xác định lộ trình tạm dừng hoặc chưa có kế hoạch, trang phải hiện thông báo tương ứng và lối sang trang điều chỉnh lộ trình. Trang phải giữ tóm tắt phiên vừa lưu nếu kết quả vừa chuyển vẫn đang hiển thị.
- **FR-007** — Khi ghi nhận phiên thất bại, hệ thống phải giữ màn hình hiện tại, báo lỗi và cho thử lại. Khi việc ghi nhận báo còn câu chưa trả lời, hệ thống phải cập nhật trạng thái phiên và đưa người học tới câu còn thiếu đầu tiên nếu xác định được câu đó. Nếu vẫn chưa xác định được câu còn thiếu thì giữ màn hình hiện tại, báo lỗi và cho thử lại.
- **FR-008** — Nếu Hôm nay gặp lỗi mạng hoặc lỗi máy chủ khi tải kế hoạch, trang phải giữ tóm tắt phiên vừa lưu nếu đang hiển thị, báo lỗi và cho thử tải lại riêng phần kế hoạch. Khi phản hồi xác định lộ trình tạm dừng hoặc chưa có kế hoạch, trang phải áp dụng FR-006 và ẩn thông báo lỗi tải chung cùng thao tác thử tải lại. Đề xuất mục kế tiếp chỉ xuất hiện khi kế hoạch mới đã tải thành công.
- **FR-009** — Khi mở mục đã hoàn thành từ Hôm nay hoặc bằng liên kết bài còn hiệu lực, hệ thống phải hiển thị tóm tắt phiên đã lưu tại trang bài. Khi người học tải lại toàn bộ trang Hôm nay, hệ thống phải ẩn khối kết quả vừa hoàn tất, lấy kế hoạch mới, xử lý trạng thái hoặc lỗi tải theo FR-006 và FR-008 và cho phép mở lại tóm tắt từ mục đã hoàn thành. Đăng xuất hoặc đổi tài khoản phải xóa kết quả vừa chuyển và dữ liệu đến muộn của phiên tài khoản cũ phải bị bỏ qua.
- **FR-010** — Hôm nay, bài học và kết quả phải dùng quy tắc nhất quán về lề nội dung, khoảng cách, kiểu nút và thông báo trạng thái. Trong bài học, tiêu đề, thanh tiến độ, câu hỏi, phản hồi và cụm nút phải canh cùng cột nội dung chính. Nút chính đặt sau phần nội dung mà nó tác động. Đoạn đọc, chữ Nhật, đáp án dài và cụm nút phải nằm trong khung ở 360, 390, 768 và 1280 px.
- **FR-011** — Khi bài có tài liệu, bố cục ở 360 và 390 px phải đặt nút mở tài liệu trong khối câu hỏi, trước khối trả lời. Ở 1280 px, bài tập và tài liệu phải hiển thị thành hai cột. Ở 768 px, nội dung và thao tác mở tài liệu phải nằm trong khung.
- **FR-012** — Nút chính phải có vùng chạm ít nhất 44 × 44 px. Người học phải dùng được bàn phím để mở tài liệu, trả lời, sửa câu sai và hoàn tất. Thứ tự Tab phải theo thứ tự đọc, phần tử nhận tiêu điểm phải có viền rõ và phản hồi đúng hoặc sai phải có chữ.
- **FR-013** — Bài học thử phải giữ nội dung dài và cụm nút trong khung ở các độ rộng của FR-010, áp dụng vùng chạm, thứ tự Tab, viền tiêu điểm và phản hồi bằng chữ của FR-012. Sau phản hồi câu cuối, nút chính **Xem kết quả** phải mở trang kết quả dành cho khách.
- **FR-014** — Nhãn thao tác và thông báo trạng thái thuộc phạm vi phải có bản tiếng Việt và tiếng Anh theo tùy chọn ngôn ngữ hiện có. Nghiệm thu tự động luồng học và bài học thử phải kiểm tra được với cả hai bộ nhãn, gồm các thao tác và đích điều hướng đã đổi.

### Key Entities *(include if feature involves data)*

- **Kế hoạch ngày** — Kế hoạch cá nhân theo ngày, gồm thời lượng, thứ tự các mục chính và lựa chọn học thêm nếu có. Có thể còn việc, đã hoàn thành, trống hoặc không sẵn sàng do lộ trình tạm dừng.
- **Mục học** — Bài học hoặc gói ôn trong kế hoạch, có trạng thái chưa bắt đầu, đang làm hoặc đã hoàn thành. Bài học thêm được người học chọn riêng.
- **Phiên học** — Lượt thực hiện một mục, gồm các câu đã được xác nhận, phản hồi, trạng thái hoàn tất và tóm tắt được ghi nhận.
- **Kết quả vừa hoàn tất** — Tóm tắt của phiên vừa được người học hoàn tất, có thể kèm thông báo thành tựu và gắn với phiên tài khoản hiện tại khi hiển thị trên Hôm nay.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** — Với cả 3 loại phiên có đăng nhập, từ phản hồi câu cuối đến khi Hôm nay hiện kết quả đã lưu cần đúng 1 lần bấm **Hoàn tất**, giảm từ 3 lần bấm. Khi kế hoạch mới còn mục chính, cần thêm đúng 1 lần bấm để mở mục ưu tiên.
- **SC-002** — Trong 100% kịch bản nghiệm thu về lựa chọn mục ở câu chuyện 2, Hôm nay hiển thị đúng nhãn, chọn đúng mục ưu tiên và cho mở các mục còn lại từ danh sách. Sau khi hoàn tất phiên, cả 4 trường hợp ngày đã xong, kế hoạch trống, lộ trình tạm dừng và chưa có kế hoạch đều hiển thị đúng trạng thái và lối điều hướng theo FR-006. Với lộ trình tạm dừng và chưa có kế hoạch, khi mở trực tiếp, tải lại toàn bộ trang, trở về sau khi hoàn tất phiên hoặc thử tải lại kế hoạch, Hôm nay đều hiện thông báo và lối điều chỉnh tương ứng, với 0 thông báo lỗi tải chung và 0 nút thử tải lại kế hoạch. Khi trở về sau khi hoàn tất phiên, tóm tắt phiên vừa lưu vẫn hiển thị. Số lần tự mở bài học thêm bằng 0.
- **SC-003** — Ở cả 4 độ rộng 360, 390, 768 và 1280 px, các mẫu Hôm nay, bài học có nội dung dài và trang kết quả không cuộn ngang toàn trang. Mọi nút chính trong các mẫu có vùng chạm ít nhất 44 × 44 px.
- **SC-004** — Trong cả 2 ngôn ngữ giao diện, người học thực hiện đủ 4 thao tác bằng bàn phím gồm mở tài liệu, trả lời, sửa câu sai và hoàn tất. Tiêu điểm hiển thị ở mọi điểm Tab được kiểm tra và chuyển tới tiêu đề kết quả sau khi tự mở Hôm nay. Phản hồi đúng và phản hồi sai đều có chữ.
- **SC-005** — Cả 4 kịch bản lưu chậm, lỗi mạng, lưu báo thiếu câu và lỗi tải kế hoạch sau khi đã lưu đều hiển thị đúng trạng thái. Mỗi phiên lưu thành công chỉ tính 1 lần vào tiến độ. Sau khi Hôm nay tự mở, số lần nút Quay lại trở về bước gửi hoàn tất bằng 0. Sau khi tải lại toàn bộ trang Hôm nay, số khối kết quả vừa hoàn tất ở đầu trang bằng 0. Tóm tắt đã lưu vẫn mở lại được từ mục đã hoàn thành hoặc từ liên kết bài đã xong. Số lần kết quả từ tài khoản trước xuất hiện sau đăng xuất hoặc đổi tài khoản bằng 0.
- **SC-006** — Trong cả 2 ngôn ngữ giao diện, khách mở được trang kết quả bài học thử bằng đúng 1 lần bấm nút xem kết quả từ phản hồi câu cuối.

## Assumptions

- Phụ thuộc vào kế hoạch cá nhân, trạng thái và tóm tắt phiên đã lưu, xác thực tài khoản, tùy chọn hiệu ứng và ngôn ngữ hiện có. Các hành vi mở đường dẫn và ghi nhận tiến độ dựa trên hợp đồng hiện hành. [Hợp đồng điều hướng](../010-rebuild-web-pwa/contracts/navigation.md) · [Hợp đồng REST](../010-rebuild-web-pwa/contracts/rest-api.md)

- Nghiệm thu cập nhật các kịch bản tự động hiện có cho luồng học và bài học thử. [Kiểm thử học tập](../../frontend/tests/e2e/study.isolated.spec.ts) · [Kiểm thử bài học thử](../../frontend/tests/e2e/trial.real.spec.ts)
