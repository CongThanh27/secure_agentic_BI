# CO5151 - Rubric Final Reports và Presentation

**HK261 | Thang điểm 10 | Bản cập nhật 24/11/2026**

---

## 1. Cơ cấu và công thức

**Final** là một mốc chiếm **50%** điểm đồ án. Trong mốc này:

* Báo cáo: **60%**
* Mã nguồn / tái lập: **20%**
* Trình bày / bảo vệ / đóng góp: **20%**

*(Trọng số chi tiết bên dưới cụ thể hóa cơ cấu đã công bố và cần được phát hành trước khi áp dụng).*

| Thành phần | Trọng số trong final | Cách chấm |
| --- | --- | --- |
| **A1–A5: Báo cáo D3 cuối** | **60%** | 5 tiêu chí: `15 + 10 + 20 + 10 + 5` |
| **B1–B2: Mã nguồn D4 cuối** | **20%** | 2 tiêu chí: `8 + 12` |
| **P1–P4: Presentation + demo + hỏi đáp** | **20%** | Một lần báo cáo 30 phút; P1–P4 tương ứng `4 + 6 + 6 + 4%` final |

### Công thức quy đổi điểm

* Mỗi tiêu chí được chấm từ **0–10**. Với tiêu chí có trọng số $w\%$ trong final, điểm quy đổi trên thang 100 là: $(\text{điểm} / 10) \times w$. Cộng các điểm quy đổi rồi chia 10 để được điểm final $F$ trên thang 10.
* **Điểm thành phần:**

$$R = \frac{15A_1 + 10A_2 + 20A_3 + 10A_4 + 5A_5}{60}$$


$$C = \frac{8B_1 + 12B_2}{20}$$


$$P = 0.20P_1 + 0.30P_2 + 0.30P_3 + 0.20P_4$$


* **Điểm Final:**

$$F = 0.60R + 0.20C + 0.20P$$


* *Ví dụ:* $R=8, C=9, P=8 \implies F=8.20$.
* Giữ số chưa làm tròn trong tính toán. Bảng chấm hiển thị 2 chữ số thập phân; việc làm tròn khi công bố final sẽ theo thông báo của giảng viên.



### Lịch nộp & Báo cáo

* **Hạn nộp:** 23:59 Chủ nhật **06/12/2026**.
* **Lịch báo cáo:**
* **G1–G4:** Tại phòng **B4-305** ngày **09/12/2026**.
* **G5–G8:** Online **19:30–21:30** ngày **12/12/2026**.


* **Thời lượng mỗi nhóm:** **20 phút** trình bày + demo, **10 phút** hỏi đáp. Hai buổi áp dụng cùng rubric và mỗi nhóm chỉ có một điểm $P$.

### Điểm đồ án nhóm & Cá nhân

* **Điểm đồ án nhóm:**

$$PRJ = 0.20D_1 + 0.30D_2 + 0.50F$$


* **Điểm cá nhân:** Hệ số cá nhân $k \in [0.8, 1.1]$, chỉ áp dụng khi có bằng chứng theo quy định chung:

$$PRJ_i = \min(10, k_i \times PRJ)$$



*(Không nhân $k$ thêm lần nữa vào từng tiêu chí hoặc riêng $F$. Với $k=1$, final đóng góp 25% điểm môn học).*

### Quy định ghi nhận điểm

* Workbook tính $F$ trước xử lý nộp trễ và hệ số cá nhân.
* Chưa có điểm thì để trống; **điểm 0** là một quyết định chấm có bằng chứng.
* Người chấm ghi **trang / commit / log / timestamp** và nhận xét bên cạnh điểm.
* Giảng viên chấm final; nhóm phản biện cung cấp câu hỏi và góp ý, không có tỷ trọng điểm riêng.

---

## 2. Các mức điểm và chi tiết tiêu chí

### Thang đánh giá chung

* **9 – 10:** Xuất sắc
* **7 đến dưới 9:** Tốt
* **5 đến dưới 7:** Đạt
* **0 đến dưới 5:** Chưa đạt

> *Lưu ý:* Có thể chấm số thập phân trong khoảng. Mô tả là mốc đối chiếu, không yêu cầu làm tròn về bốn mức. Điểm 0 dành cho phần không có bằng chứng/sản phẩm tương ứng; không tự động cho 0 toàn final khi một tiêu chí thiếu.

---

### Phần A: Báo cáo D3 cuối (60% final)

#### A1. Bài toán, kiến trúc và lập luận thiết kế (15% final)

