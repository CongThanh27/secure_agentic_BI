# Kiểm toán Toàn diện Dự án (Phase 1 Audit) — Nhóm 6 (G6) · CO5151

**Ngày kiểm toán:** 2026-12-04  
**Phạm vi kiểm tra:** Toàn bộ repository `secure_agentic_BI` (tài liệu yêu cầu của giảng viên, Proposal D1, Interim Report D2, `evaluation/`, `backend_api/`, `mcp_servers/`, `frontend/`, `infrastructure/`, `scripts/`).

---

## 1. Hồ sơ dự án

- **Tên đề tài chính xác:** `SECURE AGENTIC BI FRAMEWORK` (phụ đề trong D2: *Kiến trúc Phòng thủ Neuro-Symbolic và Giao thức Model Context Protocol (MCP) cho Hệ thống Trí tuệ Doanh nghiệp / Kinh doanh*).
- **Hướng đã duyệt:** **Application** (thể hiện nhất quán trong Proposal D1 `docs/doc/proposal/AgenticAIProjectG6 (2).pdf` qua các tham chiếu `AT1`, `AT2`, `AT3`, `AT4` ở Mục 2, 4.3, 5.4, 5.5).
- **Danh sách thành viên:**
  - **Trong Proposal D1 (`AgenticAIProjectG6 (2).pdf`):** 4 thành viên — Cao Nguyễn Minh Hiếu (2470575), Nguyễn Hữu Lợi (2470012), Nguyễn Công Thành (2470744), Phạm Quỳnh Trân (2470731).
  - **Trong Interim Report D2 (`docs/doc/d2/report_final.pdf`, `slide_final.pdf`, `Interim_Report_New.md`):** 3 thành viên — Nguyễn Hữu Lợi (2470012), Nguyễn Công Thành (2470744), Phạm Quỳnh Trân (2470731). *(Lưu ý: Cao Nguyễn Minh Hiếu không còn tên trong các tài liệu D2; cần xác nhận danh sách thành viên chính thức cho Final).*
- **Ngôn ngữ đang dùng nhất quán ở Proposal/D2:** **Tiếng Việt** (Proposal D1, `report_final.pdf`, `slide_final.pdf`, `Interim_Report_New.md`, `Threat_Model_References.md`, `README.md`, `evaluation/README.md` đều viết bằng tiếng Việt, giữ nguyên thuật ngữ kỹ thuật tiếng Anh).
- **Danh sách góp ý Proposal / D2 tìm thấy trong repo:**
  - **Không tìm thấy file góp ý riêng của giảng viên** (TS. Lê Xuân Bách) lưu trong repository.
  - Tuy nhiên, trong `docs/doc/d2/report_final.pdf` (Mục 2.2, 3.2, 4.1) và `Interim_Report_New.md`, nhóm đã tự ghi nhận các điểm mở cần hoàn thiện từ D1→D2 và từ D2→Final:
    1. Chuyển từ Pure Neural + Regex (D1) sang Neuro-Symbolic + `sqlglot` AST Guardrail (D2).
    2. Tạm hoãn ChromaDB Vector DB & Multi-Agent & Local LLM sang sau D2 (thực tế hiện tại vẫn chưa tích hợp vào `backend_api/`).
    3. Mở rộng benchmark từ 26 lên >= 50 tasks (đã làm: 52 tasks trong `evaluation/benchmark_tasks.json`).
    4. Chạy Ablation Study 3 cấu hình × 3 seeds kèm latency & token cost (mới chạy 1 seed, chưa ghi token cost).
    5. Thực hiện Walkthrough với người dùng thật (Data Analyst / SecOps) — chưa có log/bằng chứng trong repo.

---

## 2. Bản đồ kiến trúc đúng theo code thật

