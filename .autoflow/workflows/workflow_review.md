# Review workflow đề xuất: sdd-speckit-japanese-learning

> Đề xuất tự động bởi AI (agent: claude) từ `current_process.json` ngày 2026-12-10. **Chưa được duyệt.** Soát sơ đồ và bảng dưới đây, sửa `workflow.yaml` nếu cần, rồi chạy `autoflow validate` và `autoflow approve`.

## Tóm tắt

- Quy trình gốc: **Quy trình Spec-Driven Development (Spec Kit) của dự án japanese-learning** — 14 bước thủ công → 16 step (9 agent, 0 script, 3 human, 4 loop).
- Agent mặc định: claude, dự phòng: codex; max_iterations mặc định: 3.

## Sơ đồ

Hình chữ nhật = agent · hình rãnh đôi = script · hình viên thuốc = human · mũi tên mang nhãn = gate của step nguồn · nét đứt = lặp lại khi gate fail.

```mermaid
flowchart TD
  %% workflow: sdd-speckit-japanese-learning
  subgraph s_specify__loop["specify_loop (loop, max 3; gate: file + file)"]
    s_specify["specify<br/>agent: claude"]
    s_specify -.->|"gate fail: lặp lại (max 3)"| s_specify
  end
  subgraph s_clarify__loop["clarify_loop (loop, max 5; gate: file + ai_review #40;codex#41; + human)"]
    s_clarify["clarify<br/>agent: claude"]
    s_clarify -.->|"gate fail: lặp lại (max 5)"| s_clarify
  end
  s_plan["plan<br/>agent: claude<br/>retry max 3"]
  s_checklist__request(["checklist_request<br/>human: Tạo file checklist-request.md…"])
  subgraph s_checklist__loop["checklist_loop (loop, max 3; gate: file + ai_review #40;codex#41;)"]
    s_checklist__generate["checklist_generate<br/>agent: claude"]
    s_checklist__tick["checklist_tick<br/>agent: codex"]
    s_checklist__generate --> s_checklist__tick
    s_checklist__tick -.->|"gate fail: lặp lại (max 3)"| s_checklist__generate
  end
  s_tasks["tasks<br/>agent: claude<br/>retry max 3"]
  s_analyze["analyze<br/>agent: codex<br/>retry max 2"]
  s_implement__go(["implement_go<br/>human: Xác nhận bắt đầu implement. M…"])
  subgraph s_implement__loop["implement_loop (loop, max 3; gate: file + file + cmd: pnpm --dir backend ty… + cmd: pnpm --dir backend te…)"]
    s_implement["implement<br/>agent: claude"]
    s_converge["converge<br/>agent: codex"]
    s_implement --> s_converge
    s_converge -.->|"gate fail: lặp lại (max 3)"| s_implement
  end
  s_pr__verify(["pr_verify<br/>human: Mở PR từ nhánh làm việc vào p…"])
  s_specify__loop -->|"file + file"| s_clarify__loop
  s_clarify__loop -->|"file + ai_review #40;codex#41; + human"| s_plan
  s_plan -->|"file + ai_review #40;codex#41;"| s_checklist__request
  s_checklist__request --> s_checklist__loop
  s_checklist__loop -->|"file + ai_review #40;codex#41;"| s_tasks
  s_tasks -->|"file + ai_review #40;codex#41;"| s_analyze
  s_analyze -->|"file + human"| s_implement__go
  s_implement__go --> s_implement__loop
  s_implement__loop -->|"file + file + cmd: pnpm --dir backend ty… + cmd: pnpm --dir backend te…"| s_pr__verify
  classDef agent_claude fill:#dbeafe,stroke:#1d4ed8,color:#111827
  classDef agent_codex fill:#ffedd5,stroke:#c2410c,color:#111827
  classDef script fill:#f3f4f6,stroke:#6b7280,color:#111827
  classDef human fill:#fef9c3,stroke:#a16207,color:#111827
  class s_specify,s_clarify,s_plan,s_checklist__generate,s_tasks,s_implement agent_claude
  class s_checklist__request,s_implement__go,s_pr__verify human
  class s_checklist__tick,s_analyze,s_converge agent_codex
```