* **Bằng chứng:** Mục 1–3; sơ đồ, related work/systems, tools, memory và ít nhất 3 trục nâng cao.
* **9 – 10:** Bài toán và đóng góp rõ; kiến trúc có cơ sở, các trục phối hợp hợp lý; so sánh phương án và giải thích trade-off.
* **7 đến dưới 9:** Kiến trúc hợp lý, đủ thành phần; đóng góp và phương án thay thế được giải thích nhưng còn một vài điểm thiếu sâu.
* **5 đến dưới 7:** Có các thành phần tối thiểu nhưng ghép cơ học; lý do dùng agent, lựa chọn thiết kế hoặc khác biệt còn mờ.
* **0 đến dưới 5:** Thiếu thành phần trọng yếu, sơ đồ sai với hệ thống hoặc không giải thích được bài toán và thiết kế.

#### A2. Mô tả triển khai và bằng chứng hệ thống (10% final)

* **Bằng chứng:** Mục 4; trace thật, thay đổi từ D2, phân biệt phần tự làm và phần dùng lại.
* **9 – 10:** Mô tả chính xác code đang chạy; trace nối được quyết định, tools, memory và kết quả; chỉ rõ phần tự làm và giới hạn.
* **7 đến dưới 9:** Hệ thống và phần tự làm rõ; trace có thể kiểm tra, còn thiếu chi tiết một số cơ chế hoặc lỗi.
* **5 đến dưới 7:** Mô tả chủ yếu theo framework hoặc ảnh chụp; bằng chứng luồng thực còn ít, khó đối chiếu các tuyên bố.
* **0 đến dưới 5:** Mô tả không khớp code/demo, dùng kế hoạch thay cho kết quả hoặc không có bằng chứng hệ thống hoạt động.

#### A3. Đánh giá định lượng và phân tích kết quả (20% final)

* **Bằng chứng:** Mục 5; task set, configs, raw results, baseline, ablation, runs/seeds, cost/latency và error analysis.
* **9 – 10:** Đạt yêu cầu 20 tasks, 2 cấu hình, 3 runs; số liệu truy vết được, so sánh công bằng, có độ biến thiên, cost/latency và phân tích lỗi sâu; đáp ứng hướng đã duyệt.
* **7 đến dưới 9:** Đánh giá có cơ sở và kết luận thận trọng; còn một hạn chế cục bộ về kiểm soát điều kiện hoặc phân tích, được khai báo rõ.
* **5 đến dưới 7:** Có số liệu nhưng thiếu một hay nhiều mức tối thiểu, ablation yếu, ít runs hoặc cost/latency và nguồn kết quả chưa đầy đủ.
* **0 đến dưới 5:** Không có đánh giá đáng kiểm tra; chỉ demo vài ví dụ hoặc kết luận vượt xa dữ liệu. Số liệu bịa không được coi là bằng chứng.

#### A4. Security, safety và responsible use (10% final)

* **Bằng chứng:** Mục 6, 8; threat model, ít nhất 10 ca direct/indirect injection, quyền, audit logs và rủi ro còn lại.
* **9 – 10:** Threat model sát hệ thống; đủ ca tấn công có kết quả/log, kiểm soát quyền được kiểm thử, giải thích lỗi và residual risk; xử lý dữ liệu có trách nhiệm.
* **7 đến dưới 9:** Threat model và kiểm thử có cơ sở, bao phủ các yêu cầu chính; phân tích một số rủi ro hoặc hiệu quả biện pháp còn mỏng.
* **5 đến dưới 7:** Có threat model nhưng thử nghiệm hạn chế/thiếu ca; kiểm soát quyền, logs hoặc xử lý rủi ro chủ yếu mới mô tả.
* **0 đến dưới 5:** Không có kiểm thử hoặc phân tích sát hệ thống; chỉ lặp lại nguy cơ chung, không có bằng chứng về kiểm soát hành động.

#### A5. Chất lượng báo cáo và tính trung thực của kết luận (5% final)

* **Bằng chứng:** Toàn bài; limitations, threats to validity, references, AI-use và contribution statements.
* **9 – 10:** Bài 6–8 trang mạch lạc, hình/bảng đọc được; claim khớp số liệu, nguồn đúng, giới hạn và các khai báo đầy đủ.
* **7 đến dưới 9:** Bài rõ và nhất quán; có vài lỗi trình bày hoặc giải thích nhỏ, không làm sai kết luận chính.
* **5 đến dưới 7:** Bố cục hoặc lập luận khó theo dõi; thiếu một số khai báo, giới hạn, nguồn hoặc có mâu thuẫn chưa xử lý.
* **0 đến dưới 5:** Báo cáo thiếu phần lớn nội dung, không đọc/kiểm tra được hoặc kết luận sai nghiêm trọng so với bằng chứng.

---

### Phần B: Mã nguồn D4 cuối (20% final)

#### B1. Tính đầy đủ và chất lượng mã nguồn (8% final)

