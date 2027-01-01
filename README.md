# MathExam — Nền tảng Thi Toán Trực Tuyến Chuẩn Quy Chế (THPT 2025 & TSA HUST)

Ứng dụng web phòng thi Toán trực tuyến hỗ trợ riêng biệt hai kỳ thi lớn tại Việt Nam — **THPT Quốc gia 2025 (Bộ GD&ĐT)** và **Đánh giá Tư duy TSA — Tư duy Toán học (ĐHBK Hà Nội / HUST)** — với nhận diện loại đề tự động từ file tải lên, khóa cứng thời gian thi thật, hiển thị công thức **KaTeX**, bộ công cụ phòng thi và chấm điểm tự động kèm lời giải chi tiết.

## Tính năng nổi bật

### 1. Hai chế độ kỳ thi chuẩn quy chế thực tế

| Tiêu chí | **THPT Quốc gia — Toán 2025 (Bộ GD&ĐT)** | **TSA — Tư duy Toán học (ĐHBK Hà Nội)** |
| :--- | :--- | :--- |
| **Thời gian quy định** | **90 phút cố định** (khóa, tự nộp khi về `00:00`) | **60 phút cố định** (khóa, tự nộp khi về `00:00`) |
| **Cấu trúc đề mẫu** | **22 câu — 3 Phần** (đúng chuẩn thật):<br>• Phần I: 12 câu ABCD (`0,25đ/câu = 3,00đ`)<br>• Phần II: 4 câu Đúng/Sai 4 ý (`1,00đ/câu = 4,00đ`)<br>• Phần III: 6 câu Trả lời ngắn (`0,50đ/câu = 3,00đ`) | **20 câu mẫu × 2,00đ** (quy chuẩn đề thật 40 câu) trộn đều **5 dạng câu hỏi trên máy**:<br>• Trắc nghiệm 1 đáp án (`mcq`)<br>• **Chọn nhiều đáp án đúng** (`multi_select`)<br>• Đúng / Sai theo cột (`true_false`)<br>• Trả lời ngắn (`short_answer`)<br>• Kéo thả điền khuyết & ghép cặp (`drag_drop`) |
| **Quy chế chấm điểm** | **Thang 10,00đ** · Bậc thang Đúng/Sai (`1 ý: 0,10đ · 2 ý: 0,25đ · 3 ý: 0,50đ · 4 ý: 1,00đ`) | **Thang 40,00đ** · **All-or-Nothing** (đúng toàn bộ các ý trong câu mới được tính điểm) |

### 2. Tự động nhận diện kỳ thi khi nạp file
- Hỗ trợ nạp **2 file** (**File Đề thi** + **File Đáp án**), kèm nút điền nhanh cặp file mẫu theo kỳ thi đang chọn.
- Tự động phân tích tên file (bỏ dấu tiếng Việt) và nội dung văn bản (`.txt`, `.json`, `.tex`, `.md` ≤ 256 KB) qua `src/utils/examDetector.ts` để tự động chuyển giữa **THPT 2025** và **TSA HUST** kèm thông báo xác nhận.

### 3. Bộ công cụ phòng thi (Exam Toolkit)
- **Bút bôi vàng an toàn với KaTeX (3 màu + Tẩy)**: Bôi đen văn bản và công thức trong đề/mệnh đề bằng 3 màu (`Vàng`, `Xanh`, `Hồng`) thuần React declarative `<mark>` (không thao tác DOM trực tiếp, giữ nguyên KaTeX ở cả Light & Dark mode), kèm chế độ **Tẩy** và **Xóa tất cả**.
- **Đánh dấu 2 trạng thái**: Phân tách rõ **Xem lại** (màu hổ phách) và **Chưa làm được** (màu tím), tích hợp **bộ lọc nhanh ngay trên bảng câu hỏi** (`Tất cả`, `Chưa làm`, `Xem lại`, `Chưa làm được`).
- **Gạch bỏ phương án loại trừ (Strikethrough)**: Gạch mờ phương án sai ở câu trắc nghiệm 1 đáp án và chọn nhiều đáp án.
- **Giấy nháp nhanh (Scratchpad)**: Panel nổi hỗ trợ chèn nhanh ký hiệu toán (`π, √, ≤, ≥, ≠, ±, ∞, ∫, →`), thu gọn không mất nội dung, chuyển chỉ đọc sau khi nộp bài.
- **Chỉnh cỡ chữ (`A-` / `A` / `A+`)** và **chuyển đổi chế độ xem Danh sách ↔ Từng câu một** (hỗ trợ phím tắt `Alt + ← / →`).
- **Chế độ Sáng / Tối (Light / Dark Mode)** lưu trong `localStorage` không nháy màn hình, thiết kế đáp ứng từ mobile `375px` đến desktop `1440px`.

## Công nghệ sử dụng

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **KaTeX** (`katex`) + **Lucide React** (`lucide-react`)
- **Vitest** (`vitest`) — 32 unit tests kiểm thử bộ đề, bộ máy chấm điểm THPT/TSA, nhận diện file và xử lý highlight

## Chạy cục bộ (Local Development)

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

# Xem trước bản production cục bộ
npm run preview
```

## Triển khai lên Netlify (Git Deploy)

Dự án đã cấu hình sẵn [`netlify.toml`](./netlify.toml) với lệnh build, thư mục xuất bản `dist`, SPA fallback (`/* -> /index.html`, HTTP 200) và các HTTP security headers.

1. Đẩy mã nguồn lên kho Git (GitHub / GitLab / Bitbucket).
2. Đăng nhập [Netlify](https://app.netlify.com/) và chọn **Add new site → Import an existing project**.
3. Kết nối kho Git chứa dự án này. Netlify sẽ tự động áp dụng cấu hình từ `netlify.toml`.
4. Nhấn **Deploy site** để phát hành.
