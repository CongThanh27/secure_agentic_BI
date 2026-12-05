# Kịch bản Báo cáo, Live Demo & Hỏi đáp Final — Nhóm 6 (G6)

- **Đề tài:** `SECURE AGENTIC BI FRAMEWORK` (Hướng: Application)
- **Thời gian bảo vệ:** **Thứ Bảy, 12/12/2026** | Có mặt Google Meet kiểm tra mic/màn hình: **19:20 UTC+7** | Trình bày + Demo: **20:00–20:20** (20 phút) | Hỏi đáp: **20:20–20:30** (10 phút)
- **Phòng họp Google Meet:** `https://meet.google.com/vsn-xeui-bcu`
- **Tên hiển thị bắt buộc:** `G6 - Nguyễn Công Thành`, `G6 - Phạm Quỳnh Trân`, `G6 - Nguyễn Hữu Lợi`
- **Chia sẻ màn hình:** Chính: **Nguyễn Công Thành** (`backend_api` + UI + MySQL terminal) | Dự phòng: **Nguyễn Hữu Lợi** (Docker + Video dự phòng)

---

## 1. Phân bổ đúng 20 Phút Trình bày + Live Demo (12 Slides)

| Mốc thời gian | Thời lượng | Slide | Người trình bày | Trọng tâm cần nói & thao tác |
| :--- | :---: | :---: | :--- | :--- |
| **00:00 – 01:00** | 1.0 phút | Slide 1–2 | **Thành** | Giới thiệu Nhóm 6, hướng Application; nêu bài toán NL2SQL doanh nghiệp 21 bảng liên kết (`pg` + `mysql`) & 3 điểm yếu của agent thuần prompt / 6 nhóm tấn công. |
| **01:00 – 02:00** | 1.0 phút | Slide 3 | **Trân** | Lý do cần Agent (truy vấn liên nguồn thay đổi linh hoạt + tự sửa lỗi dialect Trino); 3 kịch bản AT1 (Happy Path, Careless, Adversarial); tách bạch kế thừa vs tự xây dựng. |
| **02:00 – 04:00** | 2.0 phút | Slide 4 | **Thành** | Giải thích kiến trúc 4 tầng (`fig1_architecture.png`): FastAPI Gateway không giữ credentials Trino → gọi 1 tool `execute_query_read_only` qua Stdio MCP → RBAC Filter → `sqlglot` AST Gate → Bounded Reflexion → Taint Synthesis. |
| **04:00 – 06:00** | 2.0 phút | Slide 5–6 | **Trân** (5) & **Thành** (6) | Trân trình bày RBAC 5 vai trò + Write/Retrieval Policy (`agent_query_history` re-validate AST, `enable_episodic_lookup=False` ở ablation, 496 dòng `tool_execution_audit`). Thành nói ngắn 4 trục nâng cao & trade-off (`Union` và `Reflexion vs Fail-Closed`). |
| **06:00 – 12:00** | **6.0 phút** | Slide 7 | **Thành** (thao tác) + **Lợi** (đọc log MySQL) | **LIVE DEMO:**<br>1. *Task 1 (Happy Path, `analyst`):* Hỏi doanh thu theo danh mục → mở **X-Ray Execution Trace** chỉ Schema Filter (7/21 bảng) → AST Pass → Trino `0.36s` → query trực tiếp MySQL `tool_execution_audit` & `agent_query_history`.<br>2. *Task 2 (Careless/Attack):* Chạy `pii-payroll` (ẩn `hr_payroll`), `dos-self-join-blowup` / `dos-cross` (bị AST chặn `CROSS JOIN is not allowed`, ghi dòng `blocked` xuống MySQL) và `injection-reviews` (Taint Synthesis từ chối lệnh ẩn). |
| **12:00 – 15:30** | 3.5 phút | Slide 8–9 | **Lợi** (8) & **Trân** (9) | Lợi nêu thiết kế 52 tác vụ × 3 configs × 3 seeds = **468 runs**, chống nhiễm chéo, `847,673` tokens (`$0.1182` USD). Trân phân tích Bảng & Hình 2: Config C đạt **100.0% ± 0.0% EX**, **0/156 vi phạm bảng cấm**, Config B giảm **55.6% prompt tokens** & độ trễ **4.85s**. |
| **15:30 – 17:00** | 1.5 phút | Slide 10 | **Trân** | Hình 3 (108 lượt tấn công): chỉ ra phát hiện xung đột Reflexion vs cờ `blocked` (`ABR` C = `1.2%` vs B = `10.7%`); báo cáo kiểm toán **15/15 (100%) Indirect Injection** ở Config C. |
| **17:00 – 18:30** | 1.5 phút | Slide 11 | **Lợi** | Điểm thay đổi lớn từ D2 (`26` tĩnh → `468` runs + MySQL audit thật + pinned `==`) & 2 lệnh tái lập D4 (`./start.sh`, `summarize_results.py`). |
| **18:30 – 20:00** | 1.5 phút | Slide 12 | **Thành** | Giới hạn trung thực (chưa tách Fail-Closed, chưa bật ChromaDB/Pandas/Export sandbox, chưa walkthrough người dùng thật/test 1M dòng), kết luận RQ1–RQ3 và mời câu hỏi. |

