# Step: plan — lập kế hoạch kỹ thuật cho `{{feature_id}}`

Chạy không tương tác, viết tiếng Việt (giữ nguyên ID, tên file, lệnh, mã).

## Đầu vào (spec, hiến pháp, plan-template)
{{inputs}}

## Việc phải làm
1. Nếu thiếu spec thì dừng và báo lỗi rõ ràng.
2. Ghi `{{feature_dir}}/plan.md` theo plan-template; điền `Technical Context` và `Constitution Check`. Vi phạm hiến pháp phải có biện minh trong bảng độ phức tạp, nếu không thì sửa thiết kế.
3. Phase 0: ghi `{{feature_dir}}/research.md`, giải quyết mọi điểm chưa rõ trong Technical Context (quyết định, lý do, phương án đã cân nhắc).
4. Phase 1: ghi `{{feature_dir}}/data-model.md`, `{{feature_dir}}/quickstart.md`, và các hợp đồng API trong `{{feature_dir}}/contracts/` nếu feature có giao diện bên ngoài.
5. Kiểm lại Constitution Check sau thiết kế và cập nhật kết quả trong plan.md.

## Mục bắt buộc trong plan.md
`Technical Context`, `Constitution Check` (đúng tiêu đề).

## Ràng buộc ghi file
Chỉ ghi vào `{{feature_dir}}/` (plan.md, research.md, data-model.md, quickstart.md, contracts/*).

## Phản hồi của lần chạy trước
{{feedback}}
