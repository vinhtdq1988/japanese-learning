# Step: implement — thực thi tasks.md cho `{{feature_id}}`

Chạy không tương tác, không có slash command. Tài liệu viết tiếng Việt; code/comment theo quy ước dự án và hiến pháp.

## Đầu vào (đường dẫn tài liệu cần đọc bằng công cụ đọc file)
{{inputs}}

## Việc phải làm
1. Đọc `tasks.md`, `plan.md`, `spec.md`, `data-model.md`, `research.md`, `quickstart.md`, hiến pháp và `checklists/index.md` (chỉ đọc; người đã quyết định proceed).
2. Kiểm tra/tạo file ignore (`.gitignore`, `.dockerignore`) phù hợp công nghệ của plan.
3. Thực thi các task chưa tick `- [ ]` theo phase và thứ tự phụ thuộc (task `[P]` có thể song song; TDD nếu có test). Trong vòng lặp converge, các task chưa tick nằm ở phase `Convergence` cuối `tasks.md` — chỉ làm những task còn `- [ ]`.
4. Sau mỗi task xong, đổi `- [ ]` thành `- [X]` trong `tasks.md` (không sửa nội dung task khác). Task không song song bị lỗi thì dừng và ghi rõ lý do trong báo cáo thay vì tick.
5. Chạy kiểm tra liên quan tại mốc hoàn thành từng nhóm task, và cuối lượt chạy lại bộ kiểm tra của mọi thành phần bị ảnh hưởng: Flutter (`client/`): `flutter analyze`, `flutter test`; React PWA (`frontend/`): `pnpm --dir frontend typecheck`, `pnpm --dir frontend build`, `pnpm --dir frontend test:e2e`; Backend: `pnpm --dir backend typecheck`, `pnpm --dir backend test:unit`; khi đổi API/lưu trữ/tích hợp thêm `pnpm --dir backend exec vitest run --project db` trên các file liên quan (CSDL kiểm thử riêng). Chỉ chạy thành phần bị ảnh hưởng; nếu không chạy được (thiếu môi trường) thì ghi rõ, đừng bịa kết quả.
6. Ghi `{{feature_dir}}/implement-report.md`: các task đã làm, lệnh đã chạy + kết quả thật, test chưa chạy được và lý do.

## Ràng buộc ghi file
Chỉ ghi `tasks.md`, `implement-report.md` trong `{{feature_dir}}/`, mã nguồn trong `client/`, `frontend/`, `backend/`, tài liệu `docs/huong-dan-su-dung/` (khi task yêu cầu), và file ignore gốc. Không đụng spec.md/plan.md.

## Phản hồi của lần chạy trước (gate/lỗi kiểm tra)
{{feedback}}
