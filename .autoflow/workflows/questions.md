# Câu hỏi làm rõ quy trình

> Sinh tự động bởi `autoflow discover` (nguồn: `manual_process.md`). Điền câu trả lời dưới mỗi dòng `**Trả lời:**` rồi chạy lại `autoflow discover` (hoặc `autoflow discover -i` để trả lời ngay trong terminal). Câu đã trả lời được giữ ở mục cuối và gửi lại cho AI mỗi vòng; muốn sửa thì sửa trực tiếp ở đó. Vòng làm rõ kết thúc khi không còn câu hỏi mở.

## Câu hỏi đang mở

### q1 · bước `review-spec`

**Hỏi:** Cổng review-spec do AI duyệt dựa trên tiêu chí cụ thể nào, và số lần tối đa cho chu trình reject → sửa (specify/clarify) → duyệt lại là bao nhiêu? Khi cần sửa thì quay lại specify hay clarify?
_Vì sao cần:_ Cần để đặt on_reject_goto chính xác và max_iterations cho vòng sửa–duyệt lại, tránh vòng lặp không giới hạn.

**Trả lời:**

**Đề xuất.** AI duyệt `spec.md` dựa trên mô tả đầu vào, hiến pháp và `checklists/requirements.md`. Chỉ `approve` khi phạm vi, giả định và các mục bắt buộc đã rõ, các luồng chính và trường hợp biên có kịch bản nghiệm thu, từng yêu cầu có thể kiểm thử, tiêu chí thành công đo được, checklist đạt và mọi điểm `NEEDS CLARIFICATION` đã được giải quyết. Khi `reject`, ghi mục hoặc ID yêu cầu cần sửa và lý do.

Đặt đích `on_reject_goto` về bước sửa spec của `specify`. Bước này cập nhật `spec.md` và checklist của feature hiện tại, giữ nguyên nhánh và thư mục feature. Khi vướng một quyết định về yêu cầu mà chỉ người dùng có thể chốt, chạy `clarify`, ghi câu trả lời vào spec rồi duyệt lại. Giới hạn `max_iterations: 3` lần duyệt cho mỗi lượt Autoflow, gồm lần đầu và tối đa 2 lần sau khi sửa. Sau lần từ chối thứ ba, dừng trước `plan` và báo các mục còn vướng để chủ dự án quyết định. [Skill specify](../../.agents/skills/speckit-specify/SKILL.md) · [Skill clarify](../../.agents/skills/speckit-clarify/SKILL.md) · [Hiến pháp](../../.specify/memory/constitution.md)

### q2 · bước `review-plan`

**Hỏi:** Cổng review-plan do AI duyệt có tiêu chí gì, đặt trước hay sau các lượt checklist (cùng trước tasks), và giới hạn số lần reject → sửa plan → duyệt lại là bao nhiêu?
_Vì sao cần:_ Quyết định thứ tự review-plan so với checklist và giới hạn vòng sửa của workflow tự động.

**Trả lời:**

**Đề xuất.** AI duyệt `plan.md` ngay sau `plan`, trước các lượt checklist tùy chỉnh và trước `tasks`. Chỉ `approve` khi thiết kế bao phủ yêu cầu và tiêu chí thành công của spec đã duyệt, `Constitution Check` đạt trước nghiên cứu và sau thiết kế với mọi ngoại lệ được biện minh, các vấn đề kỹ thuật còn mở đã được giải quyết, và các tài liệu thiết kế áp dụng cho feature nhất quán với plan. `quickstart.md` phải nêu được cách kiểm chứng các luồng chính. Nếu checklist dẫn đến thay đổi spec hoặc plan, duyệt lại tài liệu đã thay đổi trước khi sinh `tasks`.

Khi `reject`, ghi yêu cầu hoặc mục thiết kế cần sửa và quay về `plan` để sửa kế hoạch của feature hiện tại. Nếu finding đòi hỏi đổi yêu cầu đã duyệt, đưa thay đổi qua `review-spec` trước khi duyệt lại plan. Giới hạn `max_iterations: 3` lần duyệt plan cho mỗi lượt Autoflow, gồm lần đầu và tối đa 2 lần sau khi sửa. Sau lần từ chối thứ ba, dừng trước `tasks` và báo các mục còn vướng cho chủ dự án. [Skill plan](../../.agents/skills/speckit-plan/SKILL.md) · [Mẫu plan](../../.specify/templates/plan-template.md) · [Hiến pháp](../../.specify/memory/constitution.md)