* **Bằng chứng:** Tag final/commit; code thực thi, phân quyền, xử lý lỗi và tính nhất quán với báo cáo.
* **9 – 10:** Code đúng phiên bản, đầy đủ, tổ chức rõ; luồng end-to-end hoạt động; lỗi và retry được xử lý phù hợp; tách rõ dependencies và phần nhóm xây dựng.
* **7 đến dưới 9:** Code chạy được và phù hợp báo cáo; còn điểm yếu nhỏ về tổ chức, xử lý lỗi hoặc cấu hình.
* **5 đến dưới 7:** Code hoạt động trên happy path, còn bước thủ công hoặc thiếu một số thành phần được mô tả.
* **0 đến dưới 5:** Thiếu code chính, không có quyền truy cập, sai phiên bản hoặc hệ thống không hoạt động.

#### B2. Tái lập và truy vết kết quả (12% final)

* **Bằng chứng:** README, pinned deps, env mẫu, dữ liệu, scripts, configs/seeds, raw results, logs và chi phí.
* **9 – 10:** Chạy lại được từ checkout sạch theo hướng dẫn; scripts tái tạo bảng từ raw results; điều kiện API/hardware, thời gian và chi phí rõ, tag/hash khớp.
* **7 đến dưới 9:** Chạy lại được sau sửa nhỏ có ghi nhận; phần lớn kết quả truy vết được, còn ít thiếu sót tài liệu.
* **5 đến dưới 7:** Chỉ tái lập được một phần; thiếu data/config hoặc thao tác không được mô tả; bảng và raw results nối chưa rõ.
* **0 đến dưới 5:** Không tái lập hoặc không kiểm tra được số liệu; chỉ có screenshot/video mà không có dữ liệu và scripts cần thiết.

---

### Phần P: Presentation + Demo + Hỏi đáp (20% final)

#### P1. Cấu trúc trình bày và quản lý thời gian (20% điểm bảo vệ | 4% final)

* **Bằng chứng:** Slide, lời trình bày và thời lượng trong 20 phút trình bày + demo.
* **9 – 10:** Trình bày đúng trọng tâm, rõ chuỗi bài toán–thiết kế–bằng chứng; slide dễ đọc, giữ đúng giờ; nêu rõ thay đổi từ D2.
* **7 đến dưới 9:** Mạch trình bày rõ và nhìn chung đúng giờ; có vài điểm dài hoặc chuyển ý chưa gọn.
* **5 đến dưới 7:** Phần nền dài, kết quả thiếu trọng tâm; slide khó đọc hoặc vượt giờ ảnh hưởng nội dung chính.
* **0 đến dưới 5:** Không trình bày được câu chuyện kỹ thuật hoặc phần lớn nội dung không liên quan/không thể theo dõi.

#### P2. Demo và giải thích hành vi hệ thống (30% điểm bảo vệ | 6% final)

* **Bằng chứng:** Demo end-to-end, trace, xử lý lỗi hoặc hành động được bảo vệ.
* **9 – 10:** Chứng minh được hành vi thực và giải thích trace, quyết định, lỗi/phòng vệ; chỉ rõ phiên bản và giới hạn của demo.
* **7 đến dưới 9:** Demo thể hiện chức năng chính, giải thích được phần lớn trace; thiếu một góc nhỏ về lỗi hoặc thay đổi.
* **5 đến dưới 7:** Demo hẹp/happy path, giải thích trace hoặc bằng chứng sửa hạn chế; khó phân biệt phần chạy thật và chuẩn bị sẵn.
* **0 đến dưới 5:** Không chứng minh được hệ thống hoạt động hoặc không giải thích được trace; video không phản ánh bản code báo cáo.

#### P3. Hỏi đáp và mức độ làm chủ công việc (30% điểm bảo vệ | 6% final)

* **Bằng chứng:** Câu trả lời về thiết kế, code, đánh giá, security và giới hạn.
* **9 – 10:** Trả lời chính xác, có bằng chứng, hiểu trade-off và giới hạn; các thành viên nắm được phần mình làm.
* **7 đến dưới 9:** Trả lời đúng phần lớn câu hỏi; biết nhận diện điểm chưa chắc và viện dẫn bằng chứng thích hợp.
* **5 đến dưới 7:** Trả lời được mô tả bề mặt nhưng yếu khi hỏi về lựa chọn, số liệu hoặc code; mức hiểu trong nhóm chưa đồng đều.
* **0 đến dưới 5:** Không giải thích được quyết định/số liệu cốt lõi hoặc phần đóng góp đã khai; trả lời mâu thuẫn với sản phẩm.

#### P4. Xử lý góp ý và bằng chứng đóng góp (20% điểm bảo vệ | 4% final)

