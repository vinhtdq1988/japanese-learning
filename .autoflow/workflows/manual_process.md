# Quy trình Spec-Driven Development (Spec Kit) của dự án japanese-learning

> Bản thảo do Claude soạn ngày 2026-12-10. Các câu hỏi đã được đối chiếu với checkout và lịch sử Git cục bộ. Xem mục 6 để biết nguồn và các điểm còn cần xác nhận trước khi tự động hóa.

## 1. Tổng quan

- **Công cụ**: Spec Kit v1.2.5 (`.specify/init-options.json`) chạy qua các lệnh/skill của AI agent: `/speckit-constitution`, `/speckit-specify`, `/speckit-clarify`, `/speckit-plan`, `/speckit-checklist`, `/speckit-tasks`, `/speckit-analyze`, `/speckit-implement`, `/speckit-converge`, `/speckit-taskstoissues` (deprecated). Hai bộ skill được cài đặt cho `claude` và `codex` (`.specify/integration.json`); tích hợp mặc định là `codex`. Trong bộ Claude, lệnh gọi bằng `/speckit-...`; thông báo lỗi của script PowerShell dùng dạng `$speckit-...`. Khâu phát hành dùng GitHub Actions workflow "Production CI/CD".
- **Actor**:
  - **Người dùng/chủ dự án**: nhập mô tả tính năng, trả lời câu hỏi làm rõ, quyết định có tiếp tục khi checklist chưa đạt và chấp thuận kết quả/remediation. Chủ dự án phê duyệt sửa đổi hiến pháp. Reviewer của feature tick checklist tùy chỉnh.
  - **AI agent** (Claude hoặc Codex): chạy từng skill, đọc/ghi artifact, sinh code theo `tasks.md`.
  - **GitHub Actions**: chạy `verify` trên sự kiện PR hoặc push vào `prod`. Job `deploy` chỉ đủ điều kiện trên push vào `prod` khi nhánh được bảo vệ và `verify` đạt.