### q3 · bước `pr-verify`

**Hỏi:** Trong Rulesets/Branches của GitHub cho prod: số lượt duyệt tối thiểu, danh sách reviewer và required status checks khác ngoài build/test là gì; ai cụ thể mở, duyệt và merge PR; khi reviewer reject PR thì quay lại bước nào?
_Vì sao cần:_ Cần để xác định cổng duyệt PR, người chịu trách nhiệm merge và đích quay lại khi reject trong workflow tự động; hiện a4 chỉ xác nhận yêu cầu build và test không fail.

**Trả lời:**

Checkout xác nhận job `production-ci` cho PR vào `prod` kiểm tra cú pháp script triển khai, chạy backend typecheck và unit test, build image API/web và smoke test HTTP cùng dữ liệu seed. Lịch sử Git cục bộ ghi `vinhtdq1988` là tác giả merge commit của PR #1–#10. Dữ liệu hiện có chưa xác minh được người mở hoặc reviewer từng PR, số lượt duyệt tối thiểu, danh sách reviewer bắt buộc hay status check khác trong Rulesets/Branches. [Production CI/CD](../../.github/workflows/production.yml) · [Lịch sử nhánh production](manual_process.md#67-nhánh-và-duyệt-production)

**Đề xuất.** Người phụ trách feature mở và cập nhật PR vào `prod`. Người có quyền review trên GitHub duyệt theo yêu cầu đang áp dụng cho PR. Chủ dự án hoặc maintainer được giao quyền merge sau khi `production-ci` đạt trên bản cập nhật mới nhất và GitHub báo đủ điều kiện merge. Autoflow theo dõi kết quả CI và chờ người có quyền. Lấy số lượt duyệt và danh sách check bắt buộc từ GitHub.

Khi reviewer yêu cầu sửa code, test hoặc cấu hình, mặc định quay về `implement` trên nhánh của PR hiện tại, chạy lại kiểm tra liên quan, rồi trở lại `pr-verify` để CI và reviewer kiểm tra bản cập nhật. Nếu reviewer yêu cầu đổi phạm vi hoặc yêu cầu, quay về bước sửa spec. Nếu yêu cầu đổi thiết kế, quay về `plan`. Chạy lại cổng duyệt của tài liệu đã sửa trước khi triển khai và gửi lại PR. Nếu reviewer yêu cầu đóng PR, dừng để người phụ trách xử lý trên GitHub.

## Đã trả lời (các vòng trước)

### a1 · bước `review-spec`

**Hỏi:** Ai là người duyệt cổng `review-spec` (approve/reject), và khi reject thì theo workflow bundled `speckit` (`reject → abort`) hay quay lại `specify`/`clarify` như câu trả lời a15?
_Vì sao cần:_ Cần để xác định actor của cổng duyệt và đích `on_reject_goto` (dừng hay quay lại bước sinh spec) khi thiết kế workflow tự động.

**Trả lời:**

AI

### a2 · bước `review-plan`

**Hỏi:** Ai là người duyệt cổng `review-plan`, cổng này đặt trước hay sau các lượt `checklist` (cùng trước `tasks`), và khi reject thì dừng (`reject → abort` của workflow `speckit`) hay quay lại `plan`?
_Vì sao cần:_ Quyết định thứ tự `review-plan`/`checklist`/`tasks`, người chịu trách nhiệm cổng duyệt và đích khi bị từ chối trong workflow tự động.

**Trả lời:**

AI

### a3 · bước `checklist`

**Hỏi:** Khi cần thêm lượt `checklist` vượt giới hạn 3, hoặc khi `implement` gặp checklist chưa tick và phải hỏi 'proceed anyway?', ai là người quyết định (chủ dự án, reviewer hay AI), vì reviewer tick checklist đã được trả lời là AI?
_Vì sao cần:_ Xác định cổng người/AI cho quyết định vượt giới hạn và gate checklist chưa đạt ở `implement`.