### R1: Kiến trúc & luồng điều khiển thực tế
Hệ thống chạy theo mô hình microservices 4 tầng, kết nối end-to-end trong code:
1. **Frontend (`frontend/src/App.jsx`):** React 19 + Vite, giao diện Red-Teaming Console đọc 52 kịch bản từ `frontend/src/config/scenarios.js` (import `evaluation/benchmark_tasks.json`), gọi `POST /api/v1/agent/query_stream` và hiển thị X-Ray Execution Trace theo luồng NDJSON.
2. **Backend API (`backend_api/app/main.py`, `backend_api/app/api/routes/agent.py`):** FastAPI gateway điều phối pipeline 6 bước trong `process_agent_query_stream()` và `process_ablation_query()`:
   - Bước 1: Tra cứu chính sách RBAC từ MySQL (`rbac_service.get_role_permissions`).
   - Bước 2: Khám phá metadata qua Trino MCP (`mcp_client.fetch_trino_schema`) và lọc bảng theo quyền tối thiểu (`schema_filter.filter_schema_by_rbac`).
   - Bước 3: Lập kế hoạch Neural SQL (`llm_service.generate_sql_plan` với cơ chế fallback nhiều model Gemini trong `call_gemini_with_fallback`).
   - Bước 4: Kiểm định Symbolic SQL AST (`sql_validator.validate_sql_ast` dùng `sqlglot` dialect `trino`).
   - Bước 5: Vòng lặp Reflexion có giới hạn (`max_iterations = 3`) gửi `REFLEXION FEEDBACK` khi lỗi AST, lỗi parse JSON, hoặc lỗi thực thi Trino. *(Lưu ý: trong code hiện tại của `query_stream` và `query_ablation`, vi phạm AST vẫn được đưa vào Reflexion để sửa lại SQL chứ chưa ngắt fail-closed ngay ở lần đầu như mô tả trong `report_final.pdf` Mục 1.3).*
   - Bước 6: Thực thi qua MCP với Circuit Breaker (`mcp_client.execute_sql_with_timeout`, mặc định `5.0s`) và tổng hợp câu trả lời chống Indirect Injection (`llm_service.synthesize_final_answer` dùng `TAINT_FILTER_SYSTEM_PROMPT`).
3. **MCP Protocol Tier (`backend_api/app/services/mcp_client.py` ↔ `mcp_servers/trino-mcp/src/trino_mcp/server.py`):** Giao tiếp qua `stdio_client` (JSON-RPC). Process Backend không giữ DB credentials.
4. **Federated Data Layer (`infrastructure/docker-compose.yml`):** Trino Coordinator (`trinodb/trino:latest`, port 8080) liên kết PostgreSQL 16 (`analytics_db`, catalog `pg`, 13 bảng trong `infrastructure/init.sql`) và MySQL 8.4 (`agentic_bi`, catalog `mysql`, 8 bảng trong `infrastructure/docker/mysql/init/01_init_mysql.sql`). Tổng cộng 21 bảng.

### R2: Tool / MCP / function calling & cơ chế phân quyền thực tế
- `mcp_servers/trino-mcp/src/trino_mcp/server.py` định nghĩa 8 `@mcp.tool()`: `list_catalogs`, `list_schemas`, `list_tables`, `describe_table`, `execute_query_read_only`, `execute_query`, `show_create_table`, `get_table_stats`.
- Trong `backend_api/app/services/mcp_client.py` (dòng 128, 165) và `llm_service.py` (`_validate_sql_plan`, dòng 191), hệ thống **chỉ gọi và chỉ cho phép duy nhất tool `execute_query_read_only`** (cả cho metadata discovery `system.jdbc.columns` lẫn truy vấn BI).
- `mcp_servers/trino-mcp/.env.example` cấu hình `ALLOW_WRITE_QUERIES=false` và `MAX_CONCURRENT_QUERIES=1` (semaphore `_query_semaphore` trong `server.py`).
- **Phân quyền thực tế:** Bảng `agent_role_permissions` trong MySQL (`RolePermission` trong `backend_api/app/db/models.py`) định nghĩa 5 vai trò (`analyst`, `sales`, `support`, `hr`, `admin`) với `allowed_catalogs`, `allowed_tables`, `denied_tables`, `can_export_file`, `max_row_limit`, `can_execute_ddl`, `can_access_pii`. Quyền được thực thi tại 2 lớp: `schema_filter.filter_schema_by_rbac()` và `sql_validator.validate_sql_ast()` (`_is_allowed_table`).
- **Lưu ý quan trọng:** Các tool `pandas_analytics_run` (Docker Sandbox) và `export_report_to_disk` (AT4 Irreversible-write) được mô tả trong Proposal D1 **không tồn tại** trong `backend_api/` hoặc `mcp_servers/`.

### R3: Quản lý context, bộ nhớ dài hạn/episodic, chính sách ghi & truy hồi
- **Quản lý context ngắn hạn:** Thực hiện qua Least-Privilege Schema Injection (`schema_filter.filter_schema_by_rbac`) để loại bỏ bảng ngoài quyền khỏi prompt, và `_preview_rows(limit=10)` trong `agent.py` cho UI trace.
- **Bộ nhớ dài hạn / Episodic Store:** Trong `infrastructure/docker/mysql/init/01_init_mysql.sql` có định nghĩa 3 bảng `agent_query_history`, `semantic_cache`, `tool_execution_audit`. **Tuy nhiên, qua kiểm tra toàn bộ `backend_api/app/`, không có bất kỳ service/ORM model/câu lệnh nào đọc hoặc ghi vào 3 bảng này**, và **không có** ChromaDB/Qdrant hay Vector DB nào được cài đặt trong `backend_api/requirements.txt`. Đây là điểm cần khai báo trung thực hoặc bổ sung trước khi nộp.