- **Đơn vị công việc**: một **feature** nằm trong thư mục `specs/NNN-ten-ngan/` (đánh số tuần tự: `feature_numbering: sequential`). Feature đang hoạt động được ghi ở `.specify/feature.json` (hiện là `specs/010-rebuild-web-pwa`). Các artifact xuất hiện theo tiến độ của feature, gồm `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `tasks.md` và `checklists/`.
- **Điều kiện tiên quyết**:
  - Cấu trúc `.specify/` (script, template, memory).
  - Hiến pháp dự án `.specify/memory/constitution.md` (hiện v1.2.0) làm chuẩn đối chiếu.
  - Python 3 để chạy `.specify/scripts/python/*.py` (`script: "py"`); bản PowerShell tương đương cũng có sẵn.
  - Quy ước ngôn ngữ trong `CLAUDE.md`: mọi tài liệu Spec Kit viết bằng tiếng Việt, giữ nguyên ID, tên file, lệnh, mã.
  - Để triển khai: nhánh `prod` được bảo vệ, môi trường GitHub `Prod_env` và các secret/variable của workflow.
- **Input ban đầu**: mô tả tính năng bằng ngôn ngữ tự nhiên, nhập sau lệnh `/speckit-specify`. Tài liệu `requirement.txt` được hiến pháp nêu là tham chiếu ý định sản phẩm.

## 2. Các bước

| # | Bước / lệnh | Mục đích | Actor | Input | Output | Nguồn |
|---|-------------|----------|-------|-------|--------|-------|
| 0 | `/speckit-constitution` (tạo hoặc sửa hiến pháp; chạy khi cần, không phải mỗi feature) | Tạo/cập nhật hiến pháp dự án từ nguyên tắc người dùng cung cấp. Chỉ ghi `.specify/memory/constitution.md`, tự tăng phiên bản theo semver và đính Sync Impact Report (HTML comment, xóa trước khi commit). Yêu cầu không thuộc hiến pháp (code, deploy…) được tách thành "Next Actions" và không thực thi. | Người dùng (nhập nguyên tắc, chủ dự án phê duyệt) + AI agent | Nguyên tắc/giá trị do người dùng đưa; `.specify/templates/constitution-template.md`; hiến pháp hiện có | `.specify/memory/constitution.md` (hiện v1.2.0, 6 nguyên tắc I–VI) | `.claude/skills/speckit-constitution/SKILL.md`, `.specify/memory/constitution.md`, `.specify/templates/constitution-template.md`, `.specify/memory/.constitution-template.json` |
| 1 | `/speckit-specify <mô tả tính năng>` | Tạo spec cho một feature: sinh tên ngắn 2–4 từ; tạo `specs/NNN-ten-ngan/` (số tuần tự); chép `spec-template` thành `spec.md`; ghi `.specify/feature.json`; điền User Stories (P1, P2…), FR-###, SC-###, Edge Cases, Assumptions. Tối đa 3 marker `[NEEDS CLARIFICATION]`. Tạo `checklists/requirements.md` rồi tự kiểm chất lượng spec, lặp sửa tối đa 3 vòng. | AI agent; người dùng (mô tả; chọn đáp án cho các câu hỏi Q1–Q3 nếu có) | Mô tả tính năng; hiến pháp; `spec-template` | `specs/NNN-ten-ngan/spec.md`, `specs/NNN-ten-ngan/checklists/requirements.md`, `.specify/feature.json` | `.claude/skills/speckit-specify/SKILL.md`, `.specify/templates/spec-template.md`, `.specify/feature.json`, `.specify/init-options.json`, `.specify/memory/constitution.md` |
| 2 | `/speckit-clarify [vùng cần làm rõ]` (tùy chọn nhưng nên chạy trước `plan`) | Quét spec theo taxonomy thiếu/mơ hồ; hỏi **từng câu một**, tối đa 5 câu (trắc nghiệm kèm đề xuất hoặc trả lời ngắn ≤5 từ). Sau mỗi đáp án ghi vào `## Clarifications` → `### Session YYYY-MM-DD` và sửa ngay các mục liên quan của spec. Cuối cùng chấm lại `checklists/requirements.md` (chỉ đổi dấu `[ ]`/`[x]`) và báo cáo coverage. | AI agent hỏi; người dùng trả lời | `spec.md`, hiến pháp, `checklists/requirements.md` | `spec.md` đã cập nhật (có mục Clarifications); `checklists/requirements.md` được chấm lại; báo cáo hoàn thành | `.claude/skills/speckit-clarify/SKILL.md` |
| 3 | `/speckit-plan [hướng dẫn]` | Chạy `setup_plan.py`; điền Technical Context và Constitution Check (lỗi nếu vi phạm không biện minh); Phase 0 sinh `research.md` (giải quyết mọi `NEEDS CLARIFICATION`); Phase 1 sinh `data-model.md`, `contracts/`, `quickstart.md`; kiểm lại Constitution Check sau thiết kế. | AI agent | `spec.md`, hiến pháp, `plan-template` | `plan.md`, `research.md`, `data-model.md`, `contracts/*`, `quickstart.md` | `.claude/skills/speckit-plan/SKILL.md`, `.specify/templates/plan-template.md`, `.specify/memory/constitution.md` |
| 4 | `/speckit-checklist [lĩnh vực]` (tùy chọn, sau khi có `plan.md` có nội dung, trước hoặc sau `tasks`) | Sinh checklist "unit test cho yêu cầu" (kiểm chất lượng yêu cầu: đầy đủ, rõ ràng, nhất quán, đo được, bao phủ), không kiểm tra hành vi code. Hỏi tối đa 3 câu làm rõ (tối đa 5 nếu cần hỏi thêm). Tạo `checklists/<domain>.md` (item đánh số CHK###, tạo mới hoặc nối tiếp file cũ). Mọi item sinh ra ở trạng thái `[ ]`. | AI agent sinh; **reviewer** quyết định tick `[x]` | `spec.md`, `plan.md`, `tasks.md` (nếu có), hiến pháp, câu trả lời của người dùng | `specs/NNN-ten-ngan/checklists/<domain>.md` | `.claude/skills/speckit-checklist/SKILL.md`, `.specify/scripts/python/check_prerequisites.py`, `.specify/templates/checklist-template.md` |
| 5 | `/speckit-tasks [ràng buộc]` | Chạy `setup_tasks.py`; sinh `tasks.md` theo user story (Phase 1 Setup, Phase 2 Foundational, Phase 3+ mỗi story, Phase cuối Polish). Mỗi task có dạng `- [ ] T### [P?] [US?] mô tả + đường dẫn file`; có phần dependencies, ví dụ chạy song song, chiến lược MVP. Test chỉ được sinh khi spec/người dùng yêu cầu. | AI agent | `plan.md`, `spec.md` (bắt buộc); `data-model.md`, `contracts/`, `research.md`, `quickstart.md` (nếu có); hiến pháp | `specs/NNN-ten-ngan/tasks.md` | `.claude/skills/speckit-tasks/SKILL.md`, `.specify/templates/tasks-template.md` |
| 6 | `/speckit-analyze [trọng tâm]` (tùy chọn, chỉ chạy sau `tasks`) | Phân tích **chỉ đọc** `spec.md`, `plan.md`, `tasks.md` và hiến pháp: trùng lặp, mơ hồ, thiếu đặc tả, vi phạm hiến pháp, khoảng trống phủ, mâu thuẫn. Xuất báo cáo (tối đa 50 finding, mức CRITICAL/HIGH/MEDIUM/LOW) và hỏi có muốn đề xuất sửa không; không tự sửa. | AI agent; người dùng đọc báo cáo, quyết định sửa | `spec.md`, `plan.md`, `tasks.md`, hiến pháp | Báo cáo trong phiên (không ghi file); gợi ý lệnh tiếp theo | `.claude/skills/speckit-analyze/SKILL.md` |
| 7 | `/speckit-taskstoissues [bộ lọc]` (tùy chọn, **deprecated**) | Chuyển từng task thành GitHub issue (tiêu đề `T001: <mô tả>`), bỏ qua task đã có issue; chỉ chạy nếu remote là GitHub và chỉ tạo issue trong repo khớp remote. Skill khuyên dùng extension `github` thay thế. | AI agent | `tasks.md`, URL remote git | GitHub issues | `.claude/skills/speckit-taskstoissues/SKILL.md` |
| 8 | `/speckit-implement [hướng dẫn/bộ lọc task]` | Đọc trạng thái mọi checklist (chỉ đọc); nếu còn item chưa tick thì **dừng, hỏi** có tiếp tục không. Sau đó đọc `tasks.md`, `plan.md` và các tài liệu liên quan; kiểm tra/tạo file ignore; thực thi task theo phase, theo thứ tự phụ thuộc (task `[P]` có thể song song, TDD nếu có test); báo tiến độ, dừng khi task không song song lỗi; đánh dấu `[X]` task đã xong trong `tasks.md`; xác nhận spec/test/plan khi hoàn tất. | AI agent; người dùng (trả lời yes/no khi checklist chưa đạt) | `tasks.md`, `plan.md`, `data-model.md`, `contracts/`, `research.md`, `quickstart.md`, hiến pháp, `checklists/*` | Mã nguồn/test/cấu hình theo task; `tasks.md` có các task `[X]`; các file ignore | `.claude/skills/speckit-implement/SKILL.md` |
| 9 | `/speckit-converge` (chạy sau implement) | Đối chiếu code hiện tại với spec/plan/tasks/hiến pháp (không dùng git, không so diff); phân loại khoảng trống `missing`/`partial`/`contradicts`/`unrequested`, gán mức độ. Nếu còn việc: **chỉ nối thêm** `## Phase N: Convergence` vào cuối `tasks.md` (task `T{max+1}…`, mỗi task ghi `source-ref` và `gap-type`). Nếu không còn: không sửa `tasks.md` và báo "Converged". Không sửa spec/plan/code. | AI agent | `spec.md`, `plan.md`, `tasks.md`, hiến pháp, code hiện tại | `tasks.md` có thêm phase Convergence, hoặc báo cáo "Converged" | `.claude/skills/speckit-converge/SKILL.md` |
| 10 | Mở PR vào `prod` (suy luận; skill chỉ gợi ý "opening a PR" sau khi converged) → workflow job `verify` ("production-ci") | Kiểm tra cú pháp bash của 4 script triển khai; chạy backend typecheck và unit test trong container Node 22 (`pnpm typecheck`, `pnpm test:unit`); build image `api` và `web`; dựng triển khai HTTP bằng `scripts/deploy-production.sh`; kiểm tra homepage, `manifest.webmanifest` và `/api/v1/trial/content`. | Người dùng (mở PR, suy luận); GitHub Actions (chạy job) | Nhánh PR vào `prod`; secret/biến CI | Kết quả job `production-ci` (đạt/không đạt) | `.github/workflows/production.yml`, `.claude/skills/speckit-converge/SKILL.md` |
| 11 | Push/merge vào `prod` → job `deploy` ("Deploy to production") | Sau khi `verify` đạt, chỉ chạy khi `github.ref` là `refs/heads/prod` và nhánh được bảo vệ. Job dùng environment `Prod_env`, concurrency `production-deploy`. Kiểm tra commit vẫn là head của `prod` (nếu đã bị vượt thì bỏ qua), cài `sshpass`, rồi chạy `scripts/deploy-production-ssh.sh` để triển khai commit đã verify qua SSH. | Người dùng (merge/push, suy luận); GitHub Actions | Commit trên `prod`; secrets/vars của repo (đã che trong tệp nạp) | Bản triển khai production | `.github/workflows/production.yml` |

## 3. Điểm quyết định, vòng lặp, điểm duyệt

### Điểm duyệt của người (human gate)
- **Sau bước 0**: chủ dự án phê duyệt sửa đổi hiến pháp (nội dung `constitution.md`: "Sửa đổi có hiệu lực khi chủ dự án phê duyệt và file này được cập nhật"). Spec/plan/code không tuân thủ cần có ghi chú di trú.
- **Trong bước 1**: nếu còn `[NEEDS CLARIFICATION]` (tối đa 3), người dùng chọn đáp án (ví dụ "Q1: A, Q2: Custom…"); agent cập nhật spec và chạy lại validation.
- **Trong bước 2**: người dùng trả lời tuần tự từng câu (có thể nói "yes"/"recommended" để nhận đề xuất, hoặc "done"/"stop" để dừng sớm).
- **Bước 4 → 8**: reviewer tick `[x]` checklist tùy chỉnh. Ở bước 8, nếu còn checklist chưa tick, agent hỏi "proceed anyway?"; "no/wait/stop" thì dừng, "yes/proceed/continue" thì tiếp tục.
- **Sau bước 6**: người dùng quyết định có áp remediation hay không. Skill nêu rõ không tự sửa; sửa bằng cách chạy lại lệnh liên quan (ví dụ `/speckit-specify`, `/speckit-plan`) hoặc sửa tay `tasks.md`.
- **Bước 10–11**: lịch sử Git ghi nhận PR được merge vào `prod`. Người mở/duyệt/merge từng PR, các review và status check bắt buộc, cùng yêu cầu duyệt thủ công của `Prod_env` cần xác nhận từ GitHub (mục 6.7).

### Vòng lặp
- **Bước 1**: lặp "sửa spec → chấm lại `requirements.md`" tối đa 3 vòng; còn lỗi thì ghi vào notes của checklist và cảnh báo người dùng.
- **Bước 2**: vòng hỏi–đáp tối đa 5 câu, mỗi câu được ghi và áp vào spec ngay; kết thúc khi hết điểm mơ hồ quan trọng, người dùng báo xong hoặc đủ 5 câu.
- **Bước 4**: có thể chạy nhiều lần với các domain khác nhau (`ux.md`, `api.md`, `security.md`…) hoặc nối thêm vào file đã có (ID CHK tiếp nối).
- **Bước 8 ↔ 9**: sau `implement` chạy `converge`. Nếu converge nối task mới vào `tasks.md` thì chạy lại `/speckit-implement`, rồi converge lại, cho đến khi converge báo "Converged" (không có số vòng tối đa trong nguồn).
- **Bước 6 → các bước 1/3/5**: nếu có CRITICAL (vi phạm hiến pháp, thiếu coverage), skill khuyến nghị xử lý trước `/speckit-implement`, tức quay lại sửa spec/plan/tasks.
- **Bước 10**: nếu `verify` lỗi, quay lại sửa code (suy luận).

### Điểm quyết định khác
- Bước 2, 4, 6, 7, 9 là tùy chọn về mặt kỹ thuật; hai skill `clarify` và `converge` nêu rõ vị trí khuyến nghị (clarify trước plan; converge sau implement). Nếu người dùng bỏ qua clarify, skill cảnh báo rủi ro làm lại tăng.
- Hook mở rộng: các skill có mục hook kiểm tra `.specify/extensions.yml` ở bước trước (`before_*`) và sau (`after_*`). Checkout hiện tại thiếu tệp này nên bỏ qua hook. Khi có cấu hình, hook `optional: true` được hiển thị cho người dùng, còn hook `optional: false` phải chạy và trả kết quả. Tạo nhánh tự động cần hook `before_specify` của extension Git.
- `speckit-taskstoissues` chỉ chạy nếu remote git là GitHub.
- Skill `plan`/`tasks`/`analyze`/`implement` dừng với lỗi nếu thiếu artifact tiên quyết (spec, plan, tasks).
- Job `deploy` không chạy nếu event không phải push vào `prod` hoặc nhánh không được bảo vệ. Nếu job đã vào bước kiểm tra head và `prod` đã chuyển sang commit mới hơn, các bước deploy qua SSH bị bỏ qua.

## 4. Tiêu chí hoàn thành (cổng kiểm tra)

| Sau bước | Điều kiện đạt | Kiểm tra bởi |
|----------|---------------|--------------|
| 0 | Không còn token `[ALL_CAPS]` chưa giải thích; dòng phiên bản khớp báo cáo; ngày theo ISO; nguyên tắc dùng ngôn ngữ kiểm chứng được (MUST/SHOULD) | Agent (skill); chủ dự án phê duyệt |
| 1 | Mọi mục của `checklists/requirements.md` đạt (không còn `NEEDS CLARIFICATION`, yêu cầu kiểm thử được, SC đo được và không gắn công nghệ, scope rõ); hoặc tồn đọng được ghi rõ sau 3 vòng | Agent chấm checklist; người dùng đọc |
| 2 | Không quá 5 câu; mỗi câu đúng 1 bullet trong Clarifications; không còn mâu thuẫn/placeholder; checklist được chấm lại | Agent (skill) |
| 3 | Constitution Check đạt trước Phase 0 và sau Phase 1; mọi `NEEDS CLARIFICATION` trong `research.md` đã giải quyết | Agent (skill) |
| 4 | Các item mới ở dạng câu hỏi về chất lượng yêu cầu, ≥80% có tham chiếu truy vết; tick `[x]` chỉ khi reviewer xác nhận | Reviewer |
| 5 | Mọi task đúng định dạng `- [ ] T### [P?] [US?] mô tả + đường dẫn`; mỗi story độc lập kiểm thử được | Agent (skill) |
| 6 | Báo cáo không có CRITICAL chưa xử lý trước khi implement | Người dùng đọc báo cáo |
| 8 | Mọi task trong `tasks.md` là `[X]`; tính năng khớp spec; test pass và đạt độ phủ yêu cầu; theo đúng plan | Agent (skill) |
| 9 | Kết quả "Converged": code thỏa spec/plan/tasks/hiến pháp, `tasks.md` không đổi | Agent (skill) |
| 10 | Job `production-ci` đạt: kiểm tra script bash, backend typecheck và unit test, build image, homepage có `href="/manifest.webmanifest"`, manifest `display == "standalone"` và icon 192/512, `/api/v1/trial/content` có hai kind grammar+vocabulary và mỗi unit có items và exercises | GitHub Actions |
| 11 | Bước SSH triển khai thành công commit đã verify sau khi xác nhận commit là head hiện tại của `prod`. Job bỏ qua các bước SSH khi commit đã cũ, nên cần kiểm tra kết quả bước triển khai để xác nhận đã phát hành. | GitHub Actions |

## 5. Ghi chú để tự động hóa

- **Chỉ đọc**: bước 6 (`analyze`); kiểm tra checklist ở đầu bước 8; phần "Findings" của bước 9; job `verify` ở bước 10 (không thay đổi hệ thống thật ngoài môi trường CI).
- **Sửa tài liệu**: bước 0 (chỉ `constitution.md`), 1 (tạo spec + checklist + `feature.json`), 2 (sửa `spec.md`, tick lại `requirements.md`), 3 (tạo plan và artifact thiết kế), 4 (tạo/nối checklist), 5 (tạo `tasks.md`), 9 (chỉ append vào `tasks.md`).
- **Sửa code**: chỉ bước 8 (và các task Convergence chạy lại qua `implement`). Bước 9 không tự sửa code.
- **Cần tương tác người**: bước 1 (tối đa 3 câu), 2 (tối đa 5 câu), 4 (tối đa 3–5 câu và reviewer tick), 8 (gate checklist chưa đạt), 0 (xác nhận nếu thiếu thông tin, ví dụ ngày phê chuẩn). Bước 10–11 phụ thuộc quy trình PR/merge của người.
- **Tác động ra bên ngoài**: bước 7 tạo issue trên GitHub; bước 11 triển khai production qua SSH. Hai bước này cần xác nhận hoặc cấp quyền rõ ràng trước khi tự động hóa.
- Khi `.specify/extensions.yml` tồn tại và có hook phù hợp, xử lý `before_*`/`after_*` theo cấu hình thực tế. Checkout hiện tại không đăng ký hook.
- Các tệp `docs/huong-dan-su-dung/*.md` là hướng dẫn sử dụng sản phẩm theo vai trò (khách, người học cá nhân, học viên lớp, giáo viên, chủ tổ chức, quản trị viên); chúng không mô tả quy trình phát triển và không được dùng làm nguồn cho các bước ở trên.

## 6. Kết quả điều tra

### 6.1. Hook đang đăng ký

Checkout hiện tại không có `.specify/extensions.yml` hoặc thư mục `.specify/extensions/`. Lịch sử Git cục bộ cũng không ghi nhận hai đường dẫn này. Vì vậy hiện không có hook bắt buộc hay tùy chọn để chạy, kể cả `before_specify`. Xem phần Pre-Execution Checks của [skill specify](../../.agents/skills/speckit-specify/SKILL.md).

### 6.2. Workflow Full SDD Cycle

Workflow `speckit` v1.0.1 được đăng ký với nguồn `bundled` và mặc định dùng integration `auto`. Luồng là `specify → review-spec → plan → review-plan → tasks → implement`. Hai cổng lần lượt duyệt spec trước khi lập kế hoạch và duyệt plan trước khi sinh tasks. Cả hai nhận `approve` hoặc `reject`, với `reject` kết thúc workflow. YAML không định nghĩa cổng riêng sau `tasks`. Registry xác nhận workflow đã được cài. Chưa tìm thấy log hoặc tham chiếu trong repo xác nhận feature nào đã chạy workflow này qua engine. [Registry](../../.specify/workflows/workflow-registry.json) · [Định nghĩa workflow](../../.specify/workflows/speckit/workflow.yml)

### 6.3. Claude hay Codex

Đã so sánh cả 10 cặp skill. Nội dung trùng nhau sau khi chuẩn hóa cách gọi `/speckit-…` của Claude thành `$speckit-…` của Codex và bỏ metadata riêng của Claude (`argument-hint`, `user-invocable`, `disable-model-invocation`). Mặc định được cấu hình là Codex. Checklist nội dung feature 007 ghi Claude hỗ trợ rà duyệt theo yêu cầu của chủ dự án ngày 2026-11-14. Chưa có nhật ký đủ để gán agent cho từng bước hoặc từng feature. [Cấu hình integration](../../.specify/integration.json) · [Checklist nội dung 007](../../specs/007-fix-comments/checklists/practice-content-review.md)

### 6.4. Hành vi script Python

Các script tra feature theo `SPECIFY_FEATURE_DIRECTORY` trước, rồi đến `feature_directory` trong `.specify/feature.json`. Khi dùng biến môi trường, chúng có thể lưu lại lựa chọn vào `feature.json`. Có thể tắt việc lưu bằng `SPECIFY_FEATURE_NO_PERSIST=1`. Trường `BRANCH` trong đường dẫn feature lấy từ `SPECIFY_FEATURE` hoặc tên thư mục feature. [Helper dùng chung](../../.specify/scripts/python/common.py)

| Script | Hành vi |
|---|---|
| [`check_prerequisites.py`](../../.specify/scripts/python/check_prerequisites.py) | Chế độ thường kiểm thư mục feature và `plan.md` có nội dung. `--require-spec` và `--require-tasks` yêu cầu thêm hai tệp tương ứng. Có thể liệt kê artifact, trả JSON và gửi kèm nội dung template theo `--template`. `--paths-only` chỉ trả đường dẫn, bỏ qua kiểm tra artifact và ghi `feature.json`. |
| [`setup_plan.py`](../../.specify/scripts/python/setup_plan.py) | Tạo thư mục nếu cần, khởi tạo `plan.md` từ template khi chưa có và giữ file hiện có. Template thiếu hoặc rỗng gây lỗi khi khởi tạo. Trả `FEATURE_SPEC`, `IMPL_PLAN`, `FEATURE_DIR`, `BRANCH`. Script trả đường dẫn spec, còn skill xử lý nội dung spec và plan. |
| [`setup_tasks.py`](../../.specify/scripts/python/setup_tasks.py) | Yêu cầu cả `plan.md` và `spec.md`, tìm template và trả thông tin template cùng danh sách tài liệu hiện có. Skill dùng kết quả để viết `tasks.md`. |
| [`create_new_feature.py`](../../.specify/scripts/python/create_new_feature.py) | Tính tên và số từ các thư mục trong `specs/` theo mặc định, hỗ trợ số/timestamp được chỉ định. Tạo thư mục và `spec.md` từ template khi có, giữ file đã tồn tại khi cho phép dùng lại thư mục, và lưu đường dẫn feature trừ khi tắt lưu. `--dry-run` chỉ tính và in kết quả. Cả bốn script đều không tạo hoặc chuyển nhánh Git. `BRANCH_NAME` do script này in ra là tên dùng cho thư mục feature. |

### 6.5. Chủ dự án và reviewer

Hồ sơ G0 của feature 008 ghi `tdq_vinh` là chủ dự án. Hiến pháp giao quyền duyệt sửa đổi cho vai trò chủ dự án. Checklist nội dung 007 giao duyệt cuối cho chủ dự án, và hồ sơ 008 ghi `tdq_vinh` là người duyệt nội dung N4/N3 được chỉ định tại G1. Checklist yêu cầu tùy chỉnh của Spec Kit thuộc reviewer của feature đó. `requirements.md` là checklist chất lượng spec mà agent chấm trong `specify` và `clarify`. Chưa có bằng chứng xác định số developer, reviewer độc lập cố định, hay người tick từng checklist tùy chỉnh trong toàn dự án. [Hiến pháp](../../.specify/memory/constitution.md) · [Hồ sơ duyệt nội dung](../../content/scope/REVIEW.md) · [Skill implement](../../.agents/skills/speckit-implement/SKILL.md)

### 6.6. Thứ tự và tần suất clarify, checklist, analyze

- `clarify` chạy trước `plan` nếu dùng. Có mục làm rõ trong spec 001, 003, 004, 005 và 007. Các mục này chứng minh việc làm rõ đã được ghi lại, tùy feature có thể đến từ phiên hỏi đáp hoặc từ phân tích chéo.
- `checklist` cần `plan.md` đã có nội dung vì skill gọi `check_prerequisites.py` ở chế độ thường. Có thể chạy trước hoặc sau `tasks`. Chín feature có `checklists/requirements.md` do luồng `specify` tạo. Checklist có tên khác duy nhất trong mẫu 001–010 là `practice-content-review.md` ở 007, dùng để duyệt bài đọc/viết. Chưa xác định được tần suất gọi lệnh `checklist` từ các file này.
- `analyze` chạy sau `tasks`, thường trước lần triển khai cần dựa vào các artifact đó. Feature 001, 003 và 008 có ghi rõ lần chạy hoặc thay đổi sau `/speckit-analyze`. Báo cáo skill nằm trong phiên làm việc nên tần suất thực tế chưa xác định được. [Skill clarify](../../.agents/skills/speckit-clarify/SKILL.md) · [Skill checklist](../../.agents/skills/speckit-checklist/SKILL.md) · [Skill analyze](../../.agents/skills/speckit-analyze/SKILL.md) · [Ví dụ spec 003](../../specs/003-kanji-lessons/spec.md) · [Ví dụ tasks 008](../../specs/008-n4-n3-jlpt-content/tasks.md)

### 6.7. Nhánh và duyệt production

`git branch -avv` cho thấy `master`, `prod` và các nhánh dạng `feat/*`, `fix/*`, `ci/*`. `git log origin/prod --first-parent --merges --format=%s` ghi nhận PR #1–#10 từ các nhánh công việc thuộc `vinhtdq1988`, ví dụ #1 từ `ci/production-ssh` và #10 từ `feat/web-pwa-http-production`. Chưa có bằng chứng `master` là bước tích hợp bắt buộc. Tên nhánh nguồn trong merge commit chưa đủ để xác định ai mở, duyệt hoặc bấm merge PR.

Workflow kích hoạt `production-ci` trên sự kiện PR và push vào `prod`. Job deploy cần `verify` đạt, sự kiện push, `github.ref_protected` và environment `Prod_env`. Bước trước SSH kiểm tra lại commit còn là head của `prod`. Các thiết lập bắt buộc trước merge như số review, reviewer và required status checks, cùng required reviewers của `Prod_env`, cần xác nhận trong Rulesets/Branches và Environments trên GitHub. Không truy cập được dữ liệu GitHub của repo trong phiên điều tra này. [Workflow production](../../.github/workflows/production.yml)

### 6.8. Kiểm thử theo feature

Các kiểm thử ngoài production CI có hướng dẫn trong `quickstart.md` và task triển khai/nghiệm thu của từng feature. Mốc chạy tùy feature, ví dụ lấy baseline trước khi sửa ở 007, kiểm tra lại tại checkpoint và chạy hồi quy cuối ở bước 8.

| Phạm vi | Cách chạy và mốc có bằng chứng |
|---|---|
| Flutter (`client/`) | `flutter analyze`, `flutter test` trong `client/`, có thể chạy theo thư mục test của story. Feature 007 ghi baseline và hồi quy, 009 ghi kết quả Flutter và kiểm tra bản release trên Chrome. Feature 001 có task `flutter drive` trên Chrome còn mở. [Tasks 007](../../specs/007-fix-comments/tasks.md) · [Hồi quy 009](../../specs/009-optimize-initial-load/release-regressions.md) · [Tasks 001](../../specs/001-phase1-mvp/tasks.md) |
| React PWA (`frontend/`) | Theo quickstart 010, chuẩn bị Docker Compose với PostgreSQL và Mailpit, cài Chromium cho Playwright, chạy `pnpm --dir frontend typecheck`, `pnpm --dir frontend build`, `pnpm --dir frontend test:e2e`. Chạy cả nhóm Chromium dùng API thật và nhóm dùng fixture cô lập. T031 ghi đây là phần nghiệm thu cuối feature. [Quickstart 010](../../specs/010-rebuild-web-pwa/quickstart.md) · [Tasks 010](../../specs/010-rebuild-web-pwa/tasks.md) |
| Backend integration/contract | Chạy `pnpm --dir backend exec vitest run --project db` với các file `tests/integration/` và `tests/contract/` liên quan. Dùng PostgreSQL kiểm thử do Testcontainers dựng hoặc CSDL riêng qua `TEST_DATABASE_URL`. Feature 007 ghi kết quả ở baseline và checkpoint, feature 010 yêu cầu hồi quy Learning Engine sau nghiệm thu frontend. [Cấu hình Vitest](../../backend/vitest.config.ts) · [Tasks 007](../../specs/007-fix-comments/tasks.md) · [Quickstart 010](../../specs/010-rebuild-web-pwa/quickstart.md) |

### 6.9. Biên soạn, duyệt nội dung và hướng dẫn sử dụng

Feature 008 có cổng G0 duyệt danh mục phạm vi và nguồn trước khi biên soạn hàng loạt. Theo từng đợt, soạn bài trong `content/drafts/`, lint và rà độ phủ, sau đó người có chuyên môn được chỉ định duyệt từng đơn vị tại G1. Bài đạt được chuyển sang `content/units/` và ghi manifest trong `content/releases/` cùng commit, gồm `file`, `reviewer`, `reviewedOn` và `checklist: true`. Sau merge, seed nạp nội dung đã duyệt. Feature 007 có checklist riêng cho bài đọc/viết với chủ dự án duyệt cuối. Đây là các bước của feature có thay đổi nội dung. Chưa tìm thấy quy định chung hoặc task yêu cầu cập nhật `docs/huong-dan-su-dung/` sau mọi feature. [Hướng dẫn biên soạn](../../content/README.md) · [Kết quả theo đợt 008](../../specs/008-n4-n3-jlpt-content/quickstart-results.md) · [Checklist 007](../../specs/007-fix-comments/checklists/practice-content-review.md) · [Hướng dẫn sử dụng](../../docs/huong-dan-su-dung/README.md)

### 6.10. Điều kiện dừng implement ↔ converge

Skill `converge` có hai kết quả. Khi còn việc có thể thực hiện, skill nối task vào `tasks.md` để chạy lại `implement` rồi kiểm tra tiếp. Khi hết việc, skill trả `Converged`. Cả skill, workflow cài sẵn và lịch sử feature đã kiểm tra đều không quy định số vòng tối đa khi chưa hội tụ. Feature 001 có `Phase 12: Convergence` với bốn task còn mở. Số 12 là số phase trong `tasks.md`. Nếu cần giới hạn cho Autoflow, đây là cấu hình cần chủ dự án quyết định. [Skill converge](../../.agents/skills/speckit-converge/SKILL.md) · [Tasks 001](../../specs/001-phase1-mvp/tasks.md)

### 6.11. Bằng chứng từ 001–010 và requirement.txt

`requirement.txt` mô tả ý định sản phẩm, gồm bài học 5–15 phút, lộ trình cá nhân hóa và các giai đoạn phát triển. Hiến pháp dẫn chiếu tệp này làm tài liệu tham chiếu. [Tổng quan sản phẩm](../../requirement.txt) · [Hiến pháp](../../.specify/memory/constitution.md)

| Feature | Dấu vết trong checkout |
|---|---|
| 001 | Có spec/plan/tasks, làm rõ, ghi nhận phân tích, task triển khai đã đánh dấu và phase Convergence với bốn task còn mở. |
| 002 | Hiện chỉ có `spec.md`. |
| 003 | Có spec/plan/tasks, hai phiên làm rõ sau phân tích chéo và task triển khai đã đánh dấu. |
| 004 | Có spec/plan/tasks, làm rõ và kết quả quickstart. Một phần nghiệm thu thủ công còn mở. |
| 005 | Có spec/plan/tasks, làm rõ và task triển khai đã đánh dấu. |
| 006 | Có spec/plan/tasks và task triển khai đã đánh dấu. Kiểm chứng thủ công trên trình duyệt còn mở. |
| 007 | Có spec/plan/tasks, làm rõ, checklist duyệt nội dung và kết quả kiểm thử trong tasks. |
| 008 | Có spec/plan/tasks, dấu vết phân tích, hồ sơ duyệt nội dung và kết quả quickstart. Một số mục nghiệm thu cuối còn mở. |
| 009 | Có spec/plan/tasks, kết quả hồi quy và nghiệm thu trong thư mục feature ở checkout hiện tại. |
| 010 | Có spec/plan/tasks và T031 kiểm thử nghiệm thu được đánh dấu hoàn thành. |

Chín feature có bộ spec/plan/tasks và task triển khai được đánh dấu. Các tài liệu này cho thấy nhiều bước đã được thực hiện, nhưng không ghi đầy đủ lần gọi lệnh, người thực hiện hoặc quyết định tại từng cổng. Chưa có bằng chứng xác nhận feature nào chạy đủ mọi bước 1–9 theo đúng thứ tự.