**Trả lời:**

human

### a4 · bước `pr-verify`

**Hỏi:** Các thiết lập thực tế trên GitHub (Rulesets/Branches) cho PR vào `prod` là gì: số lượt duyệt, danh sách reviewer, required status checks; và ai cụ thể mở/duyệt/merge PR?
_Vì sao cần:_ Autoflow cần biết điều kiện merge thực tế để đặt cổng chờ người có quyền và không tự merge sai điều kiện.

**Trả lời:**

build và test không fail

### a5 · bước `specify`

**Hỏi:** Ai tạo nhánh Git cho feature mới (các script Python không tạo/chuyển nhánh và checkout không có hook `before_specify`)? Tên nhánh theo quy ước nào?
_Vì sao cần:_ Workflow tự động cần biết có phải tạo nhánh feature ở bước specify và đặt tên thế nào.

**Trả lời:**

**Đề xuất.** Người khởi tạo feature chọn nhánh gốc và giao cho Autoflow tạo hoặc sử dụng nhánh làm việc trước khi chạy `specify`. Dùng `feat/<slug>` cho tính năng mới, `fix/<slug>` cho sửa lỗi và `ci/<slug>` cho thay đổi CI/CD. Nếu feature đã có nhánh, tiếp tục trên nhánh đó. Giữ tên thư mục theo dạng `specs/NNN-<slug>/`. Trường `BRANCH_NAME` do script in ra là tên thư mục feature. Lịch sử Git có cả ba tiền tố trên, còn checkout hiện tại thiếu hook `before_specify` để tạo nhánh. [Điều tra script](manual_process.md#64-hành-vi-script-python) · [Lịch sử nhánh](manual_process.md#67-nhánh-và-duyệt-production)

### a6

**Hỏi:** Agent nào (Claude hay Codex) chạy từng bước/feature trong thực tế, và workflow tự động nên dùng agent nào cho từng bước?
_Vì sao cần:_ Mặc định cấu hình là Codex nhưng không có nhật ký gán agent cho bước; ảnh hưởng đến cách gọi skill (`/speckit-...` hay `$speckit-...`).

**Trả lời:**

**Đề xuất.** Dùng Claude cho toàn bộ các bước Spec Kit trong Autoflow, theo `[agents].default` hiện tại, và gọi `/speckit-…`. Khi người chạy chủ động chọn Codex, dùng `$speckit-…` cho cả lượt chạy. `.specify/integration.json` đặt Codex làm mặc định cho Spec Kit. Có ghi nhận Claude hỗ trợ rà checklist nội dung của feature 007, còn các lượt chạy khác chưa có nhật ký đủ để gán theo bước hoặc feature. [Cấu hình Autoflow](../autoflow.toml) · [Cấu hình Spec Kit](../../.specify/integration.json) · [Checklist 007](../../specs/007-fix-comments/checklists/practice-content-review.md)

### a7 · bước `checklist`

**Hỏi:** Ai là reviewer tick các checklist tùy chỉnh (`checklists/<domain>.md`), và có một người cố định hay tùy feature?
_Vì sao cần:_ Cổng human_review sau checklist và gate ở đầu `implement` cần biết ai duyệt.

**Trả lời:**

**Đề xuất.** AI duyệt

### a8 · bước `checklist`

**Hỏi:** Có giới hạn số lần chạy `/speckit-checklist` (số domain/lần nối thêm) cho mỗi feature không, và khi nào cần chạy bước này?
_Vì sao cần:_ Vòng lặp checklist chưa có max_iterations và tần suất thực tế chưa xác định.

**Trả lời:**

**Đề xuất.** Chạy checklist tùy chỉnh sau khi `plan.md` có nội dung và trước `implement`, khi người dùng hoặc reviewer yêu cầu hoặc khi feature có lĩnh vực cần rà riêng như phân quyền, hợp đồng API, phát hành hoặc biên soạn nội dung. Mặc định tối đa 3 lượt tạo hoặc bổ sung checklist mỗi feature, mỗi lượt cho một lĩnh vực, tính cả lượt nối thêm. Cần thêm lượt thì chuyển cho reviewer quyết định. Giới hạn này là đề xuất cho Autoflow. [Skill checklist](../../.agents/skills/speckit-checklist/SKILL.md)

### a9 · bước `converge`

**Hỏi:** Vòng implement ↔ converge có cần giới hạn số vòng tối đa không, và nếu có thì bao nhiêu; khi hết giới hạn mà chưa "Converged" thì xử lý thế nào?
_Vì sao cần:_ Nguồn không nêu số vòng tối đa; Autoflow cần giới hạn để tránh lặp vô hạn (chủ dự án phải quyết định).

**Trả lời:**

**Đề xuất.** Tối đa 3 lần chạy `converge` cho mỗi lượt Autoflow, tính lần đầu sau `implement` và tối đa 2 lần sau khi sửa. Gặp `Converged` thì kết thúc vòng lặp. Nếu lần thứ ba vẫn còn việc, giữ các task đã thêm, báo những mục còn mở và chờ chủ dự án quyết định tiếp tục hoặc xử lý thủ công trước khi chuyển sang PR. Skill xác định hai kết quả `converged` và `tasks_appended`; con số 3 là giới hạn đề xuất. [Skill converge](../../.agents/skills/speckit-converge/SKILL.md)

### a10 · bước `implement`

**Hỏi:** Lệnh kiểm thử nào bắt buộc cho mọi feature khi implement (Flutter `client/`, React PWA `frontend/`, backend vitest) và chạy ở mốc nào?
_Vì sao cần:_ Hiện các lệnh chỉ mô tả theo từng feature (quickstart/tasks); workflow cần lệnh và mốc chạy xác định.

**Trả lời:**

**Đề xuất.** Chạy test liên quan tại mốc hoàn thành từng nhóm task và chạy lại bộ kiểm tra của mọi thành phần bị ảnh hưởng cuối `implement`, trước `converge`. Nếu vòng hội tụ sửa code, chạy lại các kiểm tra bị ảnh hưởng. Với lỗi hoặc tối ưu hiệu năng, lấy baseline theo `quickstart.md` hoặc `tasks.md` trước khi sửa nếu feature quy định.

- Flutter (`client/`): chạy `flutter analyze` và `flutter test` trong `client/`.
- React PWA (`frontend/`): chạy từ gốc repo `pnpm --dir frontend typecheck`, `pnpm --dir frontend build` và `pnpm --dir frontend test:e2e`. Chuẩn bị Chromium, PostgreSQL và Mailpit theo quickstart.
- Backend: chạy `pnpm --dir backend typecheck` và `pnpm --dir backend test:unit`. Khi đổi API, lưu trữ hoặc hành vi tích hợp, chạy thêm `pnpm --dir backend exec vitest run --project db` với các file liên quan trên CSDL kiểm thử riêng.
- Trên PR và push vào `prod`, GitHub Actions chạy `production-ci` để kiểm tra script triển khai, backend typecheck và unit test, build image và smoke test HTTP.

[Hồi quy Flutter 009](../../specs/009-optimize-initial-load/release-regressions.md) · [Quickstart PWA 010](../../specs/010-rebuild-web-pwa/quickstart.md) · [Cấu hình Vitest](../../backend/vitest.config.ts) · [Production CI/CD](../../.github/workflows/production.yml)

### a11 · bước `implement`

**Hỏi:** Sau mỗi feature có bắt buộc cập nhật `docs/huong-dan-su-dung/` và/hoặc quy trình biên soạn/duyệt nội dung (`content/`, G0/G1) không, hay chỉ với feature thay đổi nội dung?
_Vì sao cần:_ Chưa có quy định chung; ảnh hưởng đến việc workflow có thêm bước nội dung/tài liệu hay không.

**Trả lời:**

**Đề xuất.** Thêm task cập nhật `docs/huong-dan-su-dung/` khi feature đổi thao tác, màn hình, quyền theo vai trò hoặc hành vi được mô tả trong tài liệu. Kích hoạt quy trình `content/` khi feature thêm hoặc sửa nội dung học. Dùng G0 khi cần duyệt danh mục phạm vi hoặc nguồn trước khi biên soạn hàng loạt. Với nội dung cần duyệt G1, đưa bản nháp qua lint, để người có chuyên môn duyệt, rồi đưa nội dung đạt và manifest phát hành vào cùng commit. [Hướng dẫn sử dụng](../../docs/huong-dan-su-dung/README.md) · [Quy trình nội dung](../../content/README.md) · [Cổng G0/G1](../../content/scope/REVIEW.md)

### a12 · bước `analyze`

**Hỏi:** Khi báo cáo `analyze` có finding CRITICAL thì quay lại bước nào (specify, plan hay tasks) tùy loại finding, hay do người dùng tự chọn?
_Vì sao cần:_ `decision` cần đích `goto` cụ thể; nguồn chỉ nói quay lại sửa spec/plan/tasks.

**Trả lời:**

**Đề xuất.** Finding `CRITICAL` chặn `implement`. Quay về `specify` ở chế độ sửa spec hiện có khi lỗi nằm ở phạm vi hoặc yêu cầu. Quay về `plan` khi lỗi nằm ở thiết kế, hợp đồng hoặc áp dụng hiến pháp. Quay về `tasks` khi spec và plan đã đúng nhưng thiếu task, phụ thuộc hoặc độ phủ. Khi có nhiều finding, chọn bước sớm nhất cần sửa, cập nhật các artifact bị ảnh hưởng rồi chạy lại `analyze`. Nếu việc sửa đòi hỏi thay đổi một nguyên tắc hiến pháp, chuyển đề xuất cho chủ dự án qua luồng `constitution` riêng. [Skill analyze](../../.agents/skills/speckit-analyze/SKILL.md)

### a13 · bước `taskstoissues`

**Hỏi:** Dự án còn dùng `/speckit-taskstoissues` (deprecated) không, hay đã chuyển sang extension `github`? Có muốn đưa bước này vào workflow tự động không?
_Vì sao cần:_ Bước tạo issue trên GitHub là tác động ra ngoài; cần biết có đưa vào workflow hay không.

**Trả lời:**

**Đề xuất.** Bỏ `taskstoissues` khỏi workflow mặc định. Checkout còn skill cũ ở trạng thái deprecated và chưa có extension `github` được đăng ký. Chưa xác minh được lịch sử sử dụng trên GitHub. Khi chủ dự án yêu cầu tạo issue, dùng extension `github` và gọi `$speckit-github-taskstoissues` trên Codex hoặc `/speckit-github-taskstoissues` trên Claude sau khi extension được cài. [Thông báo deprecation trong skill](../../.agents/skills/speckit-taskstoissues/SKILL.md) · [Điều tra hook](manual_process.md#61-hook-đang-đăng-ký)

### a14 · bước `constitution`

**Hỏi:** Khi chủ dự án không phê duyệt sửa đổi hiến pháp thì quay lại đâu (làm lại `constitution` hay dừng)?
_Vì sao cần:_ human_review của bước constitution chưa có `on_reject_goto`.

**Trả lời:**

**Đề xuất.** Trình bản nháp để chủ dự án duyệt trước khi áp dụng vào hiến pháp. Khi chủ dự án yêu cầu sửa, nhận ghi chú rồi quay về `constitution` và gửi bản mới để duyệt lại. Nếu chủ dự án bác bỏ đề xuất hoặc không yêu cầu sửa tiếp, kết thúc lượt cập nhật và tiếp tục dùng hiến pháp đã phê duyệt. Nếu workflow chỉ hỗ trợ một đích `on_reject_goto`, đặt đích mặc định là dừng và cho phép người dùng chủ động mở lại với phản hồi. [Quy định quản trị](../../.specify/memory/constitution.md#quản-trị)

### a15 · bước `pr-verify`

**Hỏi:** Ai mở, duyệt và merge PR vào `prod`? Các thiết lập bắt buộc trước merge (số review, reviewer, required status checks trong Rulesets/Branches) là gì? `master` có phải bước tích hợp bắt buộc không?
_Vì sao cần:_ Cần xác nhận từ GitHub để thiết kế cổng duyệt trước khi merge; hiện không truy cập được dữ liệu GitHub.

**Trả lời:**

**Đề xuất.** Người phụ trách feature mở PR từ nhánh làm việc vào `prod`. Reviewer theo cấu hình GitHub duyệt, còn chủ dự án hoặc maintainer được giao quyền quyết định merge sau khi `production-ci` xanh và GitHub báo đủ mọi điều kiện merge. Lịch sử `origin/prod` có PR #1–#10 merge trực tiếp từ `feat/*`, `fix/*` và `ci/*`, nên đề xuất luồng mặc định đi thẳng vào `prod`. Chưa xác minh được người mở hoặc duyệt từng PR, số lượt duyệt, danh sách reviewer hay required checks. Khi cấu hình Autoflow, lấy các yêu cầu thực tế từ Rulesets/Branches và giữ merge là bước do người có quyền thực hiện. [Lịch sử production đã đối chiếu](manual_process.md#67-nhánh-và-duyệt-production) · [Production CI/CD](../../.github/workflows/production.yml)

### a16 · bước `pr-verify`

**Hỏi:** Khi job `verify` lỗi thì người làm gì và quay lại bước nào (ví dụ implement)?
_Vì sao cần:_ Nguồn chỉ nêu (suy luận) quay lại sửa code; cần xác nhận để định nghĩa rẽ nhánh khi CI lỗi.

**Trả lời:**

**Đề xuất.** Nếu `verify` lỗi do code, test hoặc cấu hình trong repo, quay về `implement` để sửa trên nhánh của PR hiện có. Chạy lại kiểm tra liên quan, chạy `converge` nếu bản sửa ảnh hưởng đến hành vi hoặc phạm vi triển khai, rồi cập nhật PR để CI kiểm tra lại. Với lỗi runner hoặc dịch vụ tạm thời, người có quyền rerun job trên cùng commit. Nếu lỗi xảy ra sau push vào `prod`, báo maintainer để xử lý bằng bản sửa qua PR hoặc rerun tùy nguyên nhân. `deploy` phụ thuộc vào `verify` đạt. [Production CI/CD](../../.github/workflows/production.yml)

### a17 · bước `deploy`

**Hỏi:** Environment `Prod_env` có cấu hình required reviewers (duyệt thủ công trước khi deploy) không? Nếu có thì ai duyệt?
_Vì sao cần:_ Quyết định workflow tự động có phải dừng chờ người duyệt trước khi triển khai production hay không; cần xác nhận trong Environments trên GitHub.

**Trả lời:**

**Đề xuất.** autoflow không thực hiện deploy

### a18 · bước `deploy`

**Hỏi:** Khi job `deploy` bỏ qua bước SSH vì commit không còn là head của `prod`, hoặc bước SSH thất bại, thì quy trình xử lý tiếp thế nào (ai xác nhận đã phát hành, thử lại, rollback)?
_Vì sao cần:_ Job có thể kết thúc mà không phát hành thật; workflow tự động cần biết cách phát hiện và xử lý các trường hợp này.

**Trả lời:**

**Đề xuất.** autoflow không thực hiện deploy

### a19

**Hỏi:** Workflow `speckit` đã cài (`specify → review-spec → plan → review-plan → tasks → implement`, cổng approve/reject) có được dùng trong thực tế không, và có thay thế các bước thủ công không?
_Vì sao cần:_ Chưa có log xác nhận feature nào chạy qua engine này; ảnh hưởng đến việc có thêm cổng duyệt spec/plan trong workflow tự động hay không.

**Trả lời:**

**Đề xuất.** Dùng Autoflow làm luồng chính. Đặt `review-spec` sau `specify` và `clarify` nếu có, trước `plan`. Đặt `review-plan` trước `tasks`. Khi được yêu cầu sửa, quay lại bước sinh artifact tương ứng để sửa và gửi duyệt lại. Workflow bundled `speckit` đã được đăng ký và định nghĩa `reject → abort` ở cả hai cổng. Chưa tìm thấy nhật ký feature chạy qua engine này, nên giữ các bước dự án đang dùng như `clarify`, checklist theo lĩnh vực, `analyze`, `converge` và luồng phát hành. [Registry Spec Kit](../../.specify/workflows/workflow-registry.json) · [Workflow bundled](../../.specify/workflows/speckit/workflow.yml)