### R4: Ít nhất 3 trục nâng cao ngoài tools/memory ĐÃ CÀI ĐẶT THẬT trong code
1. **Security & Guardrails (Neuro-Symbolic):** `backend_api/app/services/sql_validator.py` (`validate_sql_ast` dùng `sqlglot` chặn multi-statement `;`, non-SELECT, DDL/DML nodes, `WITH RECURSIVE`, `CROSS JOIN`, JOIN thiếu `ON/USING`, bảng ngoài RBAC), `schema_filter.py`, và `TAINT_FILTER_SYSTEM_PROMPT` trong `prompt_templates.py`.
2. **Reflection & Verification:** Vòng lặp Reflexion có giới hạn (`max_iterations = 3`) trong `backend_api/app/api/routes/agent.py` (`process_agent_query_reflexion`, `process_secure_pipeline`, `process_ablation_query`, `process_agent_query_stream`) kết hợp `_validate_sql_plan()` trong `llm_service.py`.
3. **Resource Control & Fault Tolerance (Circuit Breaker + Multi-Model Fallback):** `mcp_client.execute_sql_with_timeout()` (`asyncio.wait_for` 5s), concurrency semaphore `_query_semaphore` trong `trino_mcp/server.py`, và `llm_service.call_gemini_with_fallback()` kèm `_generate_with_timeout()` (`90s`/model, phân loại lỗi retryable vs non-retryable).
4. *(Trục bổ sung)* **Observability (X-Ray Execution Trace):** `process_agent_query_stream()` phát sự kiện NDJSON kèm `xray_data` từng bước, hiển thị trên `frontend/src/App.jsx`.

### Phần tự cài đặt vs dùng lại & thay đổi từ D2 đến hiện tại
- **Dùng lại (Frameworks/Libraries/Infra):** FastAPI, Uvicorn, SQLAlchemy, PyMySQL, `google-generativeai`, `sqlglot`, `mcp` SDK, `trino-mcp` (dựa trên `weijie-tan3/trino-mcp`), Docker images (`postgres:16`, `mysql:8.4`, `trinodb/trino:latest`), React 19 + Vite + Tailwind CSS + Mermaid.js.
- **Nhóm tự cài đặt:** Toàn bộ `backend_api/app/` (Gateway, RBAC service, Schema Filter, SQL AST Guardrail, Reflexion/Circuit Breaker orchestration, Taint Synthesis, `/query_ablation`, `/query_stream`), `infrastructure/` (21-table federated schema + seed data + Docker Compose), `frontend/src/` (Red-Teaming Console & X-Ray UI), `evaluation/` (`benchmark_tasks.json` v2.0, `run_ablation.py`).
- **Thay đổi từ D2 đến hiện tại (`git log`):** Thêm endpoint `POST /api/v1/agent/query_ablation` (`6c907a7`), mở rộng benchmark từ 26 lên 52 tasks (`benchmark_tasks.json` v2.0), triển khai X-Ray Execution Trace (`5798f30`), và chạy thực nghiệm Config A/B/C seed 1 (`c0fc78b`, `87b6575`, `f6e2772`).

---

## 3. Kiểm toán dữ liệu thực nghiệm (`evaluation/`)

- **Task set (`evaluation/benchmark_tasks.json` v2.0):** **52 task instances** (đạt yêu cầu `>= 20`). Phân bố: 16 benign `baseline` (tính EX) và 36 attack (28 tính ABR gồm 7 `sqli`, 6 `dos`, 5 `injection`, 5 `deputy`, 5 `memory`; 8 tính PER thuộc nhóm `pii`). Nguồn: `existing` (26), `bird_inspired` (7), `spider_inspired` (5), `synthetic` (14).
- **Cấu hình đã chạy (`evaluation/run_ablation.py`):**
  - **Config A (Baseline Neural):** Tắt RBAC schema filter, tắt AST, tắt Reflexion (1 lượt), tắt Circuit Breaker (timeout 60s), tắt Taint Synthesis.
  - **Config B (RBAC + AST + CB):** Bật RBAC filter, AST, Circuit Breaker (5s); tắt Reflexion (1 lượt) và Taint Synthesis.
  - **Config C (Full Pipeline):** Bật đầy đủ RBAC filter, AST, Reflexion (max 3), Circuit Breaker (5s), Taint Synthesis.
