# MathExam — Nền tảng Nạp Đề & Phòng Luyện Thi Toán Trực Tuyến (THPT 2025 & TSA HUST)

Ứng dụng web học thuật gồm **2 không gian chuyển tiếp mượt mà** (tương thích hoàn toàn SPA Routing trên Netlify):

- **`/` — Web Nạp Đề Từ File**: Kéo thả hoặc chọn cặp **File Đề thi + File Đáp án**, tự động nhận diện đề **THPT Quốc gia 2025** hay **TSA ĐHBK Hà Nội** từ tên file và nội dung văn bản (`.txt`, `.json`, `.tex`, `.md`).
- **`/phong-luyen-thi` — Phòng Luyện Thi (Kho đề Dạy Thêm)**: Cổng luyện thi chính thức sử dụng bộ đề thật từ dự án **`bo-de-toan-thpt-tsa`** với **3 đề THPT (22 câu)** và **3 đề TSA (40 câu)**, đầy đủ hình vẽ SVG, bảng biến thiên, lời giải KaTeX và lưu lịch sử điểm cá nhân trên trình duyệt.

## 1. Hai hệ kỳ thi chuẩn quy chế thực tế

| Tiêu chí | **THPT Quốc gia — Toán 2025 (Bộ GD&ĐT)** | **TSA — Tư duy Toán học (ĐHBK Hà Nội / HUST)** |
| :--- | :--- | :--- |
| **Thời gian quy định** | **90 phút cố định** (khóa, tự nộp khi về `00:00`) | **60 phút cố định** (khóa, tự nộp khi về `00:00`) |
| **Kho đề thật tích hợp** | **3 đề × 22 câu = 66 câu** (Sở GD&ĐT Hà Nội, Thanh Hóa, Nghệ An):<br>• Phần I: 12 câu ABCD (`0,25đ/câu = 3,00đ`)<br>• Phần II: 4 câu Đúng/Sai 4 ý `a–d` (`1,00đ/câu = 4,00đ`)<br>• Phần III: 6 câu Trả lời ngắn (`0,50đ/câu = 3,00đ`) | **3 đề × 40 câu = 120 câu** (Đợt 1 – Kíp 1, 2, 3), trộn đa dạng dạng thi máy:<br>• Trắc nghiệm 1 đáp án (`mcq`)<br>• **Chọn nhiều đáp án đúng** (`multi_select`, vd Đề TSA 02 Câu 16)<br>• Đúng / Sai theo cột linh hoạt **2–4 ý `(1)–(4)`** (`true_false`)<br>• Trả lời ngắn **1 ô & nhiều ô `(1), (2)`** (`short_answer`)<br>• Kéo thả điền chỗ trống (`drag_drop`) |
| **Hình vẽ & Bảng biểu** | Bảng biến thiên, bảng tần số ghép nhóm, đồ thị $f'(x)$, hình hộp, hình chóp, vòm parabol, đồ thị trọng số (SVG Dark-mode aware) | Hình nón, hình chóp, vòm parabol, bảng biến thiên, đồ thị $f'(x)$, lưới đường đi $m \times n$, bảng số liệu (SVG Dark-mode aware) |
| **Quy chế chấm điểm** | **Thang 10,00đ** · Bậc thang Phần II (`1 ý: 0,10đ · 2 ý: 0,25đ · 3 ý: 0,50đ · 4 ý: 1,00đ`) | **Thang 40,00đ** (`1,00đ/câu`) · **All-or-Nothing** (đúng toàn bộ các ý/ô trong câu mới được tính điểm) |

## 2. Bộ công cụ phòng thi (Exam Toolkit)

- **Bút bôi vàng an toàn với KaTeX (3 màu + Tẩy)**: Thuần React declarative `<mark>` (không thao tác DOM trực tiếp), giữ nguyên công thức KaTeX ở cả Light & Dark mode.
- **Đánh dấu 2 trạng thái**: **Xem lại** (hổ phách) và **Chưa làm được** (tím), kết hợp **bộ lọc nhanh ngay trên bảng 22–40 câu hỏi** (`Tất cả`, `Chưa làm`, `Xem lại`, `Chưa làm được`).
- **Gạch bỏ phương án loại trừ (Strikethrough)** cho câu trắc nghiệm 1 đáp án & chọn nhiều đáp án.
- **Giấy nháp nhanh (Scratchpad)** chèn nhanh ký hiệu toán (`π, √, ≤, ≥, ≠, ±, ∞, ∫, →`), thu gọn không mất nội dung, chuyển chỉ đọc sau khi nộp bài.
- **Chỉnh cỡ chữ (`A-` / `A` / `A+`)** và **chuyển đổi chế độ xem Danh sách ↔ Từng câu một** (`Alt + ← / →`).
- **Lưu lịch sử luyện thi (`localStorage`)**: Thống kê số đề đã xong, điểm trung bình THPT/TSA, điểm cao nhất và số lượt làm từng đề.

## 3. Công nghệ & Kiểm thử

- **React 19** + **TypeScript** + **Vite** + **Tailwind CSS v4** (`@tailwindcss/vite`)
- **KaTeX** (`katex`) + **Lucide React** (`lucide-react`)
- **Vitest** (`vitest`) — 34 unit tests kiểm thử toàn vẹn 6 đề thật (186 câu hỏi & >2.800 công thức KaTeX strict mode), luật chấm THPT/TSA, nhận diện file, highlight và lưu lịch sử luyện thi.

## 4. Chạy cục bộ & Triển khai Netlify

Yêu cầu **Node.js 18+** và **npm**.

```bash
# Cài đặt thư viện
npm install

# Khởi chạy máy chủ phát triển
npm run dev

# Chạy toàn bộ kiểm thử đơn vị (Vitest)
npm test

# Biên dịch bản production
npm run build
```

Tệp [`netlify.toml`](./netlify.toml) đã cấu hình sẵn SPA fallback (`/* -> /index.html`, HTTP 200) để đường dẫn trực tiếp `/phong-luyen-thi`, `/phong-luyen-thi/thpt`, `/phong-luyen-thi/tsa` hoạt động mượt mà khi tải lại trang trên Netlify.