* **Bằng chứng:** Bảng phản hồi góp ý Proposal/D2; đóng góp khớp sản phẩm, commit và hỏi đáp.
* **9 – 10:** Góp ý được xử lý hoặc phản hồi có căn cứ; chỉ rõ thay đổi và bằng chứng; đóng góp từng người nhất quán với công việc thực tế.
* **7 đến dưới 9:** Đã xử lý các góp ý chính; bảng đối chiếu/đóng góp có ít khoảng trống nhỏ, giải thích được.
* **5 đến dưới 7:** Xử lý góp ý một phần nhưng ít bằng chứng; đóng góp khai chung chung hoặc khó kiểm tra.
* **0 đến dưới 5:** Bỏ qua góp ý trọng yếu không giải thích; không có bảng đối chiếu hoặc bằng chứng đóng góp không phù hợp.

---

## 3. Quy tắc áp dụng nhất quán

* **Phiên bản chấm:** Báo cáo và code chấm trên bản đã nộp đúng phiên bản; $P$ ghi nhận tại buổi bảo vệ duy nhất của nhóm. Không lấy trung bình hai buổi báo cáo vì mỗi buổi có các nhóm khác nhau.
* **Tách bạch bằng chứng, không phạt trùng:** A2 chấm độ chính xác và bằng chứng trong báo cáo; B1 kiểm tra code thực tế; P2 kiểm tra demo và khả năng giải thích trong buổi bảo vệ. Cùng một hệ thống có thể cung cấp bằng chứng cho nhiều tiêu chí, nhưng không cộng thêm hình phạt ngoài các tiêu chí đã nêu cho cùng một lỗi.
* **Video dự phòng:** Là phương án đã yêu cầu khi lỗi mạng/API. Chấm theo bằng chứng và khả năng giải thích; không tự động cho 0 vì phải dùng video, cũng không coi video là đã xác minh live.
* **Cải tiến từ D2:** Cần thể hiện thay đổi từ D2 và bằng chứng sửa. Điểm số thực nghiệm tăng không phải điều kiện để được điểm cao; sửa một kết luận quá mạnh hoặc xác định rõ nguyên nhân thất bại cũng là tiến bộ có giá trị.
* **Hướng Research vs. Application:** Hai hướng giữ nguyên trọng số; áp dụng yêu cầu `RT1–RT4` hoặc `AT1–AT4` trong bộ requirements.
* *Research:* Cần external baseline và độ tin cậy phát hiện.
* *Application:* Cần kịch bản thật, robustness và giá trị vận hành.


* **Thay đổi phạm vi:** Các thay đổi phạm vi đã được giảng viên duyệt được xem xét theo phạm vi đó. Mọi ngoại lệ phải có ghi nhận; không tự bỏ yêu cầu tối thiểu hoặc âm thầm đổi mẫu số trọng số.
* **Liêm chính học thuật:** Xử lý sai phạm học thuật theo quy định môn học; bảng này không tự đặt thêm hình phạt toàn môn. Không dùng số liệu, nguồn hoặc đóng góp bịa làm bằng chứng đạt tiêu chí.

---

## 4. Đối chiếu với rubric chung C1–C5

| Chiều đánh giá trong hướng dẫn chung | Vị trí thể hiện trong rubric final này |
| --- | --- |
| **C1:** Architecture và technical difficulty | `A1`; bằng chứng triển khai ở `A2`/`B1` |
| **C2:** Implementation và demo | `A2`, `B1`, `P2` |
| **C3:** Evaluation và security | `A3`, `A4`; làm chủ kết quả trong `P3` |
| **C4:** Report và reproducibility | `A5`, `B2` |
| **C5:** Presentation, defense, contribution | `P1`, `P3`, `P4` và hệ số cá nhân có bằng chứng |

> *Ghi chú:* Bảng này đối chiếu nội dung, không phải một phép chấm thứ hai. Tài liệu chung có trọng số C1–C5 là `25/25/25/15/10` cho toàn đồ án, đồng thời nêu cơ cấu final `60/20/20`. Bộ này chọn cơ cấu theo sản phẩm để tính riêng $F$. Không cộng hai bảng trọng số, không tuyên bố phép phân rã mới bảo toàn từng tỷ lệ C1–C5.

---

## 5. Ghi nhận nhận xét và góp ý bắt buộc

* **Nhận xét chi tiết theo bằng chứng:** Mỗi nhóm có danh sách điểm mạnh, hạn chế và nhận xét cuối. Đối chiếu bảng phản hồi góp ý Proposal/D2, ghi việc đã làm/chưa làm và bằng chứng. Mỗi nhận xét chỉ rõ tiêu chí, trang/commit/log và lý do chấm (không chỉ ghi nhận xét chung như *"cần cải thiện evaluation"*).
* **Điều chỉnh điểm cá nhân:** Dùng contribution statement, đánh giá nội bộ, sản phẩm thực tế và hỏi đáp. Không dùng số commit như thước đo duy nhất và không trừ lặp cùng một vấn đề đóng góp ở nhiều bước mà không giải thích.