# MathExam — Nền tảng Thi Toán Trực Tuyến (Demo)

Ứng dụng web demo tương tác cho phép tải lên đề thi mẫu (PDF / DOCX) và làm bài thi Toán 12 theo cấu trúc **4 phần chuẩn THPT 2025** với hiển thị công thức toán học **KaTeX**, đồng hồ đếm ngược, bảng điều hướng câu hỏi, chế độ sáng/tối và chấm điểm tự động kèm lời giải chi tiết.

## Tính năng chính

- **Cấu trúc đề thi Toán 12 (12 câu — thang điểm 10,00)**:
  - **Phần I — Trắc nghiệm nhiều lựa chọn** (4 câu × 0,50đ = 2,00đ)
  - **Phần II — Trắc nghiệm Đúng / Sai theo cột** (3 câu × 1,00đ = 3,00đ) — chấm chuẩn bậc điểm THPT 2025 (`1 ý = 0,10đ`, `2 ý = 0,25đ`, `3 ý = 0,50đ`, `4 ý = 1,00đ`)
  - **Phần III — Trả lời ngắn** (3 câu × 1,00đ = 3,00đ) — chuẩn hóa thông minh dấu phẩy `,` / chấm `.`, khoảng trắng, dấu trừ Unicode `−` và số 0 vô nghĩa
  - **Phần IV — Kéo thả tương tác** (2 câu × 1,00đ = 2,00đ) — điền khuyết và ghép cặp (`0,25đ` / vị trí đúng)
- **Hiển thị công thức toán học sắc nét** với **KaTeX** (`$...$` nội dòng và `$$...$$` hiển thị khối)
- **Giao diện hỗ trợ Dark Mode** không nháy màn hình (lưu trạng thái trong `localStorage`)

## Công nghệ sử dụng

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **KaTeX** (`katex`) + **Lucide React** (`lucide-react`)
- **Vitest** (`vitest`) cho kiểm thử đơn vị bộ máy chấm điểm

## Chạy cục bộ (Local Development)

Yêu cầu **Node.js 18+** và **npm**.

```bash
# Cài đặt thư viện
npm install

# Khởi chạy máy chủ phát triển
npm run dev

# Chạy kiểm thử đơn vị (Vitest)
npm test

# Biên dịch bản production
npm run build

# Xem trước bản production cục bộ
npm run preview
```

## Triển khai lên Netlify (Git Deploy)

Dự án đã được cấu hình sẵn tệp [`netlify.toml`](./netlify.toml) với lệnh build, thư mục xuất bản `dist`, quy tắc SPA fallback (`/* -> /index.html`, HTTP 200) và các HTTP security headers.

1. Đẩy mã nguồn lên kho Git (GitHub / GitLab / Bitbucket).
2. Đăng nhập [Netlify](https://app.netlify.com/) và chọn **Add new site → Import an existing project**.
3. Kết nối kho Git chứa dự án này. Netlify sẽ tự động đọc cấu hình từ `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Nhấn **Deploy site** để phát hành.