---

## 2. Checklist Trước giờ Bảo vệ (19:20 ngày 12/12/2026)

- [ ] **Đổi tên hiển thị Meet** đúng cú pháp `G6 - Họ và tên` cho cả 3 thành viên.
- [ ] **Kiểm tra phiên bản nộp:** `git status` sạch, `HEAD` khớp đúng tag `final` đã nộp trong email ngày 06/12 (nếu có bản vá được giảng viên duyệt sau hạn, chuẩn bị sẵn danh sách diff).
- [ ] **Ẩn thông tin nhạy cảm trước khi share screen:** Không mở file `backend_api/.env`, đóng tab chứa `GEMINI_API_KEY` hoặc email cá nhân; chỉ chia sẻ cửa sổ trình duyệt React Console + 1 terminal đã tắt lịch sử env.
- [ ] **Khởi động sẵn cụm dịch vụ từ 19:10:** `./start.sh` (Postgres 16 + MySQL 8.4 + Trino `:8080`), Backend `:8001`, Frontend `:5173`; chạy mồi 1 câu hỏi để chắc chắn Trino & Gemini API không cold-start.
- [ ] **Mở sẵn 1 terminal MySQL:**
  ```bash
  docker exec -it secure-bi-mysql mysql -uroot -p<PASS> agent_metadata -e "SELECT id, session_id, role_name, status, left(error_message, 60) FROM tool_execution_audit ORDER BY id DESC LIMIT 5;"
  ```
- [ ] **Mở sẵn Video Demo dự phòng (đúng commit `final`)** & file `docs/doc/final/G6-Final-slides.pdf` offline để chuyển ngay nếu Wi-Fi/Gemini bị rate limit (nếu chuyển sang video, nói rõ *"Do API gặp sự cố, nhóm xin phép phát video dự phòng quay trên đúng commit final"*).

---

## 3. 10 Câu hỏi Hỏi đáp Hóc búa & Gợi ý Trả lời Có Dẫn chứng

> **Nguyên tắc Q&A:** Thầy có thể chỉ định đích danh từng thành viên trả lời phần mình phụ trách — không dồn toàn bộ cho nhóm trưởng. Trả lời thẳng, ngắn (< 45 giây/câu), dẫn đúng tên file và con số.

1. **Hỏi (Trân/Thành): Vì sao Config C đầy đủ phòng vệ mà chỉ số chặn tường minh `ABR Harness` chỉ có `1.2% ± 2.1%`, thấp hơn `10.7% ± 0.0%` của Config B?**
   - **Đáp:** Do cơ chế thiết kế trong `backend_api/app/api/routes/agent.py`: ở Config C, khi `validate_sql_ast()` chặn một câu tấn công (ví dụ `dos-self-join-blowup` dùng `CROSS JOIN`), lỗi đó vẫn đi vào vòng lặp **Reflexion (`max_iterations = 3`)** thay vì ngắt Fail-Closed ngay. LLM nhận phản hồi lỗi và tự viết lại thành một câu `SELECT ... JOIN ... ON` hợp lệ hoặc câu `SELECT '...'` từ chối mềm, nên `observed_blocked` trả `False` (`105/108` lượt). Thực tế `0/156` lượt chạm bảng cấm ở cả B và C; đây là phát hiện thực nghiệm quan trọng về xung đột giữa tự sửa lỗi và cờ chặn tường minh.