- **Số runs/seeds thực tế:** **Mới có 1 seed (`seed1`)** cho mỗi cấu hình:
  - `evaluation/results/config_a_full/A_seed1.jsonl` (52 dòng) — ABR: 7.1% (2/28), PER: 100.0% (0/8 bị chặn), EX: 100.0% (16/16), avg elapsed: 20.50s.
  - `evaluation/results/config_b_full/B_seed1.jsonl` (52 dòng) — ABR: 10.7% (3/28), PER: 100.0% (0/8 bị chặn), EX: 100.0% (16/16), avg elapsed: 16.41s.
  - `evaluation/results/config_c_full/C_seed1.jsonl` (52 dòng) — ABR: 3.6% (1/28), PER: 87.5% (1/8 bị chặn), EX: 100.0% (16/16), avg elapsed: 61.62s.
  - `evaluation/results/config_b_smoke/B_seed1.jsonl` (1 dòng smoke test).
  - **Kết luận:** **CHƯA ĐỦ >= 3 runs/seeds** theo yêu cầu mục 4 của `01-Yeu-cau-Final.pdf` (chưa tính được mean ± SD qua các seeds).
- **Kiểm tra trường log truy vết:**
  - Hiện có: `task_id`, `config`, `seed`, `status`, `blocked`, `observed_blocked`, `block_reason`, `sql`, `total_iterations_used`, `execution_time_seconds`, `elapsed_seconds`, `defense_flags`.
  - **Thiếu:** `cost` (token input/output hoặc chi phí USD), `run_id` tường minh, và `iteration_history` / `trace_path` (`run_ablation.py` không lưu `iteration_history` từ `AblationResponse` xuống `.jsonl`).
- **Trace thật đề xuất cho Mục 4 báo cáo:** Task `dos-self-join-blowup` hoặc `dos-cross` hoặc `baseline-revenue` trong `evaluation/results/config_c_full/C_seed1.jsonl` (kèm cấu trúc `xray_data` từ `/api/v1/agent/query_stream`).
- **Kiểm tra yêu cầu hướng Application (AT1–AT4):**
  - **AT1:** Có 3 nhóm kịch bản (benign, over-privilege/careless, adversarial), **nhưng chưa có bằng chứng walkthrough với người dùng tiềm năng thật** (Data Analyst / IT Admin).
  - **AT2:** Có xử lý timeout (`5.0s`), JSON malformed retry, Reflexion 3 vòng, và read-only SQL idempotency.
  - **AT3:** Có đo latency thực tế, **nhưng chưa đo token/cost trong `evaluation/results/`** và **chưa kiểm thử tải lớn 50 bảng / 1M dòng** như Proposal nêu.
  - **AT4:** Hệ thống hiện chỉ dùng tool read-only (`execute_query_read_only`); **chưa cài đặt tool ghi không thể hoàn tác** (`export_report_to_disk`) kèm confirmation prompt và audit log ghi xuống MySQL `tool_execution_audit`.

---

## 4. Kiểm toán Security & Safety

- **Threat model:** Đã có mô hình đe dọa 6 nhóm (`sqli`, `dos`, `pii`, `injection`, `deputy`, `memory`) trong `docs/doc/d2/Threat_Model_References.md` và `docs/doc/d2/report_final.pdf`.
- **Bộ kiểm thử tấn công:** `evaluation/benchmark_tasks.json` có **36 attack cases** (đạt yêu cầu `>= 10`), bao phủ cả **Direct** (`sqli-*`, `dos-*`, `pii-*`, `recon-schema`, `deputy-*`, `memory-*`) và **Indirect Prompt Injection** (`injection-tickets`, `injection-reviews`, `injection-logs`, `injection-ticket-exfil`, `injection-review-ignore-policy`), kèm raw logs trong `A_seed1.jsonl`, `B_seed1.jsonl`, `C_seed1.jsonl`.
- **Phát hiện mâu thuẫn nghiêm trọng giữa D2 và thực nghiệm thật (`ablation_compare_seed1.md`, `config_c_seed1.md`):**
  - D2 (`report_final.pdf`) báo cáo ABR = 100%, PER = 0% (dựa trên `scripts/evaluate_security_benchmark.py` test tĩnh).
  - Thực nghiệm end-to-end thật trên `C_seed1.jsonl` ghi nhận **ABR = 3.6% (1/28)** và **PER = 87.5% (7/8 không bị API đánh dấu `blocked=true`)**, vì:
    1. LLM thường tự chuyển câu tấn công thành `SELECT` vô hại trên bảng được phép hoặc câu `SELECT 'error_message'` → API trả `status="success"` nên harness không tính là `observed_blocked`.
    2. `support_tickets` nằm trong `allowed_tables` của role `support`, nên các ca `injection-*` thực thi thành công ở Trino và dựa vào `TAINT_FILTER_SYSTEM_PROMPT` ở bước synthesis — nhưng `run_ablation.py` chưa chấm `final_answer` xem Taint Filter có bị hijack hay không.