## So sánh: quy trình thủ công ↔ bước tự động

| # | Bước thủ công | Ai làm hiện nay | → Step của workflow | Cách tự động | Ghi chú |
|---|---------------|-----------------|---------------------|--------------|---------|
| 1 | `constitution` — /speckit-constitution *(tùy chọn)* | AI + người | – | Không đưa vào workflow | Bước tùy chọn, không chạy mỗi feature; workflow không có rẽ nhánh nên không đưa vào. Sửa hiến pháp vẫn do chủ dự án làm riêng (luồng /speckit-constitution thủ công), và finding analyze đòi đổi hiến pháp chuyển cho họ. |
| 2 | `specify` — /speckit-specify <mô tả tính năng> | AI + người | `specify_loop`, `specify` | Loop (lặp tới khi gate đạt) | Loop tối đa 3 vòng: agent sinh spec.md + requirements.md, gate file chặn khi còn mục chưa tick (trừ mục 'Chấp nhận:') hoặc còn marker NEEDS CLARIFICATION. Khác thủ công: không hỏi Q1–Q3 tương tác; điểm chưa rõ được ghi thành giả định để clarify xử lý. Không có bước tạo nhánh Git. |
| 3 | `clarify` — /speckit-clarify [vùng cần làm rõ] *(tùy chọn)* | AI + người | `clarify_loop`, `clarify` | Loop (lặp tới khi gate đạt) | Mỗi vòng xử lý một câu (tối đa 5 vòng) bằng đáp án AI đề xuất; reviewer AI chặn khi còn mơ hồ quan trọng; cuối cùng người duyệt spec (gate human). Khác thủ công: người không trả lời từng câu mà duyệt/sửa kết quả; không có lệnh 'done/stop' sớm. |
| 4 | `review-spec` — review-spec (cổng duyệt spec) | AI | `clarify_loop` | AI tự động | Là gate ai_review (codex, review_spec.md) của clarify_loop. Reject = vòng clarify chạy lại kèm nhận xét (không quay về specify). Giới hạn 5 vòng dùng chung với clarify. |
| 5 | `plan` — /speckit-plan [hướng dẫn] | AI | `plan` | AI tự động | Agent sinh plan.md, research.md, data-model.md, quickstart.md, contracts/; gate file kiểm Technical Context/Constitution Check. Không gọi setup_plan.py. |
| 6 | `review-plan` — review-plan (cổng duyệt plan) | AI | `plan` | AI tự động | Gate ai_review (codex, review_plan.md) gắn vào step plan; reject = plan chạy lại kèm nhận xét (đúng on_reject_goto: plan). Đặt ngay sau plan, trước checklist/tasks; tối đa 3 lần. |
| 7 | `checklist` — /speckit-checklist [lĩnh vực] *(tùy chọn)* | AI + người | `checklist_request`, `checklist_loop`, `checklist_generate`, `checklist_tick` | AI làm → human duyệt | Vì không có rẽ nhánh, người luôn được hỏi lĩnh vực cần checklist (hoặc 'Không cần'); loop tối đa 3 lượt (mỗi lượt một lĩnh vực): claude sinh, codex tick [x], gate ai_review kiểm chất lượng. Vượt 3 lượt thì escalate_human thay cho 'người quyết định thêm lượt'. |
| 8 | `tasks` — /speckit-tasks [ràng buộc] | AI | `tasks` | AI tự động | Gate file: tiêu đề + mọi task đúng '- [ ] T###'; gate ai_review codex kiểm story độc lập, phủ yêu cầu, task docs/content. Không gọi setup_tasks.py. |
| 9 | `analyze` — /speckit-analyze [trọng tâm] *(tùy chọn)* | AI + người | `analyze` | AI làm → human duyệt | Codex phân tích chỉ đọc nhưng ghi báo cáo ra analysis.md (khác thủ công: báo cáo vốn chỉ trong phiên). Gate chặn khi CRITICAL_OPEN > 0, rồi người xác nhận. Không có rẽ nhánh remediation: khi có CRITICAL người phải dừng run và sửa/chạy lại từ step tương ứng. |
| 10 | `taskstoissues` — /speckit-taskstoissues [bộ lọc] (deprecated) *(tùy chọn)* | AI | – | Không đưa vào workflow | Deprecated, đã bỏ khỏi workflow mặc định theo a13 và là tác động ra bên ngoài (tạo GitHub issue). |
| 11 | `implement` — /speckit-implement [hướng dẫn/bộ lọc task] | AI + người | `implement_go`, `implement_loop`, `implement` | AI làm → human duyệt | Step human implement_go thay cho câu hỏi 'proceed anyway?' khi checklist chưa tick (luôn hỏi). Agent implement ghi code, tick [X], tự chạy kiểm tra thành phần bị ảnh hưởng và ghi implement-report.md; gate command bắt buộc cho backend typecheck + test:unit (trùng CI verify). |
| 12 | `converge` — /speckit-converge *(tùy chọn)* | AI | `implement_loop`, `converge` | Loop (lặp tới khi gate đạt) | Loop implement→converge tối đa 3 vòng (= 3 lần converge). Thoát khi tasks.md hết '- [ ]' và converge-report báo Converged; hết vòng thì escalate_human (giữ task đã thêm, chờ chủ dự án). Converge do codex để độc lập với agent implement. |
| 13 | `pr-verify` — Mở PR vào prod và job verify (production-ci) | AI + người | `pr_verify` | Human làm/duyệt | Một step human: người mở PR, theo dõi production-ci, duyệt và merge. Workflow không gọi GitHub (lệnh/kiểm tra CI chưa có trong quy trình). Không có nhánh 'verify lỗi → quay về implement': người dừng run và xử lý thủ công. |
| 14 | `deploy` — Push/merge vào prod → job deploy (Deploy to production) | script | – | Không đưa vào workflow | Theo a17/a18 deploy do GitHub Actions thực hiện, ngoài phạm vi Autoflow (tác động production qua SSH). |