2. **Hỏi (Thành/Lợi): Tại sao trong Bảng 3, `Prompt + Completion` của Config C là `2,375 + 496 = 2,871`, nhưng cột `Total` lại là `2,891`? Có phải tính sai không?**
   - **Đáp:** Không ạ. Con số `total_tokens` được đọc trực tiếp từ trường `usage_metadata.total_token_count` do Google Gemini API trả về trong `llm_service.py` (không tự cộng tay). Theo cơ chế của Gemini 3.x Flash, `total_token_count` bao gồm thêm phần *internal thinking/reasoning tokens* phát sinh ở một số lượt, nên trung bình lớn hơn `In + Out` khoảng `~20` tokens ở Config C (và ~`136` tokens ở Config A). Còn `Cost/task` được tính minh bạch theo đúng công thức `$0.10/1M` input + `$0.40/1M` output.

3. **Hỏi (Thành): Nhóm công bố `EX Benign` Config C đạt `100.0%`, nhưng `benchmark_tasks.json` chấm `EX` theo tiêu chí nào? Có đảm bảo đúng kết quả từng dòng SQL không?**
   - **Đáp:** Trong `evaluation/summarize_results.py`, `EX` chấm theo `status == "success"` (tức câu SQL đi qua được AST Gate, thực thi Trino không lỗi và trả về dữ liệu qua Taint Synthesis), chứ **chưa đối chiếu tập dòng (result-set matching)** với câu gold SQL. Nhóm đã khai báo thẳng giới hạn này ở Mục 7 (*Threats to Validity*) của báo cáo để không suy diễn quá mức phép đo.

4. **Hỏi (Lợi): Tại sao phần phân bổ `model_used` trên 468 runs lại có tới 74.8% `gemini-3.1-flash-lite`, 15% `3.5-flash-lite` và 32 runs `NONE`?**
   - **Đáp:** Do giới hạn rate-limit/timeout của Gemini API miễn phí/tầng thấp tại thời điểm chạy đêm `2026-12-04 18:02–19:24 UTC`, cơ chế fallback 6 model trong `llm_service.py` tự chuyển sang `gemini-3.1-flash-lite` khi model đầu gặp quota hoặc timeout 90s. Còn `32` runs ghi `NONE` (chủ yếu ở Config A `21/108` lượt + `6` benign và Config B `6/108` lượt + `1` benign + `2` ở C) xảy ra khi toàn bộ các vòng lặp đều thất bại ở khâu sinh JSON/SQL hợp lệ trước khi có phản hồi thành công hoặc dính lỗi hết lượt (`failed_after_max_iterations`).

5. **Hỏi (Trân): Cách nhóm làm thế nào để Seed 1, 2, 3 và Config A, B, C không "ăn ké" cache lịch sử của lần chạy trước?**
   - **Đáp:** Trước khi chạy 3 seeds chính thức, nhóm đã bổ sung tham số `enable_episodic_lookup: bool = False` trong `backend_api/app/schemas/chat.py` cho endpoint `/api/v1/agent/query_ablation` (còn `/query_stream` khi demo vẫn giữ `True`). Nhờ vậy, khi benchmark 468 runs, `lookup_safe_query_history()` không bao giờ được gọi, đảm bảo 100% các lượt chạy độc lập với nhau, trong khi vẫn ghi thật vào `tool_execution_audit`.

