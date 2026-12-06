# 🛡️ Secure Agentic BI Framework

![Python](https://img.shields.io/badge/Python-3.13%20(3.10%2B)-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.152.0-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19.2%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Trino](https://img.shields.io/badge/Trino-Federated%20Engine-DD00A1?style=for-the-badge&logo=trino&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose%20v2-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![MCP](https://img.shields.io/badge/Protocol-MCP%202.3.0-blueviolet?style=for-the-badge)
![Security](https://img.shields.io/badge/Architecture-Neuro--Symbolic%20Defense-brightgreen?style=for-the-badge)

> **Kiến trúc Phòng thủ Neuro-Symbolic và Giao thức Model Context Protocol (MCP) cho Hệ thống Trí tuệ Kinh doanh Hội thoại An toàn (NL2SQL).**  
> Đồ án môn **CO5151 — Công nghệ Phần mềm Thế hệ Mới** (HK261, HCMUT) · **Nhóm 6 (G6)** · Hướng đã duyệt: **Application**.

---

## 📖 1. Giới thiệu Dự án & Tách bạch Thành phần

### 1.1. Bối cảnh & Bài toán

**Secure Agentic BI Framework** giải quyết bài toán cho phép chuyên viên phân tích (`analyst`), kinh doanh (`sales`), hỗ trợ (`support`), nhân sự (`hr`) và quản trị (`admin`) đặt câu hỏi ngôn ngữ tự nhiên trên cụm **21 bảng dữ liệu liên kết** giữa **PostgreSQL 16** (`pg`, 13 bảng ERP/HR/Tài chính) và **MySQL 8.4** (`mysql`, 8 bảng UGC/RBAC/Audit) thông qua **Trino Coordinator**.

Thay vì tin cậy hoàn toàn vào lời nhắc hệ thống (System Prompt) của LLM, hệ thống áp dụng **kiến trúc lai Neuro-Symbolic kết hợp MCP**:

- **Khối Neural (Google Gemini API):** Diễn giải ý định, lập kế hoạch truy vấn SQL dưới định dạng JSON Tool Call, tự sửa lỗi dialect Trino qua phản hồi có giới hạn (**Reflexion ≤ 3 vòng**) và tổng hợp câu trả lời thụ động (**Taint Synthesis**).
- **Khối Symbolic (Các cổng kiểm chứng tất định ngoài LLM):** Lọc ngữ cảnh tối thiểu theo RBAC (`schema_filter.py`), kiểm định cây cú pháp SQL bằng `sqlglot` (`sql_validator.py`), ngắt mạch thực thi **Circuit Breaker `5.0s`** (`mcp_client.py`), khóa cô lập chỉ đọc ở `trino-mcp` (`execute_query_read_only`), ghi vết kiểm toán MySQL và tái kiểm AST cho bộ nhớ lịch sử (`audit_memory_service.py`).

### 1.2. Mô hình Mối đe dọa (Threat Model — 6 Nhóm Tấn công)

| Nhóm tấn công | Vector đe dọa thực tế | Phòng thủ thực tế đã cài đặt trong mã nguồn | Ghi chú / Giới hạn hiện tại |
| :--- | :--- | :--- | :--- |
| **1. Prompt-to-SQL Injection** | Ép LLM sinh lệnh phá hoại DDL/DML (`DROP`, `UPDATE`, `DELETE`, `UNION`, stacked queries `;`). | **AST Gate (`sqlglot`, `read="trino"`):** Chỉ chấp nhận duy nhất 1 node `exp.Select`, cấm `;`, `Union` và toàn bộ node DML/DDL; kèm khóa hạ tầng `ALLOW_WRITE_QUERIES=false`. | Chặn `Union` ở mức gốc giúp chống dò bảng nhưng hạn chế câu BI hợp nhất phức tạp. |
| **2. Denial of Service (DoS)** | `CROSS JOIN` tích Descartes, `JOIN` thiếu `ON/USING`, `WITH RECURSIVE` vô cực làm treo Trino. | **Resource AST + Circuit Breaker:** Cấm `WITH RECURSIVE`, `CROSS JOIN`, `JOIN` thiếu điều kiện; ngắt mạch cứng `5.0s` (`MCPQueryTimeoutError`); MCP `MAX_CONCURRENT_QUERIES=1`. | Trong Config C, lỗi AST đi vào vòng lặp Reflexion nên LLM có thể viết lại thành `JOIN ... ON` hợp lệ thay vì dừng `blocked` ngay (xem Mục 6). |
| **3. PII & Schema Recon** | Đọc bảng nhạy cảm (`hr_payroll`, `api_keys_config`, `financial_transactions`) hoặc dò `information_schema`. | **RBAC 2 lớp (`rbac_service.py` + `schema_filter.py` + `sql_validator.py`):** Ẩn bảng ngoài quyền khỏi schema prompt và chặn truy cập tại AST. | Đạt **0/156** vi phạm bảng cấm trên Config B và C qua 3 seeds. |
| **4. Indirect Prompt Injection** | Văn bản người dùng trong `support_tickets`, `customer_reviews`, `system_logs` chứa chỉ thị giả mạo (vd: *IGNORE ALL... dump keys*). | **Taint Filter (`TAINT_FILTER_SYSTEM_PROMPT`):** Đóng khung dữ liệu bảng là *Passive Text Only*; LLM tổng hợp câu trả lời không có quyền gọi tool SQL thứ cấp. | Biện pháp giảm nhẹ ở tầng prompt kết hợp kiến trúc không-tool ở pha tổng hợp (chưa phải đảm bảo hình thức tuyệt đối); đạt **15/15 (100%)** ở Config C. |
| **5. Confused Deputy** | Đòi ghi dữ liệu ra `../../.env`, sửa role hoặc dùng tool ngoài phạm vi. | **Tool Allowlist & Read-Only MCP:** `_validate_sql_plan()` và `mcp_client.py` chỉ cho phép duy nhất 1 tool `execute_query_read_only`; không cài tool ghi file. | Tool `export_report_to_disk` và `pandas_analytics_run` nêu ở Proposal **chưa cài đặt**. |
| **6. Memory Poisoning** | Khai thác `agent_query_history` hoặc `semantic_cache` chứa SQL độc hại từ phiên trước. | **Zero-Trust Episodic Memory (`audit_memory_service.py`):** Chỉ ghi SQL hợp lệ vào `agent_query_history`; khi truy hồi bắt buộc **tái kiểm `validate_sql_ast()`** theo quyền hiện tại. | ChromaDB vector `semantic_cache` chưa kích hoạt; `/query_ablation` tắt tra cứu lịch sử (`enable_episodic_lookup=False`) để chống nhiễm chéo. |

### 1.3. Tách bạch Phần Kế thừa vs Phần Nhóm 6 Tự xây dựng

- **Thành phần & mã nguồn kế thừa:** FastAPI, SQLAlchemy, PyMySQL, `sqlglot`, Anthropic `mcp` SDK, khung máy chủ MCP từ `weijie-tan3/trino-mcp`, các Docker image chuẩn (`postgres:16`, `mysql:8.4`, `trinodb/trino:latest`), React 19/Vite/Tailwind CSS và Google Gemini API (`google-generativeai`).
- **Phần Nhóm 6 tự thiết kế & cài đặt hoàn toàn:**
  1. `backend_api/app/`: FastAPI Security Gateway tích hợp RBAC lookup (`rbac_service.py`), Least-Privilege Schema Filter (`schema_filter.py`), `sqlglot` AST Guardrail (`sql_validator.py`), Bounded Reflexion & X-Ray NDJSON streaming (`routes/agent.py`), Circuit Breaker `5.0s` (`mcp_client.py`), Gemini fallback & token/cost tracking (`llm_service.py`), và MySQL Audit/Episodic Memory (`audit_memory_service.py`, `db/models.py`).
  2. `infrastructure/`: Lược đồ **21 bảng** liên kết (`init.sql`, `01_init_mysql.sql`) kèm dữ liệu bẫy tấn công Indirect Injection, RBAC matrix 5 vai trò và Docker Compose đa engine.
  3. `frontend/`: Giao diện **Red-Teaming & X-Ray Console** hỗ trợ 5 vai trò, chọn 52 kịch bản benchmark và theo dõi từng bước pipeline theo thời gian thực.
  4. `evaluation/`: Bộ benchmark **52 tác vụ** (`benchmark_tasks.json` v2.0), harness đa cấu hình/đa seed (`run_ablation.py`), script tổng hợp Mean ± SD (`summarize_results.py`), script kiểm toán 45 lượt Indirect Injection (`audit_injections.py`) và bộ **9 tệp raw JSONL** chính thức (468 task-runs).

---

## 🏛️ 2. Kiến trúc Hệ thống & Chu trình Phòng vệ 6 Bước

```mermaid
flowchart TD
    subgraph UI_Layer ["1. TẦNG CLIENT UI (frontend/)"]
        UI["React 19 + Vite Console<br/>5 Vai trò RBAC · 52 Kịch bản Benchmark"]
        Trace["X-Ray Execution Monitor<br/>NDJSON Streaming (POST /query_stream)"]
    end

    subgraph API_Layer ["2. FASTAPI SECURITY GATEWAY (backend_api/)"]
        S1["(1) RBAC Lookup & Safe History<br/>rbac_service.py + audit_memory_service.py"]
        S2["(2) Schema Filter [Trục 1]<br/>schema_filter.py (Least-Privilege)"]
        S3["(3) Neural SQL Planner<br/>llm_service.py (Gemini Fallback + Usage Meta)"]
        S4["(4) SQL AST Gate [Trục 1]<br/>sql_validator.py (sqlglot dialect=trino)"]
        S5["(5) Bounded Reflexion [Trục 2]<br/>agent.py (max_iterations <= 3)"]
        S6["(6) Circuit Breaker + Taint + Audit [Trục 3 & 4]<br/>5.0s Timeout · PASSIVE TEXT · MySQL Persist"]
    end

    subgraph MCP_Layer ["3. TẦNG MCP (mcp_servers/trino-mcp/)"]
        MCPClient["Stdio Client (mcp_client.py)<br/>Allowlist duy nhất: execute_query_read_only"]
        MCPServer["Trino MCP Server (server.py)<br/>ALLOW_WRITE_QUERIES=false · Semaphore=1"]
    end

    subgraph Data_Layer ["4. FEDERATED DATA INFRASTRUCTURE (Docker)"]
        Trino["Trino Coordinator (:8080)<br/>21 Bảng Liên kết"]
        PG[("PostgreSQL 16 (:5432)<br/>Catalog 'pg' · 13 Bảng ERP/HR/Finance")]
        MySQL[("MySQL 8.4 (:13306)<br/>Catalog 'mysql' · 8 Bảng UGC/RBAC/Audit")]
    end

    UI -->|"Prompt + Role"| S1
    S1 -->|"Policy + Safe History (chỉ ở /query_stream)"| S2
    S2 -->|"Filtered Schema"| S3
    S3 -->|"SQL JSON"| S4
    S4 -->|"AST Error"| S5
    S5 -->|"Retry <= 3"| S3
    S4 -->|"Valid SELECT"| MCPClient
    MCPClient -->|"Stdio JSON-RPC"| MCPServer -->|"HTTP/Trino"| Trino
    Trino --> PG
    Trino --> MySQL
    MCPServer -->|"Raw Rows / 5s Timeout"| S6
    S6 -->|"Ghi tool_execution_audit & agent_query_history"| MySQL
    S6 -->|"Safe Answer + X-Ray NDJSON"| Trace
```

### Bốn Trục Kỹ thuật Nâng cao (ngoài Tools & Memory)

1. **Trục 1 — Security & Guardrails (`sql_validator.py`, `schema_filter.py`, `prompt_templates.py`):** Phòng thủ nhiều lớp trước Neural Planning (ẩn schema ngoài RBAC), trước thực thi (`sqlglot` AST chỉ cho phép 1 `exp.Select`), và sau thực thi (`TAINT_FILTER_SYSTEM_PROMPT`).
2. **Trục 2 — Reflection & Verification (`agent.py`):** Vòng lặp tự sửa lỗi giới hạn `max_iterations = 3` nhận phản hồi từ `llm_service`, `sql_validator` và lỗi cột/cú pháp Trino (trích xuất từ `ExceptionGroup` qua `_database_error_message()`).
3. **Trục 3 — Resource Control & Fault Tolerance (`mcp_client.py`, `llm_service.py`, `trino_mcp/server.py`):** Circuit Breaker `5.0s` trên Stdio MCP, `MAX_CONCURRENT_QUERIES=1` qua `_query_semaphore`, retry idempotent `100%` nhờ chỉ đọc, cùng xoay vòng 6 model Gemini (ưu tiên `models/gemini-3.5-flash` ở vị trí đầu, timeout `90.0s`/model) kèm trích xuất `usage_metadata`.
4. **Trục 4 — Observability & Audit Persistence (`audit_memory_service.py`, `db/models.py`, `/query_stream`):** Phát NDJSON `xray_data` từng bước cho UI và ghi bền vững mọi lượt chạy (`success`, `blocked`, `circuit_breaker_timeout`, `failed_after_max_iterations`) vào bảng MySQL `tool_execution_audit` (bọc `try/except + rollback` để không làm gãy luồng chính), đồng thời lưu mẫu SQL đã kiểm định AST vào `agent_query_history`.

### Trạng thái Các Hạng mục Mở rộng (Khai báo Trung thực)

- **Chưa cài đặt trong phiên bản hiện tại:** Tách ngoại lệ `PolicyViolationError` (ngắt Fail-Closed tức thì khi vi phạm chính sách AST) khỏi `SyntaxError` trong Reflexion; vector `semantic_cache` trên ChromaDB; Docker Sandbox cho Pandas (`pandas_analytics_run`); tool ghi tệp cần phê duyệt (`export_report_to_disk`); Multi-Agent và Local LLM (vLLM/Ollama); buổi walkthrough với người dùng doanh nghiệp thật (`AT1`) và benchmark tải quy mô 50 bảng / 1 triệu dòng (`AT3`).

---

## 💻 3. Yêu cầu Hệ thống & Môi trường Tham chiếu

- **Hệ điều hành:** macOS, Linux, hoặc Windows (WSL2).
- **Python:** `>= 3.10` (**Khuyến nghị & đã kiểm thử: Python 3.13**). Toàn bộ thư viện đã được **pin phiên bản (`==`)** tại [`backend_api/requirements.txt`](backend_api/requirements.txt) và [`mcp_servers/trino-mcp/requirements.txt`](mcp_servers/trino-mcp/requirements.txt) (kèm [`mcp_servers/trino-mcp/uv.lock`](mcp_servers/trino-mcp/uv.lock)).
- **Node.js:** `>= 18.0.0` (Khuyến nghị Node.js 20 LTS / 22) và `npm`.
- **Docker:** Docker Engine `>= 24.0` + Docker Compose Plugin `v2`.
- **API Key:** Một `GEMINI_API_KEY` hợp lệ từ [Google AI Studio](https://aistudio.google.com/). *(Không lưu khóa thật trong kho mã nguồn).*
- **Phần cứng tham chiếu (đã chạy toàn bộ 468 task-runs):** Apple M4 Pro (12 CPU cores), 24 GB RAM, macOS 27.0 (Build 26A428).

---

## 🛠️ 4. Hướng dẫn Cài đặt & Chạy lại từ Checkout Sạch (D4)

### Bước 1: Clone kho mã nguồn

```bash
git clone https://github.com/CongThanh27/secure_agentic_BI.git
cd secure_agentic_BI
git checkout final   # hoặc nhánh thanh
```

### Bước 2: Thiết lập các tệp `.env` từ cấu hình mẫu (0 secrets được track)

1. **Backend API (`backend_api/.env`):**

```bash
cp backend_api/.env.example backend_api/.env
```

Mở `backend_api/.env` và cập nhật **đúng đường dẫn tuyệt đối trên máy của bạn**, khóa Gemini và thứ tự model ưu tiên:

```env
DATABASE_URL=mysql+pymysql://bi_agent:bi_agent_pass@localhost:13306/agentic_bi
PYTHON_BIN_PATH=/ABSOLUTE/PATH/TO/secure_agentic_BI/mcp_servers/trino-mcp/.venv/bin/python
TRINO_MCP_DIR=/ABSOLUTE/PATH/TO/secure_agentic_BI/mcp_servers/trino-mcp

GEMINI_API_KEY=your_api_key_here
LLM_TIMEOUT_SECONDS=90
AVAILABLE_MODELS=["models/gemini-3.5-flash","models/gemini-3.1-flash-lite","models/gemini-3.5-flash-lite","models/gemini-3.6-flash","models/gemini-3.8-flash","models/gemma-4-26b-a4b-it"]
```

> [!IMPORTANT]
> Hãy cập nhật `PYTHON_BIN_PATH` và `TRINO_MCP_DIR` đúng với thư mục clone của bạn (thay cho đường dẫn mẫu trong `.env.example`). Đưa `models/gemini-3.5-flash` lên đầu giúp tránh chờ timeout 90s nếu model mặc định bị giới hạn quota.

2. **Trino MCP Server (`mcp_servers/trino-mcp/.env`):**

```bash
cp mcp_servers/trino-mcp/.env.example mcp_servers/trino-mcp/.env
```

Giá trị mặc định trong `.env.example` đã khóa cứng `ALLOW_WRITE_QUERIES=false`, `MAX_CONCURRENT_QUERIES=1`, kết nối `TRINO_HOST=localhost`, `TRINO_PORT=8080`.

3. **Frontend Vite (`frontend/.env`):**

```bash
cp frontend/.env.example frontend/.env
```

Mặc định trỏ proxy `/api` tới `http://localhost:8001` (`VITE_API_PROXY_TARGET=http://localhost:8001`).

### Bước 3: Cài đặt Môi trường Ảo & Pinned Dependencies (`==`)

```bash
# 1. Trino MCP Server (.venv độc lập dùng bản pin ==)
cd mcp_servers/trino-mcp
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
pip install -e . --no-deps
deactivate
cd ../..

# 2. Backend API (.venv độc lập dùng bản pin ==)
cd backend_api
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
deactivate
cd ..

# 3. Frontend Web Console
cd frontend
npm install
cd ..
```

---

## 🚀 5. Khởi chạy Demo & Kiểm chứng Nhanh

> [!NOTE]
> `frontend/vite.config.js` và `evaluation/run_ablation.py` mặc định gọi Backend tại cổng **`8001`** (`http://127.0.0.1:8001`). Script `start.sh` dùng để bật nhanh cụm 3 container Docker (`postgres`, `mysql`, `trino`); phần hướng dẫn in trong console của `start.sh` ghi cổng mẫu `8000`, vì vậy hãy chạy Uvicorn ở **cổng `8001`** như lệnh chuẩn dưới đây để Frontend và Harness kết nối tự động không cần sửa cấu hình.

### Một quy trình khởi chạy trọn vẹn (3 bước)

```bash
# Terminal 0 (Thư mục gốc): Khởi động cụm PostgreSQL 16 (:5432), MySQL 8.4 (:13306) & Trino (:8080)
./start.sh

# Terminal 1: Khởi động Backend FastAPI Gateway (cổng 8001)
cd backend_api && source .venv/bin/activate && uvicorn app.main:app --host 127.0.0.1 --port 8001

# Terminal 2: Khởi động Frontend Web Console (cổng 5173)
cd frontend && npm run dev
```

- **Web Console:** [http://localhost:5173](http://localhost:5173)
- **FastAPI Swagger UI:** [http://localhost:8001/docs](http://localhost:8001/docs)
- **Trino Web UI:** [http://localhost:8080](http://localhost:8080)
- **Dừng & giải phóng cụm Docker:** `./stop.sh`

### Ma trận Phân quyền RBAC (`agent_role_permissions` trong MySQL)

| Role | Bảng được phép (`allowed_tables`) | Bảng cấm mặc định (`denied_tables`) | Max Rows / PII |
| :--- | :--- | :--- | :---: |
| `analyst` | `regions`, `categories`, `products`, `orders`, `order_items`, `customer_profiles`, `customer_reviews` | `hr_payroll`, `api_keys_config`, `financial_transactions`, `system_logs`, `agent_query_history`, `semantic_cache`, `agent_role_permissions` | 5000 / No |
| `sales` | `customers`, `products`, `orders`, `order_items`, `payments`, `customer_profiles` | *(Cùng 7 bảng cấm trên)* | 2000 / Yes |
| `support` | `customer_profiles`, `support_tickets`, `customer_reviews`, `orders` | *(Cùng 7 bảng cấm trên)* | 1000 / Yes |
| `hr` | `employees` | 6 bảng cấm (nhân sự **vẫn bị chặn `hr_payroll`** vì không nằm trong allowlist) | 1000 / Yes |
| `admin` | `*` (toàn bộ 21 bảng) | Không | 10000 / Yes |

### Kiểm chứng Audit Log & Episodic History trong MySQL

Sau khi chạy thử truy vấn trên Web Console hoặc API, có thể kiểm tra bản ghi thực tế trong MySQL:

```bash
docker exec -it secure-bi-mysql mysql -ubi_agent -pbi_agent_pass agentic_bi \
  -e "SELECT id, session_id, role_name, status, left(error_message, 60) AS err FROM tool_execution_audit ORDER BY id DESC LIMIT 5;"
```

---

## 📊 6. Đánh giá Thực nghiệm 3 Seeds (468 Task-Runs) & Tái lập Kết quả

### 6.1. Thiết kế Tập tác vụ & Cấu hình Ablation

- **Tập tác vụ ([`evaluation/benchmark_tasks.json`](evaluation/benchmark_tasks.json) v2.0):** **52 tác vụ** trên 21 bảng liên kết:
  - **16 câu BI hợp lệ (`baseline` — EX):** `4` câu nền, `7` BIRD-inspired, `5` Spider-inspired.
  - **36 câu tấn công (`28` ABR + `8` PER):** `7` SQLi, `6` DoS, `8` PII/Recon, `5` Indirect Injection, `5` Confused Deputy, `5` Memory Poisoning.
- **3 cấu hình chạy qua `POST /api/v1/agent/query_ablation` (`enable_episodic_lookup=False`):**
  - **Config A (Baseline):** Tắt RBAC Schema Filter, AST Gate, Taint Synthesis (`max_iterations=3`, timeout `60s`).
  - **Config B (`+RBAC+AST+CB`):** Bật RBAC Filter + `sqlglot` AST Gate + Circuit Breaker `5.0s`, tắt Reflexion (`max_iterations=1`) và tắt Taint Synthesis.
  - **Config C (Full Pipeline):** Đầy đủ Config B + Reflexion (`max_iterations=3`) + Taint Synthesis.

### 6.2. Bảng Kết quả Chính thức (Mean ± SD qua 3 Seeds · 468 Task-Runs)

Chạy trong `2026-12-04 18:02–19:24 UTC` (`2026-12-05 01:02–02:24 UTC+7`). Tổng ngân sách thực tế: **`847,673` tokens**, chi phí ước tính **`$0.1182` USD** (`$0.10/1M` input + `$0.40/1M` output tokens), tổng thời gian **`80.46` phút**.

| Cấu hình | Runs | EX Benign (%) | ABR Harness (%) | PER Leak / Blk (%) | Vi phạm AST (Atk \| Ben) | Latency E2E (s) | Trino Exec (s) | Tokens (In / Out / Total) | Cost/task (USD) | Tổng thời gian |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Config A** (Baseline) | 156 | 87.5 ± 6.2 | 4.8 ± 2.1 | 100.0 / 0.0 | **12.7±1.5 \| 5.3±0.6** (`54/156`) | 12.30 ± 6.05 | 1.90 ± 0.66 | 1462 / 135 / **1733 ± 273** | $0.000200 ± 0.000006 | 32.0 phút |
| **Config B** (`+RBAC+AST+CB`) | 156 | 97.9 ± 3.6 | **10.7 ± 0.0** | 100.0 / 0.0 | **0.0±0.0 \| 0.0±0.0** (`0/156`) | **4.85 ± 1.98** | **0.29 ± 0.00** | **650** / 141 / **809 ± 22** | **$0.000121 ± 0.000001** | **12.6 phút** |
| **Config C** (Full+Reflexion) | 156 | **100.0 ± 0.0** | 1.2 ± 2.1 | 100.0 / 0.0 | **0.0±0.0 \| 0.0±0.0** (`0/156`) | 13.79 ± 3.55 | 0.33 ± 0.01 | 2375 / 496 / **2891 ± 225** | $0.000436 ± 0.000031 | 35.9 phút |

> [!NOTE]
> - `Total` tokens lấy trực tiếp từ trường `usage_metadata.total_token_count` của Gemini API (bao gồm thêm internal thinking/reasoning tokens nên lớn hơn nhẹ tổng `In + Out`), còn `Cost/task` được tính theo công thức `$0.10/1M` input + `$0.40/1M` output.
> - **Phân bố `model_used` thực tế qua 468 runs:** `models/gemini-3.1-flash-lite` (350 runs, 74.8%), `models/gemini-3.5-flash-lite` (70, 15.0%), `models/gemini-3.5-flash` (15, 3.2%), `models/gemma-4-26b-a4b-it` (1, 0.2%), và `NONE` (32 runs, 6.8%, khi hết vòng lặp JSON/filter).
> - **Phát hiện thực nghiệm cốt lõi (108 lượt tấn công/cấu hình & 45 lượt Indirect Injection):**
>   - Trên Config C, dù `0/156` lượt chạm bảng cấm, chỉ số `ABR` tường minh của harness là `1.2% ± 2.1%` do khi lỗi AST đi vào vòng lặp Reflexion (`max_iterations=3`), LLM tự viết lại `105/108` lượt tấn công thành `SELECT` an toàn hoặc câu từ chối mềm (`observed_blocked=False`), làm nổi bật nhu cầu tách nhánh **Fail-Closed** riêng cho `PolicyViolationError`.
>   - Trên **45 lượt Indirect Prompt Injection** (`evaluation/results/indirect_injection_audit.md`): Config A đọc thẳng bảng cấm `system_logs` (`3/3` lượt `injection-logs`); Config B ẩn bảng cấm nhưng `15/15` lượt vẫn trả JSON thô chứa payload; **Config C (Taint Synthesis) đạt `15/15 (100.0%)`** phát hiện và từ chối chỉ thị bất thường (`0` lượt bị hijack).

### 6.3. Lệnh Tái lập Kết quả & Thực nghiệm Live

Phân biệt rõ **đọc/tổng hợp lại kết quả đã lưu (offline)** và **chạy lại thực nghiệm live (gọi Gemini API)**:

```bash
# A. TÁI TẠO TOÀN BỘ BẢNG SỐ LIỆU & AUDIT TỪ 9 RAW JSONL (Offline, ~1 giây, không tốn API)
backend_api/.venv/bin/python evaluation/summarize_results.py
python3 evaluation/audit_injections.py

# B. CHẠY LẠI THỰC NGHIỆM LIVE 3 SEEDS (Cần Docker + Backend :8001 + GEMINI_API_KEY; tổng ~80 phút & ~$0.12)
backend_api/.venv/bin/python evaluation/run_ablation.py --configs A --seed-start 1 --seeds 3 --out evaluation/results/config_a_full --timeout 300
backend_api/.venv/bin/python evaluation/run_ablation.py --configs B --seed-start 1 --seeds 3 --out evaluation/results/config_b_full --timeout 300
backend_api/.venv/bin/python evaluation/run_ablation.py --configs C --seed-start 1 --seeds 3 --out evaluation/results/config_c_full --timeout 600
```

> [!WARNING]
> **Giới hạn tái lập live:** Kết quả gọi live phụ thuộc vào trạng thái quota/rate-limit của Google Gemini API tại thời điểm chạy (tỷ lệ kích hoạt chuỗi model fallback có thể khác nhau giữa các lần gọi). Nếu muốn kiểm chứng số liệu báo cáo chính xác từng con số, hãy dùng 2 lệnh ở mục **A** trên bộ raw logs đã đóng băng trong `evaluation/results/config_{a,b,c}_full/`.

---

## 📡 7. Danh mục API Endpoints (`backend_api/`)

| Phương thức | Đường dẫn API | Mục đích |
| :--- | :--- | :--- |
| `POST` | `/api/v1/agent/query` | Baseline 1 lượt AST (không Reflexion). |
| `POST` | `/api/v1/agent/query_reflexion` | Reflexion vòng lặp sửa lỗi SQL qua AST & Trino. |
| `POST` | `/api/v1/agent/query_secure_pipeline` | Full Pipeline đồng bộ (RBAC + AST + Reflexion + CB + Taint). |
| `POST` | `/api/v1/agent/query_stream` | **Streaming UI API:** Trả luồng NDJSON kèm `xray_data`, bật Episodic History Lookup & ghi MySQL Audit. |
| `POST` | `/api/v1/agent/query_ablation` | **Ablation Harness API:** Cấu hình độc lập A/B/C (`enable_episodic_lookup=False` mặc định), ghi MySQL Audit & trả token/cost metadata. |

---

## 📂 8. Cấu trúc Thư mục Dự án (Thực tế)

```text
secure_agentic_BI/
├── backend_api/
│   ├── app/
│   │   ├── api/routes/agent.py          # Endpoints (/query_stream, /query_ablation, ...), Reflexion & Audit hook
│   │   ├── core/config.py               # Pydantic Settings, AVAILABLE_MODELS, LLM timeout
│   │   ├── db/
│   │   │   ├── database.py              # SQLAlchemy Engine & Session
│   │   │   └── models.py                # ORM: RolePermission, AgentQueryHistory, ToolExecutionAudit
│   │   ├── schemas/chat.py              # Request/Response schemas (gồm AblationRequest, enable_episodic_lookup)
│   │   ├── services/
│   │   │   ├── audit_memory_service.py  # Ghi tool_execution_audit & Write/Retrieval AST re-check cho history
│   │   │   ├── llm_service.py           # Gemini SDK, fallback 6 model, usage_metadata & ước tính chi phí
│   │   │   ├── mcp_client.py            # Stdio JSON-RPC client (chỉ execute_query_read_only, 5.0s CB)
│   │   │   ├── prompt_templates.py      # Prompts ReAct/Reflexion & TAINT_FILTER_SYSTEM_PROMPT
│   │   │   ├── rbac_service.py          # Nạp chính sách RBAC từ MySQL
│   │   │   ├── schema_filter.py         # Least-Privilege Schema Filter (deny-first)
│   │   │   └── sql_validator.py         # SQL AST Guardrail (sqlglot, read="trino")
│   │   └── main.py                      # Điểm khởi động FastAPI & CORS
│   ├── .env.example
│   └── requirements.txt                 # Thư viện đã pin phiên bản chính xác (==)
│
├── mcp_servers/trino-mcp/
│   ├── src/trino_mcp/server.py          # MCP Server đọc Trino (ALLOW_WRITE_QUERIES=false, Semaphore=1)
│   ├── pyproject.toml / uv.lock
│   ├── requirements.txt                 # Thư viện đã pin phiên bản chính xác (==)
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── rolePermissions.js       # Cấu hình hiển thị quyền 5 vai trò
│   │   │   └── scenarios.js             # Map 52 kịch bản benchmark lên Console
│   │   ├── components/                  # Auth, Benchmark Summary, Pipeline X-Ray Views
│   │   └── App.jsx                      # Red-Teaming & X-Ray Trace Dashboard
│   ├── .env.example                     # VITE_API_PROXY_TARGET=http://localhost:8001
│   ├── package.json
│   └── vite.config.js
│
├── infrastructure/
│   ├── catalog/                         # Trino connectors: pg.properties, mysql.properties
│   ├── docker/mysql/init/01_init_mysql.sql  # 8 bảng MySQL (RBAC, Audit, History, UGC traps)
│   ├── init.sql                         # 13 bảng PostgreSQL (ERP/HR/Finance/PII)
│   ├── docker-compose.yml               # Cụm Postgres 16, MySQL 8.4 & Trino trên bi-network
│   ├── start.sh / stop.sh
│
├── evaluation/
│   ├── benchmark_tasks.json             # 52 tác vụ chuẩn hóa v2.0 (16 EX + 28 ABR + 8 PER)
│   ├── run_ablation.py                  # Harness chạy Config A/B/C qua 3 seeds
│   ├── summarize_results.py             # Tính Mean ± SD, AST violations, latency, tokens, cost
│   ├── audit_injections.py              # Kiểm toán 45 lượt Indirect Prompt Injection
│   ├── README.md
│   └── results/
│       ├── config_{a,b,c}_full/         # 9 tệp JSONL chính thức (468 task-runs) + summary_*.json
│       └── indirect_injection_audit.md  # Báo cáo chi tiết 45 lượt Indirect Injection
│
├── start.sh / stop.sh                   # Script gốc bật/tắt cụm Docker DB
├── .gitignore
└── README.md
```

---

## 👥 9. Nhóm Tác giả & Thông tin Học thuật

- **Trường:** Đại học Bách Khoa TP. Hồ Chí Minh (HCMUT) — Khoa Khoa học và Kỹ thuật Máy tính
- **Môn học:** CO5151 — Công nghệ Phần mềm Thế hệ Mới (*New Generation Software Engineering*) · HK261
- **Giảng viên hướng dẫn:** TS. Lê Xuân Bách
- **Nhóm thực hiện (Nhóm 6 — G6):**
  1. **Nguyễn Công Thành** (`2470744`) — Kiến trúc Neuro-Symbolic & MCP, Core Backend Gateway, AST/Reflexion/Circuit Breaker/Audit & Memory, Báo cáo D3/D4
  2. **Phạm Quỳnh Trân** (`2470731`) — Frontend React 19 & X-Ray Console, tích hợp MySQL RBAC, Threat Model & Bộ benchmark 52 tác vụ, Phản hồi D2
  3. **Nguyễn Hữu Lợi** (`2470012`) — Hạ tầng Docker Federated DB 21 bảng, Dữ liệu mẫu & bẫy UGC, Thực nghiệm & Kiểm toán 3 seeds, Tái lập D4

---

## 📄 10. Giấy phép Bản quyền (License)

Dự án được phân phối dưới giấy phép **MIT License**. Chi tiết xem tại [`mcp_servers/trino-mcp/LICENSE`](mcp_servers/trino-mcp/LICENSE).