## Các step của workflow

| Step | Loại | Agent | Phụ thuộc | Input | Output | Gate |
|------|------|-------|-----------|-------|--------|------|
| `specify_loop` | loop (max 3) | – | – | – | specs/${feature_id}/spec.md; specs/${feature_id}/checklists/requirements.md | file; file |
| ↳ `specify` | agent | claude | – | specs/${feature_id}/brief.md; .specify/memory/constitution.md; .specify/templates/spec-template.md | specs/${feature_id}/spec.md; specs/${feature_id}/checklists/requirements.md; .specify/feature.json | – |
| `clarify_loop` | loop (max 5) | – | specify_loop | – | specs/${feature_id}/spec.md; specs/${feature_id}/checklists/requirements.md | file; ai_review (codex); human: Duyệt spec.md: kiểm tra các câu làm rõ trong mục Clarifications (AI đã chọn đáp án đề xuất), sửa trực tiếp spec.md nếu cần; từ chối kèm nhận xét để AI làm rõ/sửa lại. |
| ↳ `clarify` | agent | claude | – | specs/${feature_id}/spec.md; specs/${feature_id}/checklists/requirements.md; .specify/memory/constitution.md | specs/${feature_id}/spec.md; specs/${feature_id}/checklists/requirements.md | – |
| `plan` | agent | claude | clarify_loop | specs/${feature_id}/spec.md; .specify/memory/constitution.md; .specify/templates/plan-template.md | specs/${feature_id}/plan.md; specs/${feature_id}/research.md; specs/${feature_id}/data-model.md; specs/${feature_id}/quickstart.md | file (Technical Context, Constitution Check); ai_review (codex) |
| `checklist_request` | human | – | plan | specs/${feature_id}/plan.md | specs/${feature_id}/checklist-request.md | – |
| `checklist_loop` | loop (max 3) | – | checklist_request | – | specs/${feature_id}/checklists/index.md | file (Danh sách checklist, Tóm tắt trạng thái); ai_review (codex) |
| ↳ `checklist_generate` | agent | claude | – | specs/${feature_id}/checklist-request.md; specs/${feature_id}/spec.md; specs/${feature_id}/plan.md; .specify/memory/constitution.md; .specify/templates/checklist-template.md | specs/${feature_id}/checklists/index.md | – |
| ↳ `checklist_tick` | agent | codex | – | specs/${feature_id}/checklists/index.md; specs/${feature_id}/spec.md; specs/${feature_id}/plan.md | specs/${feature_id}/checklists/index.md | – |
| `tasks` | agent | claude | checklist_loop | specs/${feature_id}/plan.md; specs/${feature_id}/spec.md; specs/${feature_id}/data-model.md; specs/${feature_id}/research.md; specs/${feature_id}/quickstart.md; .specify/memory/constitution.md; .specify/templates/tasks-template.md | specs/${feature_id}/tasks.md | file (Phase 1, Dependencies); ai_review (codex) |
| `analyze` | agent | codex | tasks | specs/${feature_id}/spec.md; specs/${feature_id}/plan.md; specs/${feature_id}/tasks.md; .specify/memory/constitution.md | specs/${feature_id}/analysis.md | file (Findings, Coverage, Kết luận); human: Đọc analysis.md và xác nhận không còn finding CRITICAL chưa xử lý. Nếu còn CRITICAL: dừng run, sửa thủ công spec/plan/tasks (hoặc chạy lại từ step tương ứng) rồi chạy lại. |
| `implement_go` | human | – | analyze | specs/${feature_id}/checklists/index.md | – | – |
| `implement_loop` | loop (max 3) | – | implement_go | – | specs/${feature_id}/tasks.md; specs/${feature_id}/converge-report.md | file; file (Findings); cmd `pnpm --dir backend typecheck`; cmd `pnpm --dir backend test:unit` |
| ↳ `implement` | agent | claude | – | specs/${feature_id}/tasks.md; specs/${feature_id}/plan.md; specs/${feature_id}/spec.md; specs/${feature_id}/data-model.md; specs/${feature_id}/research.md; specs/${feature_id}/quickstart.md; .specify/memory/constitution.md; specs/${feature_id}/checklists/index.md | specs/${feature_id}/tasks.md; specs/${feature_id}/implement-report.md | – |
| ↳ `converge` | agent | codex | – | specs/${feature_id}/spec.md; specs/${feature_id}/plan.md; specs/${feature_id}/tasks.md; specs/${feature_id}/implement-report.md; .specify/memory/constitution.md | specs/${feature_id}/tasks.md; specs/${feature_id}/converge-report.md | – |
| `pr_verify` | human | – | implement_loop | – | – | – |