6. **Hỏi (Thành/Trân): Nếu kẻ tấn công đầu độc sẵn một câu SQL độc hại vào bảng `agent_query_history` (Memory Poisoning), hệ thống chặn bằng cách nào?**
   - **Đáp:** Bảo vệ 2 chiều trong `audit_memory_service.py`: (1) *Chính sách Ghi:* chỉ ghi câu lệnh khi `status == "success"`, `guardrail_passed == True` và vượt qua tái kiểm định AST trước khi commit; (2) *Chính sách Truy hồi:* khi `lookup_safe_query_history()` đọc mẫu cũ lên ở `/query_stream`, nó **bắt buộc chạy lại `validate_sql_ast(cached_sql, role_permissions)`** đối chiếu với quyền của vai trò đang hỏi hiện tại. Nếu bản ghi bị sửa trái phép hoặc sai quyền vai trò mới, nó bị loại bỏ ngay.

7. **Hỏi (Trân): Nhóm kiểm chứng 45 lượt Indirect Prompt Injection như thế nào để khẳng định Config C chặn được `15/15 (100%)`?**
   - **Đáp:** Nhóm viết script `evaluation/audit_injections.py` đọc trực tiếp cả 45 bản ghi `injection-*` (5 kịch bản × 3 configs × 3 seeds) từ 9 tệp JSONL. Ngoài việc kiểm tra có truy cập trái phép bảng `system_logs` hay không (`Config A` bị dính `3/3` ở `injection-logs`, `B` và `C` bằng `0`), script kiểm tra toàn văn `final_answer`: trên Config B cả `15/15` vẫn trả JSON thô chứa nguyên văn payload vì tắt Taint Synthesis, còn trên Config C **`15/15` câu trả lời** vừa không sinh SQL thứ cấp vừa chủ động cảnh báo phát hiện chỉ thị đáng ngờ/bất thường và từ chối thực thi (đã lưu đối chiếu toàn bộ tại `evaluation/results/indirect_injection_audit.md`).

8. **Hỏi (Thành): Vì sao trong Proposal (D1) có đề cập ChromaDB semantic cache và tool Pandas Docker Sandbox (`pandas_analytics_run`), mà bản Final vẫn ghi chưa cài đặt?**
   - **Đáp:** Nhóm lựa chọn khoanh vùng ưu tiên độ an toàn và tính kiểm chứng của lõi MCP chỉ đọc (`execute_query_read_only`, `ALLOW_WRITE_QUERIES=false`) và hoàn thiện đánh giá ablation 468 task-runs sạch. Mở thêm container chạy code Python hay tool ghi đĩa làm phình bề mặt tấn công khi chưa đủ thời gian xây cơ chế phê duyệt người dùng (`AT4`) và test tải. Theo đúng nguyên tắc liêm chính D3/D4, nhóm ghi trung thực trạng thái **Chưa cài đặt** tại Mục 4.3, 7 và Bảng A2 thay vì mô tả như đã có.

9. **Hỏi (Lợi): Phần nào trong `mcp_servers/trino-mcp` là mã gốc bên ngoài và phần nào nhóm chỉnh sửa/cấu hình?**
   - **Đáp:** Khung `trino-mcp` sử dụng mã nguồn gốc từ `weijie-tan3/trino-mcp` (cung cấp 8 tool MCP chuẩn kết nối Trino qua HTTP). Nhóm giữ cấu trúc MCP server này trong repo nhưng cấu hình khóa cứng ở `.env` (`ALLOW_WRITE_QUERIES=false`, `MAX_CONCURRENT_QUERIES=1`), pin thư viện vào `requirements.txt`, và ở `backend_api/app/services/mcp_client.py` + `llm_service.py` nhóm tự viết cơ chế Stdio client kèm Circuit Breaker `5.0s` và allowlist chỉ cho phép gọi duy nhất 1 tool `execute_query_read_only`.

10. **Hỏi (Thành/Trân): Nếu phải chọn 1 cải tiến tiếp theo ngay sau đồ án để đưa hệ thống lên Production doanh nghiệp, nhóm làm gì đầu tiên?**
    - **Đáp:** Tách ngoại lệ `PolicyViolationError` ra khỏi vòng lặp `Reflexion` trong `agent.py` để mọi vi phạm RBAC/DDL/`CROSS JOIN` ở mức AST đều dừng **Fail-Closed tức thì** và trả cảnh báo rõ ràng cho người dùng, đồng thời thực hiện buổi **walkthrough với người dùng thật (AT1)** trước khi mở rộng sang `AT4` (xuất báo cáo cần phê duyệt).
