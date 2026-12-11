# Quy trình hiện tại: Quy trình Spec-Driven Development (Spec Kit) của dự án japanese-learning

> Trích xuất tự động bởi AI (agent: claude) từ `manual_process.md` + 19 câu trả lời trong `questions.md` ngày 2026-12-10. Dữ liệu đầy đủ: `current_process.json`. Đây là bản mô tả **hiện trạng**, chưa phải workflow đề xuất.

## Tổng quan

Quy trình phát triển một feature theo Spec Kit v1.2.5 qua các skill /speckit-... của AI agent. Quy trình bắt đầu từ mô tả tính năng bằng ngôn ngữ tự nhiên (/speckit-specify) và đi qua clarify, plan, checklist, tasks, analyze, implement, converge. Sau đó mở PR vào nhánh prod để GitHub Actions chạy production-ci (verify). Bước deploy do job deploy của GitHub Actions thực hiện, nằm ngoài phạm vi Autoflow.

- **Công cụ**: Spec Kit v1.2.5; /speckit-constitution; /speckit-specify; /speckit-clarify; /speckit-plan; /speckit-checklist; /speckit-tasks; /speckit-analyze; /speckit-implement; /speckit-converge; /speckit-taskstoissues (deprecated); $speckit-... (khi chạy bằng Codex); Python 3 (.specify/scripts/python/*.py); Git/GitHub; GitHub Actions (production-ci, Production CI/CD); flutter analyze / flutter test; pnpm (frontend, backend); vitest; Playwright
- **Actor**: Người dùng/chủ dự án (Nhập mô tả tính năng và nguyên tắc hiến pháp, trả lời câu hỏi làm rõ. Quyết định tiếp tục khi checklist chưa đạt hoặc cần thêm lượt checklist, chấp thuận remediation. Chủ dự án phê duyệt sửa đổi hiến pháp và quyết định khi converge chưa hội tụ sau giới hạn lượt.); AI agent (Claude hoặc Codex) (Chạy từng skill Spec Kit, đọc/ghi artifact, sinh code theo tasks.md. Theo a6: dùng Claude (/speckit-…) theo [agents].default của Autoflow; nếu người chạy chọn Codex thì dùng $speckit-… cho cả lượt chạy.); AI reviewer (Duyệt cổng review-spec và review-plan (a1, a2) và tick các checklist tùy chỉnh (a7).); Người phụ trách feature (Mở PR từ nhánh làm việc vào prod (a15, đề xuất).); Reviewer GitHub / maintainer (Reviewer theo cấu hình GitHub duyệt PR. Chủ dự án hoặc maintainer được giao quyền quyết định merge sau khi production-ci xanh (a15, đề xuất).); GitHub Actions (Chạy job verify (production-ci) trên PR và push vào prod. Job deploy chạy trên push vào prod khi nhánh được bảo vệ và verify đạt.)
- **Đơn vị công việc**: Một feature nằm trong thư mục specs/NNN-ten-ngan/ (đánh số tuần tự, feature_numbering: sequential); feature đang hoạt động ghi ở .specify/feature.json (hiện là specs/010-rebuild-web-pwa). Nhánh làm việc theo a5: feat/<slug>, fix/<slug> hoặc ci/<slug>.
- **Điều kiện tiên quyết**: Cấu trúc .specify/ (script, template, memory); Hiến pháp dự án .specify/memory/constitution.md (hiện v1.2.0) làm chuẩn đối chiếu; Python 3 để chạy .specify/scripts/python/*.py (script: "py"); có bản PowerShell tương đương; Quy ước trong CLAUDE.md: mọi tài liệu Spec Kit viết bằng tiếng Việt, giữ nguyên ID, tên file, lệnh, mã; Hai bộ skill được cài cho claude và codex (.specify/integration.json); Để triển khai: nhánh prod được bảo vệ, môi trường GitHub Prod_env và các secret/variable của workflow; Input ban đầu: mô tả tính năng bằng ngôn ngữ tự nhiên; requirement.txt là tham chiếu ý định sản phẩm

## Các bước

| # | id | Bước | Actor | Input | Output | Mơ hồ |
|---|----|------|-------|-------|--------|-------|
| 1 | `constitution` | /speckit-constitution *(tùy chọn)* | mixed | Nguyên tắc/giá trị do người dùng đưa; Hiến pháp hiện có; Mẫu .specify/templates/constitution-template.md | .specify/memory/constitution.md (hiện v1.2.0, 6 nguyên tắc I–VI) | low |
| 2 | `specify` | /speckit-specify <mô tả tính năng> | mixed | Mô tả tính năng; Hiến pháp; spec-template | specs/NNN-ten-ngan/spec.md; specs/NNN-ten-ngan/checklists/requirements.md; .specify/feature.json | low |
| 3 | `clarify` | /speckit-clarify [vùng cần làm rõ] *(tùy chọn)* | mixed | spec.md; Hiến pháp; checklists/requirements.md; Câu trả lời của người dùng | spec.md đã cập nhật (có mục Clarifications); checklists/requirements.md được chấm lại; Báo cáo hoàn thành/coverage | none |
| 4 | `review-spec` | review-spec (cổng duyệt spec) | ai | spec.md; checklists/requirements.md | Quyết định approve hoặc reject | medium |
| 5 | `plan` | /speckit-plan [hướng dẫn] | ai | spec.md; Hiến pháp; plan-template | plan.md; research.md; data-model.md; contracts/*; quickstart.md | none |
| 6 | `review-plan` | review-plan (cổng duyệt plan) | ai | plan.md; research.md; data-model.md; contracts/*; quickstart.md | Quyết định approve hoặc reject | medium |
| 7 | `checklist` | /speckit-checklist [lĩnh vực] *(tùy chọn)* | mixed | spec.md; plan.md; tasks.md (nếu có); Hiến pháp; Câu trả lời của người dùng | specs/NNN-ten-ngan/checklists/<domain>.md | low |
| 8 | `tasks` | /speckit-tasks [ràng buộc] | ai | plan.md; spec.md; data-model.md, contracts/, research.md, quickstart.md (nếu có); Hiến pháp | specs/NNN-ten-ngan/tasks.md | low |
| 9 | `analyze` | /speckit-analyze [trọng tâm] *(tùy chọn)* | mixed | spec.md; plan.md; tasks.md; Hiến pháp | Báo cáo trong phiên (không ghi file); Gợi ý lệnh tiếp theo | low |
| 10 | `taskstoissues` | /speckit-taskstoissues [bộ lọc] (deprecated) *(tùy chọn)* | ai | tasks.md; URL remote git | GitHub issues | low |
| 11 | `implement` | /speckit-implement [hướng dẫn/bộ lọc task] | mixed | tasks.md; plan.md; data-model.md; contracts/; research.md; quickstart.md; Hiến pháp; checklists/* | Mã nguồn/test/cấu hình theo task; tasks.md có các task [X]; Các file ignore | low |
| 12 | `converge` | /speckit-converge *(tùy chọn)* | ai | spec.md; plan.md; tasks.md; Hiến pháp; Code hiện tại | tasks.md có thêm phase Convergence, hoặc báo cáo 'Converged' | low |
| 13 | `pr-verify` | Mở PR vào prod và job verify (production-ci) | mixed | Nhánh PR vào prod; Secret/biến CI | Kết quả job production-ci (đạt/không đạt); PR được merge vào prod (do người có quyền thực hiện) | medium |
| 14 | `deploy` | Push/merge vào prod → job deploy (Deploy to production) | script | Commit trên prod; Secrets/vars của repo (đã che trong tệp nạp); Environment Prod_env | Bản triển khai production | low |

## Duyệt, vòng lặp, quyết định

- **Duyệt sau `constitution`**: Chủ dự án phê duyệt sửa đổi hiến pháp (sửa đổi có hiệu lực khi chủ dự án phê duyệt và file được cập nhật). Chủ dự án yêu cầu sửa thì nhận ghi chú và gửi bản mới để duyệt lại; nếu chủ dự án bác bỏ hoặc không yêu cầu sửa tiếp thì kết thúc lượt cập nhật và tiếp tục dùng hiến pháp đã phê duyệt (a14).; không đạt → quay lại `constitution`
- **Vòng lặp `specify` → `specify`** (tối đa 3 vòng): tiếp tục khi Chấm checklists/requirements.md còn mục chưa đạt (còn NEEDS CLARIFICATION, yêu cầu không kiểm thử được, SC không đo được, scope chưa rõ); thoát khi Mọi mục của requirements.md đạt, hoặc hết 3 vòng thì ghi tồn đọng vào notes và cảnh báo người dùng
- **Vòng lặp `clarify` → `clarify`** (tối đa 5 vòng): tiếp tục khi Còn điểm mơ hồ quan trọng, người dùng chưa báo xong và chưa đủ 5 câu; thoát khi Hết điểm mơ hồ quan trọng, người dùng báo done/stop, hoặc đủ 5 câu
- **Duyệt sau `review-spec`**: approve hoặc reject do AI reviewer quyết định (a1); tài liệu không nêu tiêu chí duyệt cụ thể.; không đạt → quay lại `specify`
- **Duyệt sau `review-plan`**: approve hoặc reject do AI reviewer quyết định (a2); tài liệu không nêu tiêu chí duyệt cụ thể.; không đạt → quay lại `plan`
- **Vòng lặp `checklist` → `checklist`** (tối đa 3 vòng): tiếp tục khi Cần checklist cho lĩnh vực khác hoặc nối thêm vào file đã có và chưa quá 3 lượt mỗi feature; thoát khi Không cần thêm lượt checklist, hoặc đã đủ 3 lượt và chưa có quyết định của người cho thêm
- **Duyệt sau `analyze`**: Người dùng đọc báo cáo và quyết định có áp remediation hay không; không được còn CRITICAL chưa xử lý trước khi implement. Việc điều hướng quay lại bước nào xem ở decision.
- **Quyết định sau `analyze`** — Báo cáo analyze có finding CRITICAL không, và thuộc loại nào?: CRITICAL do lỗi phạm vi hoặc yêu cầu → `specify`; CRITICAL do lỗi thiết kế, hợp đồng hoặc áp dụng hiến pháp → `plan`; CRITICAL do spec và plan đúng nhưng thiếu task, phụ thuộc hoặc độ phủ → `tasks`; Việc sửa đòi hỏi thay đổi một nguyên tắc hiến pháp: chuyển đề xuất cho chủ dự án qua luồng constitution riêng → `constitution`; Không có CRITICAL chưa xử lý (bước taskstoissues bị bỏ khỏi workflow mặc định) → `implement`
- **Vòng lặp `implement` → `converge`** (tối đa 3 vòng): tiếp tục khi converge nối task mới vào tasks.md (kết quả tasks_appended); thoát khi converge báo 'Converged', hoặc đủ 3 lần converge mà còn việc thì dừng chờ chủ dự án quyết định
- **Quyết định sau `converge`** — Kết quả converge là gì?: Converged → `pr-verify`; Đã chạy 3 lần converge mà còn việc: giữ task đã thêm, báo mục còn mở, chờ chủ dự án quyết định tiếp tục hoặc xử lý thủ công trước khi chuyển sang PR → tiếp tục
- **Duyệt sau `pr-verify`**: Reviewer theo cấu hình GitHub duyệt PR; chủ dự án hoặc maintainer được giao quyền quyết định merge sau khi production-ci xanh và GitHub báo đủ mọi điều kiện merge (a15, đề xuất).
- **Quyết định sau `pr-verify`** — Job verify (production-ci) có đạt không?: Đạt: build và test không fail → tiếp tục; Lỗi do code, test hoặc cấu hình trong repo → `implement`; Lỗi runner hoặc dịch vụ tạm thời: người có quyền rerun job trên cùng commit → `pr-verify`

## Tiêu chí hoàn thành

| Sau bước | Điều kiện đạt | Kiểm tra bởi |
|---|---|---|
| `constitution` | Không còn token [ALL_CAPS] chưa giải thích; dòng phiên bản khớp báo cáo; ngày theo ISO; nguyên tắc dùng ngôn ngữ kiểm chứng được (MUST/SHOULD); chủ dự án phê duyệt | ai |
| `specify` | Mọi mục của checklists/requirements.md đạt (không còn NEEDS CLARIFICATION, yêu cầu kiểm thử được, SC đo được và không gắn công nghệ, scope rõ); hoặc tồn đọng được ghi rõ sau 3 vòng | ai |
| `clarify` | Không quá 5 câu; mỗi câu đúng 1 bullet trong Clarifications; không còn mâu thuẫn/placeholder; checklist requirements.md được chấm lại | ai |
| `plan` | Constitution Check đạt trước Phase 0 và sau Phase 1; mọi NEEDS CLARIFICATION trong research.md đã giải quyết | ai |
| `checklist` | Các item mới ở dạng câu hỏi về chất lượng yêu cầu, ≥80% có tham chiếu truy vết; tick [x] chỉ khi reviewer xác nhận | ai |
| `tasks` | Mọi task đúng định dạng '- [ ] T### [P?] [US?] mô tả + đường dẫn'; mỗi story độc lập kiểm thử được | ai |
| `analyze` | Báo cáo không có CRITICAL chưa xử lý trước khi implement | human |
| `implement` | Mọi task trong tasks.md là [X]; tính năng khớp spec; test pass và đạt độ phủ yêu cầu; theo đúng plan | ai |
| `converge` | Kết quả 'Converged': code thỏa spec/plan/tasks/hiến pháp, tasks.md không đổi | ai |
| `pr-verify` | Job production-ci đạt: kiểm tra script bash, backend typecheck và unit test, build image, homepage có href="/manifest.webmanifest", manifest display == "standalone" và icon 192/512, /api/v1/trial/content có hai kind grammar+vocabulary và mỗi unit có items và exercises | command |
| `deploy` | Bước SSH triển khai thành công commit đã verify sau khi xác nhận commit là head hiện tại của prod; job bỏ qua các bước SSH khi commit đã cũ nên cần kiểm tra kết quả bước triển khai để xác nhận đã phát hành | command |

## Chỗ mơ hồ

- `constitution` (low): Trường hợp 'bác bỏ → dừng' là mặc định đề xuất ở a14; nếu workflow chỉ hỗ trợ một đích on_reject_goto thì đích mặc định là dừng và người dùng chủ động mở lại với phản hồi. Ở đây on_reject_goto ghi 'constitution' cho trường hợp chủ dự án yêu cầu sửa.
- `specify` (low): Quy ước nhánh feat/fix/ci và việc Autoflow tạo nhánh là đề xuất của a5; checkout hiện tại thiếu hook before_specify nên chưa có cơ chế tạo nhánh tự động.; Tên nhánh Git và tên thư mục specs/NNN-<slug>/ là hai thứ khác nhau; BRANCH_NAME do script in ra là tên thư mục feature.
- `review-spec` (medium): Tiêu chí duyệt của AI reviewer chưa được nêu.; Quay lại specify hay clarify tùy nội dung cần sửa; ở đây dùng specify theo a19 ('bước sinh artifact tương ứng').; Chưa rõ giới hạn số lần reject–sửa–duyệt lại.
- `review-plan` (medium): Tiêu chí duyệt của AI reviewer chưa được nêu.; Chưa rõ cổng này đặt trước hay sau các lượt checklist; ở đây đặt ngay sau plan theo a19 ('trước tasks').; Chưa rõ giới hạn số lần reject–sửa–duyệt lại.
- `checklist` (low): Giới hạn 3 lượt là đề xuất của Autoflow (a8).; Người (human) quyết định khi cần lượt vượt giới hạn (a3) nhưng chưa nêu cụ thể là chủ dự án hay người khác; reviewer tick là AI (a7).
- `tasks` (low): Quy tắc cập nhật docs/huong-dan-su-dung/ và kích hoạt content/ là đề xuất (a11); tài liệu gốc chưa tìm thấy quy định chung.
- `analyze` (low): Quy tắc điều hướng theo loại finding là đề xuất (a12).; Số lần chạy lại analyze sau khi sửa chưa có giới hạn trong nguồn.; Khi quay về constitution thì chưa rõ luồng tiếp tục lại ở đâu sau khi chủ dự án quyết định.
- `taskstoissues` (low): Chưa xác minh được lịch sử sử dụng trên GitHub; extension github chưa được đăng ký ở checkout hiện tại.
- `implement` (low): Danh sách lệnh kiểm thử và mốc chạy là đề xuất (a10), không phải quy định có sẵn trong nguồn.; Việc cập nhật docs/huong-dan-su-dung/ và quy trình content/ (G0/G1) là đề xuất theo điều kiện (a11).
- `converge` (low): Giới hạn 3 lần là đề xuất cho Autoflow (a9); nguồn gốc không quy định số vòng tối đa.
- `pr-verify` (medium): Chưa xác minh số lượt duyệt, danh sách reviewer và required status checks trong Rulesets/Branches của GitHub (chỉ biết yêu cầu build và test không fail, a4).; Chưa xác định cụ thể ai mở, duyệt và merge từng PR; luồng người trong a15 chỉ là đề xuất.; Chưa rõ quay lại bước nào khi reviewer reject PR (a16 chỉ nói về verify lỗi).; master chưa có bằng chứng là bước tích hợp bắt buộc; lịch sử cho thấy PR #1–#10 merge trực tiếp vào prod.
- `deploy` (low): Autoflow không thực hiện deploy (a17, a18), nên cấu hình required reviewers của Prod_env và cách xử lý khi bước SSH bị bỏ qua/thất bại nằm ngoài phạm vi workflow tự động.; Tác động ra bên ngoài (triển khai production qua SSH) do GitHub Actions thực hiện, cần quyền rõ ràng nếu sau này đưa vào tự động hóa.

## Câu hỏi cần người trả lời

- **q1** (bước `review-spec`): Cổng review-spec do AI duyệt dựa trên tiêu chí cụ thể nào, và số lần tối đa cho chu trình reject → sửa (specify/clarify) → duyệt lại là bao nhiêu? Khi cần sửa thì quay lại specify hay clarify? — _Cần để đặt on_reject_goto chính xác và max_iterations cho vòng sửa–duyệt lại, tránh vòng lặp không giới hạn._
- **q2** (bước `review-plan`): Cổng review-plan do AI duyệt có tiêu chí gì, đặt trước hay sau các lượt checklist (cùng trước tasks), và giới hạn số lần reject → sửa plan → duyệt lại là bao nhiêu? — _Quyết định thứ tự review-plan so với checklist và giới hạn vòng sửa của workflow tự động._
- **q3** (bước `pr-verify`): Trong Rulesets/Branches của GitHub cho prod: số lượt duyệt tối thiểu, danh sách reviewer và required status checks khác ngoài build/test là gì; ai cụ thể mở, duyệt và merge PR; khi reviewer reject PR thì quay lại bước nào? — _Cần để xác định cổng duyệt PR, người chịu trách nhiệm merge và đích quay lại khi reject trong workflow tự động; hiện a4 chỉ xác nhận yêu cầu build và test không fail._

_Trả lời trong `questions.md` rồi chạy lại `autoflow discover`._

## Giả định của AI

- (suy luận) Bước mở PR vào prod được suy luận từ gợi ý 'opening a PR' của skill converge và từ lịch sử merge PR #1–#10 vào prod; tài liệu gốc ghi rõ phần này là suy luận.
- (suy luận) Cổng review-spec và review-plan được đưa vào quy trình theo a19; vị trí của review-plan được đặt ngay sau plan (trước checklist và tasks) vì a2 chưa trả lời thứ tự so với checklist.
- (suy luận) Đích quay lại khi reject ở review-spec là specify và ở review-plan là plan, theo mô tả 'quay lại bước sinh artifact tương ứng' của a19.
- (suy luận) Vòng implement ↔ converge được mô hình hóa là một vòng lặp gắn vào bước converge với repeat_from = implement.
- (suy luận) Bước deploy được giữ làm bước cuối của quy trình hiện tại để mô tả đầy đủ luồng phát hành, dù Autoflow không thực hiện (a17, a18).
- (suy luận) Bước taskstoissues vẫn được ghi nhận trong quy trình hiện tại nhưng đặt optional và bị bỏ qua trong nhánh mặc định của analyze theo a13.

## Ghi chú để tự động hóa

- Chỉ đọc: analyze; kiểm tra checklist ở đầu implement; phần 'Findings' của converge; job verify ở pr-verify (không thay đổi hệ thống thật ngoài môi trường CI).
- Sửa tài liệu: constitution (chỉ constitution.md), specify (spec + checklist + feature.json), clarify (sửa spec.md, tick lại requirements.md), plan (plan và artifact thiết kế), checklist (tạo/nối checklist), tasks (tạo tasks.md), converge (chỉ append vào tasks.md).
- Sửa code: chỉ implement (và các task Convergence chạy lại qua implement). converge không tự sửa code.
- Cần tương tác người: specify (tối đa 3 câu), clarify (tối đa 5 câu), checklist (3–5 câu và quyết định thêm lượt vượt giới hạn), implement (gate checklist chưa đạt), constitution (chủ dự án duyệt), converge khi hết 3 lượt mà chưa Converged, pr-verify (mở PR, duyệt, merge do người có quyền).
- Tác động ra bên ngoài: taskstoissues tạo issue trên GitHub (đã bỏ khỏi workflow mặc định); deploy triển khai production qua SSH nhưng Autoflow không thực hiện (a17, a18).
- Hook mở rộng: khi .specify/extensions.yml tồn tại và có hook phù hợp, xử lý before_*/after_* theo cấu hình thực tế. Checkout hiện tại không đăng ký hook (thiếu before_specify nên không tự tạo nhánh).
- Các tệp docs/huong-dan-su-dung/*.md là hướng dẫn sử dụng sản phẩm theo vai trò, không phải nguồn mô tả quy trình phát triển.
- Workflow bundled speckit (specify → review-spec → plan → review-plan → tasks → implement, reject → abort) đã đăng ký nhưng chưa tìm thấy nhật ký feature chạy qua engine này; theo a19 Autoflow là luồng chính và giữ các bước dự án đang dùng.