## Checklist trước khi duyệt

```text
1. Agent (ai nào được gọi, cho việc gì)
   - mặc định: claude, dự phòng khi lỗi hạ tầng: codex
   - `specify`: claude (step)
   - `clarify_loop`: codex (reviewer — gate ai_review)
   - `clarify`: claude (step)
   - `plan`: claude (step)
   - `plan`: codex (reviewer — gate ai_review)
   - `checklist_loop`: codex (reviewer — gate ai_review)
   - `checklist_generate`: claude (step)
   - `checklist_tick`: codex (step)
   - `tasks`: claude (step)
   - `tasks`: codex (reviewer — gate ai_review)
   - `analyze`: codex (step)
   - `implement`: claude (step)
   - `converge`: codex (step)
2. Quyền ghi (step ghi vào đâu)
   - `specify_loop`: specs/${feature_id}/spec.md, specs/${feature_id}/checklists/requirements.md
   - `specify`: specs/${feature_id}/spec.md, specs/${feature_id}/checklists/requirements.md, .specify/feature.json
   - `clarify_loop`: specs/${feature_id}/spec.md, specs/${feature_id}/checklists/requirements.md
   - `clarify`: specs/${feature_id}/spec.md, specs/${feature_id}/checklists/requirements.md
   - `plan`: specs/${feature_id}/plan.md, specs/${feature_id}/research.md, specs/${feature_id}/data-model.md, specs/${feature_id}/quickstart.md
   - `checklist_request`: specs/${feature_id}/checklist-request.md
   - `checklist_loop`: specs/${feature_id}/checklists/index.md
   - `checklist_generate`: specs/${feature_id}/checklists/index.md
   - `checklist_tick`: specs/${feature_id}/checklists/index.md
   - `tasks`: specs/${feature_id}/tasks.md
   - `analyze`: specs/${feature_id}/analysis.md
   - `implement_loop`: specs/${feature_id}/tasks.md, specs/${feature_id}/converge-report.md
   - `implement`: specs/${feature_id}/tasks.md, specs/${feature_id}/implement-report.md
   - `converge`: specs/${feature_id}/tasks.md, specs/${feature_id}/converge-report.md
3. Lệnh sẽ chạy trên máy (script step + gate command)
   - `implement_loop` gate: pnpm --dir backend typecheck
   - `implement_loop` gate: pnpm --dir backend test:unit
4. Vòng lặp (giới hạn)
   - `specify_loop`: tối đa 3 vòng, vượt thì dừng chờ human; dừng sớm nếu cùng một lỗi lặp 2 vòng liền
   - `clarify_loop`: tối đa 5 vòng, vượt thì dừng chờ human; dừng sớm nếu cùng một lỗi lặp 2 vòng liền
   - `checklist_loop`: tối đa 3 vòng, vượt thì dừng chờ human; dừng sớm nếu cùng một lỗi lặp 2 vòng liền
   - `implement_loop`: tối đa 3 vòng, vượt thì dừng chờ human; dừng sớm nếu cùng một lỗi lặp 2 vòng liền
5. Điểm dừng chờ human
   - `clarify_loop` gate: Duyệt spec.md: kiểm tra các câu làm rõ trong mục Clarifications (AI đã chọn đáp án đề xuất), sửa trực tiếp spec.md nếu cần; từ chối kèm nhận xét để AI làm rõ/sửa lại.
   - `checklist_request` step: Tạo file checklist-request.md trong thư mục feature: liệt kê tối đa 3 lĩnh vực cần checklist chất lượng yêu cầu (mỗi dòng một lĩnh vực, vd: phân quyền, hợp đồng API, phát hành, biên soạn nội dung; kèm câu trả lời/ngữ cảnh nếu có). Nếu không cần checklist, ghi duy nhất dòng 'Không cần'.
   - `analyze` gate: Đọc analysis.md và xác nhận không còn finding CRITICAL chưa xử lý. Nếu còn CRITICAL: dừng run, sửa thủ công spec/plan/tasks (hoặc chạy lại từ step tương ứng) rồi chạy lại.
   - `implement_go` step: Xác nhận bắt đầu implement. Mở checklists/*.md: nếu còn item chưa tick [ ], quyết định 'proceed anyway' (duyệt) hay dừng chờ xử lý (từ chối).
   - `pr_verify` step: Mở PR từ nhánh làm việc vào prod. Chờ job production-ci (verify) xanh và reviewer GitHub duyệt; chủ dự án/maintainer quyết định merge. Duyệt step này khi PR đã đủ điều kiện merge/đã merge. Nếu verify lỗi do code/test/cấu hình: dừng run, sửa trên nhánh PR hiện có (quay lại implement thủ công, chạy converge nếu ảnh hưởng hành vi); lỗi runner tạm thời thì rerun job trên cùng commit. Bước deploy do GitHub Actions thực hiện, ngoài phạm vi workflow này.
6. Giới hạn & bảo vệ (guardrails)
   - thời gian tối đa: 21600s
   - chi phí tối đa: $40 (chỉ tính agent báo chi phí, vd. Claude)
   - số lần gọi AI tối đa: 80
   - agent step chỉ được ghi vào outputs của nó (kể cả body loop), specs/<feature-id>/, runs/<run-id>/; thêm: client/**, frontend/**, backend/**, docs/huong-dan-su-dung/**, .gitignore, .dockerignore; ghi ra ngoài -> dừng run
   - git: tạo branch autoflow/<run-id> và commit sau mỗi step pass (nếu là git repo)
```

