# HỆ SINH THÁI SO GIÁ (SO GIA ECOSYSTEM)
## Autonomous Intent-Exchange & Valuation Intelligence Swarm
*Mã thương mại quốc tế: **Project Nexus-Val***  
*Kho mã nguồn chính thức: [https://github.com/linhgotech/sogia_ecosystem_v1](https://github.com/linhgotech/sogia_ecosystem_v1)*

---

## 1. TỔNG QUAN HỆ SINH THÁI & MÔ HÌNH HẠ TẦNG CLOUD
Hệ sinh thái So Giá (Project Nexus-Val) được cơ cấu và quy hoạch tối ưu trên bộ 3 nền tảng Cloud hiện đại hàng đầu thế giới:

```
                  ┌─────────────────────────────────────────────────────────┐
                  │                 NGƯỜI DÙNG & DOANH NGHIỆP               │
                  └────────────────────────────┬────────────────────────────┘
                                               │ HTTPS / Edge CDN
                                               ▼
         ┌────────────────────────────────────────────────────────────────────────┐
         │                    FRONTEND: VERCEL.COM (Next.js 15)                  │
         │  - Tối ưu SEO Server Components & ISR (Incremental Static Regeneration) │
         │  - Phân hệ B2C: SoiDeal (Soi lịch sử giá 90 ngày, bóc trần giá ảo)     │
         │  - Phân hệ B2B: ValDex (Tra cứu tài sản so sánh, modal VietQR tự động) │
         │  - Bảo mật: Strict HSTS, CSP, X-Frame-Options DENY, No-Sniff           │
         └─────────────────────────────────────┬──────────────────────────────────┘
                                               │ RESTful API / JSON-LD / Webhook
                                               ▼
         ┌────────────────────────────────────────────────────────────────────────┐
         │                    BACKEND: RENDER.COM (Singapore AP-SE-1)            │
         │  - Cụm Web Service Node.js/TypeScript (Express/NestJS) - Ping < 30ms    │
         │  - Cụm Background Worker: Scraper Swarm phân tán & Hàng đợi BullMQ     │
         │  - Xử lý Webhook SePAY: Nhận diện biến động số dư VietQR < 2s          │
         │  - Bảo mật: Timing-Safe HMAC, Chống Replay Attack, Signed URL Token    │
         └───────────────────────┬────────────────────────┬───────────────────────┘
                                 │                        │
               Connection Pooler │ (Port 6543)            │ WORM Storage API / Signed URL
                                 ▼                        ▼
         ┌────────────────────────────────────────────────────────────────────────┐
         │                  DATABASE: SUPABASE.COM (PostgreSQL 16)                │
         │  - pgvector: Đối soát tương đồng thông số kỹ thuật (Cosine Distance)   │
         │  - Row Level Security (RLS): Phân quyền nghiêm ngặt Anon vs Service    │
         │  - Storage Buckets: 'evidence-snapshots' (WORM) & 'dossier-reports'    │
         │  - Dây chuyền toàn vẹn: Merkle Root Hash + Tem thời gian RFC 3161 TSA  │
         └────────────────────────────────────────────────────────────────────────┘
```

---

## 2. GIẢI THUẬT BẢO MẬT CAO CẤP HIỆN ĐẠI NHẤT (SECURITY ARCHITECTURE)

### 2.1. Xác Thực Webhook Chống Tấn Công Kênh Thời Gian (Timing-Safe HMAC Verification)
- **Vấn đề:** Các thuật toán so sánh chuỗi thông thường (`a === b`) có độ trễ thay đổi tùy theo vị trí ký tự sai đầu tiên, khiến hacker có thể dùng kỹ thuật *Timing Attack* để giải mã Secret Key.
- **Giải pháp:** Sử dụng hàm nguyên thủy `crypto.timingSafeEqual` kết hợp HMAC-SHA256 để so sánh chuỗi nhị phân với thời gian thực thi hằng số ($O(1)$ constant time), triệt tiêu hoàn toàn nguy cơ rò rỉ khóa trên cổng thanh toán SePAY.

### 2.2. Bộ Lọc Chống Tấn Công Phát Lại (Idempotency & Anti-Replay Defense)
- **Vấn đề:** Ngân hàng hoặc bên thứ ba gửi lại Webhook nhiều lần do lỗi mạng, dẫn đến nguy cơ ghi nhận trùng lặp giao dịch.
- **Giải pháp:** Mỗi giao dịch ngân hàng đến được băm chữ ký số `SHA256(content + transferAmount + referenceCode)`. Hệ thống kiểm tra khóa độc bản trong bảng `webhook_idempotency_keys` và bộ nhớ đệm. Nếu chữ ký đã tồn tại, hệ thống trả về kết quả thành công tức thì mà không lặp lại tiến trình mở khóa hay xuất hóa đơn.

### 2.3. Liên Kết Tải Hồ Sơ Ký Số Có Thời Hạn (Ephemeral Signed URL Token)
- **Vấn đề:** Tránh việc người mua chia sẻ đường link tải file PDF hồ sơ chứng lý ra bên ngoài hoặc bị quét tự động (hotlinking).
- **Giải pháp:** Khi đơn hàng hoàn tất, hệ thống cấp phát một Token ký số `HMAC-SHA256(orderCode + expiresAt, SECRET)` có thời hạn hiệu lực chính xác **15 phút (900 giây)**. Máy chủ xác thực chữ ký mật mã trước khi cho phép đọc và tải luồng dữ liệu hồ sơ.

### 2.4. Dây Chuyền Bảo Chứng Chứng Cứ Bất Biến (Merkle Chain of Custody)
- **Vấn đề:** Nguy cơ bằng chứng giá bị nghi ngờ là can thiệp Photoshop hoặc sửa đổi dữ liệu sau khi thu thập.
- **Giải pháp:** Mỗi tài sản so sánh được liên kết mã băm theo cơ chế Merkle Chain:
  $$\text{Hash}_n = \text{SHA-256}(\text{Hash}_{n-1} \parallel \text{SourceURL} \parallel \text{NetPrice} \parallel \text{Timestamp} \parallel \text{ScreenshotSHA256})$$
  Bằng chứng được lưu trữ trên Bucket Supabase Storage cấu hình chế độ **WORM (Write Once, Read Many)** - tuyệt đối không thể ghi đè hoặc chỉnh sửa.

### 2.5. Cơ Chế Chống Chặn Bot & Xoay Vòng Proxy Phân Tán
- Cụm Scraper phân tán tích hợp Fingerprint Masking: Làm giả Canvas Noise, WebGL Vendor Masking, AudioContext Jitter và luân phiên User-Agent kết hợp Residential Proxy để cào dữ liệu ổn định từ Shopee, TikTok Shop, Lazada, 1688 mà không bị Cloudflare / WAF chặn.

---

## 3. HƯỚNG DẪN CẤU HÌNH CHI TIẾT TRÊN CÁC NỀN TẢNG

### BƯỚC 1: CẤU HÌNH SUPABASE (DATABASE & STORAGE)
1. Đăng nhập vào [https://supabase.com](https://supabase.com) và tạo một Project mới (chọn khu vực `Singapore` để tối ưu tốc độ).
2. Mở mục **SQL Editor** trong Supabase Dashboard.
3. Sao chép toàn bộ nội dung file [database/supabase_migration.sql](file:///c:/Users/THINKPAD/Documents/FAMILY/SOGIA_ECOSYSTEM/database/supabase_migration.sql) và dán vào SQL Editor, sau đó bấm **Run**.
   - Kịch bản sẽ tự động bật các extensions `vector`, `uuid-ossp`, `pgcrypto`.
   - Tạo toàn bộ bảng dữ liệu, cấu hình chỉ mục GIN, HNSW vector.
   - Kích hoạt chính sách Row Level Security (RLS) bảo vệ từng hàng dữ liệu.
   - Tạo 2 Storage Buckets: `evidence-snapshots` (public read-only) và `dossier-reports` (private).
   - Nạp sẵn bộ dữ liệu mẫu hợp chuẩn Tiêu chuẩn 08 cho máy kéo Yanmar EF494T và Kubota L5018.
4. Lấy các thông số kết nối tại **Project Settings**:
   - **Database Connection String:** Chọn `Transaction Pooler` (Port 6543) dạng:  
     `postgres://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true`
   - **API URL & Keys:** Lấy `Project URL`, `anon public key` và `service_role secret key`.

---

### BƯỚC 2: CẤU HÌNH RENDER.COM (BACKEND API & WORKER)
1. Đăng nhập vào [https://render.com](https://render.com).
2. Chọn **New +** ➔ **Blueprint**.
3. Kết nối với kho GitHub `https://github.com/linhgotech/sogia_ecosystem_v1`.
4. Render sẽ tự động đọc file [render.yaml](file:///c:/Users/THINKPAD/Documents/FAMILY/SOGIA_ECOSYSTEM/render.yaml) và khởi tạo:
   - Web Service `sogia-backend-api` (Cổng 4000, Healthcheck: `/api/health`).
   - Background Worker `sogia-crawler-worker`.
5. Điền các biến môi trường (Environment Variables) trong giao diện Render:
   - `DATABASE_URL`: Connection string Supabase lấy ở Bước 1.
   - `SUPABASE_URL`: URL project Supabase.
   - `SUPABASE_SERVICE_ROLE_KEY`: Khóa secret service_role Supabase.
   - `SEPAY_WEBHOOK_SECRET`: Khóa bí mật cấu hình trên SePAY (ví dụ: `SePay_Secret_2026`).
   - `CORS_ORIGIN`: Điền domain frontend Vercel (ví dụ: `https://sogia-ecosystem-v1.vercel.app,https://sogia.vn`).
6. Bấm **Apply**. Sau khi build xong, bạn sẽ nhận được đường dẫn API Backend (ví dụ: `https://sogia-backend-api.onrender.com`).

---

### BƯỚC 3: CẤU HÌNH VERCEL.COM (FRONTEND NEXT.JS 15)
1. Đăng nhập vào [https://vercel.com](https://vercel.com).
2. Bấm **Add New...** ➔ **Project**.
3. Import kho lưu trữ `https://github.com/linhgotech/sogia_ecosystem_v1`.
4. Trong phần thiết lập Project:
   - **Framework Preset:** `Next.js`.
   - **Root Directory:** Chọn `apps/web` (hoặc để trống nếu dùng `vercel.json` ở thư mục gốc).
5. Thêm các Biến Môi Trường (Environment Variables):
   - `NEXT_PUBLIC_API_URL`: URL Render Backend (ví dụ: `https://sogia-backend-api.onrender.com`).
   - `INTERNAL_API_URL`: URL Render Backend (ví dụ: `https://sogia-backend-api.onrender.com`).
6. Bấm **Deploy**. Vercel sẽ tự động tối ưu hóa Server Components, Edge CDN và kích hoạt HTTPS bảo mật với các headers nghiêm ngặt.

---

### BƯỚC 4: KẾT NỐI CỔNG THANH TOÁN VIETQR (SEPAY)
1. Đăng nhập tài khoản [https://sepay.vn](https://sepay.vn).
2. Tạo Webhook mới và điền:
   - **URL Webhook:** `https://sogia-backend-api.onrender.com/api/v1/webhooks/sepay-payment`
   - **Phương thức:** `POST`.
   - **Khóa xác thực (API Key/Bearer):** Điền giá trị trùng với `SEPAY_WEBHOOK_SECRET` trên Render.
3. Khi người dùng quét mã VietQR 150.000 VNĐ (với nội dung dạng `SOGIA889124`), SePAY sẽ kích hoạt Webhook trong vòng `< 2 giây`, hệ thống mở khóa tải hồ sơ kiểm toán PDF và tự động phát hành hóa đơn điện tử VAT 0%.

---

## 4. TỰ ĐỘNG CẬP NHẬT LÊN GITHUB (CI/CD WORKFLOW)
Mọi thay đổi khi được đẩy lên nhánh `main` của repository [https://github.com/linhgotech/sogia_ecosystem_v1](https://github.com/linhgotech/sogia_ecosystem_v1) sẽ kích hoạt quy trình tự động:
1. **GitHub Actions (`.github/workflows/deploy.yml`):**
   - Tự động chạy Unit Test, Typecheck và Build thử nghiệm cả 2 phân hệ Backend & Frontend.
2. **Render Auto-Deploy:**
   - Render tự động lắng nghe commit mới trên nhánh `main`, tiến hành build lại và rolling-update không gây gián đoạn dịch vụ (Zero-Downtime Deployment).
3. **Vercel Auto-Deploy:**
   - Vercel tự động build và cập nhật bản xem trước (Preview) hoặc triển khai thẳng lên Production với mạng lưới toàn cầu.