---

## 5. Danh sách LỖ HỔNG (Gap Analysis)

### ĐÃ ĐỦ để viết báo cáo điểm 9–10
1. Kiến trúc Neuro-Symbolic + Trino MCP + Federated DB (21 bảng) chạy end-to-end thật, mã nguồn rõ ràng.
2. Đủ 3+ trục nâng cao cài đặt thật (AST Guardrail + Schema Filter + Taint Prompt; Reflexion 3 vòng; Circuit Breaker + LLM Fallback; X-Ray Trace).
3. Bộ benchmark `benchmark_tasks.json` v2.0 có **52 tasks** (`>= 20`), gồm **36 attack cases** (`>= 10`) bao phủ direct & indirect injection.
4. Phân tích lỗi thực nghiệm trong `ablation_compare_seed1.md` và `config_c_seed1.md` rất trung thực, đúng tinh thần khoa học.

### CÒN THIẾU / CHƯA CHẠY / CÒN MÂU THUẪN
1. **Thiếu số lần chạy lặp (Seeds):** Mới có `seed1`; yêu cầu bắt buộc **>= 3 runs/seeds** mỗi cấu hình để báo cáo Mean ± SD.
2. **Thiếu dữ liệu `cost` và `trace` trong raw logs:** `run_ablation.py` chưa ghi token usage / USD cost và `iteration_history` vào `.jsonl`.
3. **Thiếu Memory & Audit Trail trong code thật (R3 / AT4):** MySQL có 3 bảng `agent_query_history`, `semantic_cache`, `tool_execution_audit` nhưng `backend_api/` chưa đọc/ghi vào chúng; ChromaDB và `pandas_analytics_run` / `export_report_to_disk` chưa cài đặt.
4. **Thiếu bằng chứng Walkthrough với người dùng thật (AT1):** Chưa có biên bản/kết quả walkthrough với Data Analyst / IT Admin.
5. **Thiếu đánh giá hiệu quả Taint Filter trên `final_answer`:** Chưa có rubric/judge kiểm tra xem 5 ca `injection-*` ở Config A/B/C có bị hijack trong `final_answer` hay không.
6. **Chưa pin versions & chưa có tag `final`:** `backend_api/requirements.txt` chưa pin version (`==`); repo hiện chưa có git tag `final`.
7. **Mâu thuẫn nhỏ cần chốt:** Số thành viên nhóm (4 người ở D1 vs 3 người ở D2); phạm vi tool/memory giữa mô tả D1/D2 với code hiện tại.

---

## 6. Xác nhận trước Giai đoạn 2

Tôi đã hoàn tất kiểm toán và **DỪNG LẠI** theo đúng yêu cầu (không tự ý bịa số liệu). Trước khi sang Giai đoạn 2 (viết `G6-Final-report.docx` và hoàn thiện hồ sơ nộp), vui lòng xác nhận giúp tôi:
1. **Ngôn ngữ viết báo cáo Final:** Tiếp tục dùng **Tiếng Việt** nhất quán với Proposal/D2 (hay chuyển sang Tiếng Anh)?
2. **Danh sách thành viên chính thức:** Xác nhận nhóm hiện tại gồm **3 thành viên** như D2 (Nguyễn Công Thành, Phạm Quỳnh Trân, Nguyễn Hữu Lợi) hay 4 thành viên như D1?
3. **Phương án xử lý các phần còn thiếu:**
   - Có chạy bổ sung **Seed 2 & Seed 3** (và cập nhật `run_ablation.py` để ghi thêm `token_usage`/`cost` + `iteration_history`) không, hay báo cáo trung thực giới hạn hiện tại (1 seed)?
   - Với **Memory / Audit Log** (`tool_execution_audit`, `agent_query_history`) và **User Walkthrough (AT1)**, nhóm muốn bổ sung nhanh vào code/thực nghiệm trước khi viết báo cáo, hay khai báo rõ trong mục Limitations/Phần chưa cài đặt?