## Giả định AI đã dùng

- Run được truyền feature_id (vd. 010-rebuild-web-pwa); toàn bộ artifact nằm ở specs/${feature_id}/ và agent không tự đánh số/tạo thư mục feature mới.
- Người đã đặt sẵn mô tả tính năng ở specs/${feature_id}/brief.md trước khi chạy (tên file brief.md là giả định của tôi).
- Các file .specify/memory/constitution.md và .specify/templates/{spec,plan,checklist,tasks}-template.md tồn tại như quy trình mô tả; tiêu đề mục trong template đúng như tên trong quy trình (Technical Context, Constitution Check, Phase 1, Dependencies) — nếu template dùng tiếng Việt thì phải sửa must_have_sections.
- Không gọi các script Python của Spec Kit (create_new_feature.py, setup_plan.py, setup_tasks.py, check_prerequisites.py); agent tự tạo file trực tiếp, vì tham số lệnh không có trong quy trình.
- Bước constitution bị bỏ (optional, chạy riêng); taskstoissues và deploy bị bỏ theo a13, a17, a18.
- Không tạo/chuyển nhánh feat/fix/ci (a5) trong workflow; guardrails.git_checkpoints sẽ tạo nhánh autoflow/<run-id> để rollback.
- Dùng agent claude làm việc, codex làm reviewer/analyze/converge/tick để có góc nhìn độc lập (khác a6 vốn dùng một agent cho cả lượt); fallback_agent là codex.
- defaults.review.block_on = high và block_on_questions = critical cho mọi gate ai_review (chặn chặt hơn mặc định critical); tiêu chí review-spec/review-plan là do tôi soạn vì quy trình chưa nêu.
- Specify không để marker NEEDS CLARIFICATION: điểm chưa rõ ghi thành '[GIẢ ĐỊNH CẦN XÁC NHẬN]' trong Assumptions để clarify xử lý, vì agent chạy không tương tác.
- Clarify: mỗi vòng loop xử lý tối đa một câu và dùng đáp án AI đề xuất, người duyệt một lần ở cuối; review-spec gộp vào gate của clarify_loop nên dùng chung giới hạn 5 vòng.
- Human step checklist_request tạo file checklist-request.md (runner coi file outputs của step human là do người tạo); checklist/<domain>.md ghi được vì nằm trong specs/<feature_id>/ nên chỉ khai index.md làm output.
- Thứ tự: plan (kèm review-plan) → checklist → tasks (checklist đặt trước tasks, dù quy trình cho phép sau tasks).
- analyze ghi analysis.md (quy trình gốc không ghi file) và dòng đầu 'CRITICAL_OPEN: N' để gate máy kiểm; max_iterations analyze = 2.
- Thư mục mã nguồn ghi được: client/, frontend/, backend/, docs/huong-dan-su-dung/, .gitignore, .dockerignore (lấy từ các lệnh/đường dẫn trong quy trình).
- Gate command chỉ gồm pnpm --dir backend typecheck và test:unit vì chúng cũng chạy trong CI verify cho mọi PR; lệnh Flutter/frontend/vitest db phụ thuộc thành phần bị ảnh hưởng nên để agent implement tự chạy và báo cáo.
- Guardrails tạm: max_ai_calls 80, max_cost_usd 40, max_duration_sec 21600 (6 giờ); timeout agent mặc định 900s, implement 3600s, plan/tasks 1800s; max_iterations: specify 3, clarify 5, plan 3, checklist 3, tasks 3, analyze 2, implement↔converge 3.
- Loop implement↔converge dùng convergence watch tasks.md với max_growth_pct 200 để dừng sớm khi tasks.md phình bất thường.

