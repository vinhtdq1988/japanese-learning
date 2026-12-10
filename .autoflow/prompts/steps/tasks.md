# Step: tasks — sinh tasks.md cho `{{feature_id}}`

Chạy không tương tác, viết tiếng Việt (giữ nguyên ID, tên file, lệnh, mã).

## Đầu vào (plan, spec, data-model, research, quickstart, hiến pháp, tasks-template)
{{inputs}}

## Việc phải làm
Ghi `{{feature_dir}}/tasks.md` theo tasks-template, tổ chức theo user story:
- Phase 1 Setup, Phase 2 Foundational, Phase 3+ mỗi user story (độc lập kiểm thử được, theo thứ tự ưu tiên), phase cuối Polish.
- Mọi task đúng định dạng `- [ ] T### [P?] [US?] mô tả + đường dẫn file cụ thể` (T### tăng dần; `[P]` chỉ khi song song được; `[US#]` cho task thuộc story).
- Có các mục: `Dependencies` (thứ tự phụ thuộc giữa phase/story), ví dụ chạy song song, chiến lược MVP.
- Chỉ sinh task test khi spec hoặc yêu cầu nêu rõ.
- Nếu feature đổi thao tác, màn hình, quyền theo vai trò hoặc hành vi được mô tả trong `docs/huong-dan-su-dung/` thì thêm task cập nhật tài liệu đó. Nếu feature thêm/sửa nội dung học thì thêm task ghi rõ cần chạy quy trình `content/` (G0/G1) bởi người phụ trách (không tự thực hiện).
- Nếu thiếu plan.md hoặc spec.md thì dừng và báo lỗi.

## Ràng buộc ghi file
Chỉ ghi `{{feature_dir}}/tasks.md`.

## Phản hồi của lần chạy trước
{{feedback}}
