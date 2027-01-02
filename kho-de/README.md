# Kho Đề Toán (`kho-de/`)

Thư mục lưu trữ toàn bộ ngân hàng đề luyện thi Toán của **MathExam**, đồng bộ trực tiếp từ project **`Dạy Thêm`** (`C:\Users\hungm\Documents\Dạy Thêm\bo-de-toan-thpt-tsa`).

## Cấu trúc thư mục

- `kho-de/toan-thpt/`: **Toán THPT Quốc gia (Bộ GD&ĐT 2025–2026)**
  - Quy chuẩn: `22 câu / 90 phút cố định / Thang 10,00 điểm` (3 Phần: 12 ABCD · 4 Đúng/Sai 4 ý bậc thang · 6 Trả lời ngắn).
  - Hiện đã số hóa hoàn chỉnh kèm hình vẽ SVG & lời giải KaTeX: **Đề 01 → Đề 08** (176 câu).
  - `catalog.json`: danh mục đầy đủ **50 bộ đề** (`De_THPT_01.pdf` → `De_THPT_50.pdf`).
- `kho-de/toan-tsa-hust/`: **Toán TSA — Tư duy Toán học (ĐHBK Hà Nội / HUST 2026)**
  - Quy chuẩn: `40 câu / 60 phút cố định / Thang 40,00 điểm` (1,00đ/câu, All-or-Nothing; đủ các dạng thi máy: ABCD, Chọn nhiều đáp án, Đúng/Sai 2–4 ý, Điền đáp số 1–2 ô, Kéo thả ô trống).
  - Hiện đã số hóa hoàn chỉnh kèm hình vẽ SVG & lời giải KaTeX: **Đề 01 → Đề 08** (320 câu).
  - `catalog.json`: danh mục đầy đủ **50 bộ đề** (`De_TSA_01.pdf` → `De_TSA_50.pdf`).

## Cách mở rộng thêm đề
Mỗi lần nạp thêm đề từ `Dạy Thêm`:
1. Thêm `thptXX.ts` vào `kho-de/toan-thpt/` (hoặc `tsaXX.ts` vào `kho-de/toan-tsa-hust/`).
2. Đăng ký vào `index.ts` và cập nhật `status: "ready"` + `readySets` trong `catalog.json`.
3. Chạy `npm test` (tự động kiểm định tổng điểm, ID duy nhất và KaTeX strict cho mọi câu hỏi) và `npm run build`.