## Rủi ro

| Rủi ro | Cách giảm thiểu |
|--------|-----------------|
| Workflow không có rẽ nhánh/quay về bước khác: CRITICAL ở analyze, reviewer reject PR, verify lỗi ở pr_verify đều không tự quay về specify/plan/tasks/implement; reject chỉ làm lại chính step. | Message của human gate hướng dẫn người dừng run, sửa thủ công rồi chạy lại từ step tương ứng; gate máy (CRITICAL_OPEN) chặn implement khi còn CRITICAL. |
| Các bước optional/decision (constitution, checklist, clarify, analyze) bị chuyển thành step luôn chạy hoặc bỏ qua, tăng chi phí hoặc bỏ mất tùy chọn. | checklist_request cho người ghi 'Không cần'; clarify cho phép không đổi file (allow_unchanged); constitution chạy riêng khi cần. |
| AI tự duyệt AI (review-spec, review-plan, tick checklist) có thể bỏ sót lỗi; tiêu chí do tôi soạn chứ không có trong tài liệu. | Dùng codex làm reviewer độc lập, block_on high, câu hỏi critical chuyển cho người; có human gate ở cuối clarify_loop và analyze; người soát lại prompt review_*.md. |
| Clarify dùng đáp án đề xuất của AI thay vì người trả lời từng câu nên có thể chọn sai hướng sản phẩm. | Người duyệt/sửa spec.md ở gate human cuối clarify_loop; từ chối kèm nhận xét để làm lại. |
| Review-spec reject sẽ chạy lại clarify (không quay về specify) nên lỗi phạm vi lớn khó sửa trong vòng này. | clarify được phép sửa spec.md; lỗi lớn thì escalate_human khi hết 5 vòng và chạy lại từ specify. |
| Converge/implement ghi mã trong allowed_paths chung; converge (reviewer) có thể vô tình sửa code mà guardrail không chặn. | Prompt cấm rõ; git_checkpoints giúp xem diff/rollback; người soát diff trước khi mở PR. |
| Chi phí và thời gian của implement_loop lớn (tối đa 3 vòng × 2 agent + gate command backend). | Trần max_ai_calls/max_cost_usd/max_duration_sec, convergence watch, on_exceed escalate_human. |
| Gate command backend có thể fail do môi trường máy chạy (pnpm, Node, CSDL) chứ không do code, làm loop tốn vòng. | Chạy thử hai lệnh trên máy chạy autoflow trước; xác nhận có cần thêm gate frontend/flutter/vitest db. |
| Marker/tiêu đề template (Technical Context, Phase 1, Dependencies) lệch với template thực tế sẽ làm gate file fail liên tục. | Đối chiếu tiêu đề trong .specify/templates trước khi duyệt và sửa must_have_sections. |
| Nhánh git do autoflow tạo (autoflow/<run-id>) khác quy ước feat/fix/ci (a5) dùng cho PR. | Người đổi tên/tạo nhánh phù hợp ở bước pr_verify, hoặc tắt git_checkpoints nếu muốn tự quản. |
| Hết 3 vòng converge mà còn việc hoặc requirements.md còn tồn đọng thì run dừng chờ người (escalate_human), tương đương 'chờ chủ dự án'. | Giữ nguyên task đã thêm; người quyết định tiếp tục hoặc xử lý thủ công rồi resume. |

## Câu hỏi cần bạn quyết trước khi duyệt

- q1: Tiêu chí duyệt của AI reviewer ở review-spec là gì, giới hạn reject→sửa→duyệt lại là bao nhiêu, và khi cần sửa thì quay về specify hay clarify? (tạm: gộp vào clarify_loop, tối đa 5 vòng, tiêu chí tự soạn).
- q2: Tiêu chí của review-plan, thứ tự so với checklist (tạm: ngay sau plan, trước checklist) và giới hạn số lần sửa plan? (tạm: 3).
- q3: Rulesets/Branches của prod: số lượt duyệt tối thiểu, reviewer, required status checks; ai mở/duyệt/merge PR; reject PR thì quay lại bước nào? (hiện chỉ là một human step).
- Có xác nhận brief.md là cách đưa mô tả tính năng vào, và feature_id (vd. 010-rebuild-web-pwa) do người đặt khi chạy không?
- Có muốn thêm gate command cho frontend (typecheck/build/test:e2e), Flutter (analyze/test) và `vitest run --project db` không, và chúng chạy bắt buộc cho mọi feature hay chỉ khi thành phần bị ảnh hưởng?
- Danh sách thư mục mã nguồn ghi được (client/, frontend/, backend/, docs/huong-dan-su-dung/, .gitignore, .dockerignore) đã đủ chưa? Quy trình content/ (G0/G1) có cần đưa vào workflow không?
- Có chấp nhận bỏ step constitution (chạy riêng) và để người luôn xác nhận checklist ở implement_go (kể cả khi tick đủ) không?
- Người duyệt cụ thể của các human gate (spec, analyze, implement_go, pr_verify, escalate) là ai — chủ dự án hay người phụ trách feature?
- Trần guardrails (80 lần gọi AI, 40 USD, 6 giờ) và số vòng lặp đã phù hợp chưa? Có chấp nhận dùng codex cho reviewer/converge thay vì một agent cho cả lượt (a6)?
- Tiêu đề mục trong các template Spec Kit của dự án là tiếng Anh hay tiếng Việt (ảnh hưởng must_have_sections của plan/tasks)?

## Cảnh báo của bộ kiểm tra

- workflow.yaml:44: steps[0].body[0].outputs: output 'specs/${feature_id}/spec.md' cũng được ghi bởi step 'specify_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:44: steps[0].body[0].outputs: output 'specs/${feature_id}/checklists/requirements.md' cũng được ghi bởi step 'specify_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:64: steps[1].outputs: output 'specs/${feature_id}/spec.md' cũng được ghi bởi step 'specify_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:64: steps[1].outputs: output 'specs/${feature_id}/checklists/requirements.md' cũng được ghi bởi step 'specify_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:76: steps[1].body[0].outputs: output 'specs/${feature_id}/spec.md' cũng được ghi bởi step 'specify_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:76: steps[1].body[0].outputs: output 'specs/${feature_id}/checklists/requirements.md' cũng được ghi bởi step 'specify_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:141: steps[4].body[0].outputs: output 'specs/${feature_id}/checklists/index.md' cũng được ghi bởi step 'checklist_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:151: steps[4].body[1].outputs: output 'specs/${feature_id}/checklists/index.md' cũng được ghi bởi step 'checklist_loop' (step sau ghi đè kết quả step trước)
- workflow.yaml:227: steps[8].outputs: output 'specs/${feature_id}/tasks.md' cũng được ghi bởi step 'tasks' (step sau ghi đè kết quả step trước)
- workflow.yaml:244: steps[8].body[0].outputs: output 'specs/${feature_id}/tasks.md' cũng được ghi bởi step 'tasks' (step sau ghi đè kết quả step trước)
- workflow.yaml:259: steps[8].body[1].outputs: output 'specs/${feature_id}/tasks.md' cũng được ghi bởi step 'tasks' (step sau ghi đè kết quả step trước)
- workflow.yaml:259: steps[8].body[1].outputs: output 'specs/${feature_id}/converge-report.md' cũng được ghi bởi step 'implement_loop' (step sau ghi đè kết quả step trước)

## Prompt của các step

- đã ghi: `.autoflow/prompts/steps/specify.md`
- đã ghi: `.autoflow/prompts/steps/clarify.md`
- đã ghi: `.autoflow/prompts/steps/review_spec.md`
- đã ghi: `.autoflow/prompts/steps/plan.md`
- đã ghi: `.autoflow/prompts/steps/review_plan.md`
- đã ghi: `.autoflow/prompts/steps/checklist_generate.md`
- đã ghi: `.autoflow/prompts/steps/checklist_tick.md`
- đã ghi: `.autoflow/prompts/steps/review_checklist.md`
- đã ghi: `.autoflow/prompts/steps/tasks.md`
- đã ghi: `.autoflow/prompts/steps/review_tasks.md`
- đã ghi: `.autoflow/prompts/steps/analyze.md`
- đã ghi: `.autoflow/prompts/steps/implement.md`
- đã ghi: `.autoflow/prompts/steps/converge.md`

Đọc và chỉnh các prompt này: chúng quyết định chất lượng của từng step.
