# HỆ SINH THÁI SO GIÁ (SO GIA ECOSYSTEM)
## Autonomous Intent-Exchange & Valuation Intelligence Swarm
*Mã thương mại quốc tế: **Project Nexus-Val***  
*Kho mã nguồn chính thức: [https://github.com/linhgotech/sogia_ecosystem_v1](https://github.com/linhgotech/sogia_ecosystem_v1)*

---

## 1. TỔNG QUAN HẠ TẦNG CLOUD TỐI ƯU CHI PHÍ ($0 VẬN HÀNH)
Hệ sinh thái được cấu hình để chạy **hoàn toàn miễn phí 100%** hoặc chi phí tối thiểu trên bộ 3 nền tảng Cloud hiện đại:

1. **Database:** [Supabase.com](https://supabase.com) (Gói Free: 500MB Database, 1GB File Storage WORM, pgvector, RLS).
2. **Backend API & Crawler:** [Render.com](https://render.com) (**Web Service - Gói Free 100%**, tích hợp ngầm cụm cào dữ liệu trong cùng tiến trình Node.js).
3. **Frontend Web:** [Vercel.com](https://vercel.com) (Gói Hobby Free 100%, Next.js 15 App Router, Edge Network toàn cầu).

---

## 2. HƯỚNG DẪN THIẾT LẬP CHI TIẾT TRÊN RENDER.COM (NEW ➔ WEB SERVICE)

> [!TIP]
> Thay vì dùng tính năng *Blueprint* (vốn có thể kích hoạt dịch vụ trả phí hoặc yêu cầu thẻ visa), bạn tạo trực tiếp **Web Service (Free Instance Type)** theo đúng các bước dưới đây để được **miễn phí 100%**.

### Các Bước Cấu Hình Từng Trường (Field-by-Field):

1. Đăng nhập [https://dashboard.render.com](https://dashboard.render.com).
2. Bấm nút **New +** ở góc trên cùng bên phải ➔ Chọn **Web Service**.
3. Chọn mục **Build and deploy from a Git repository** ➔ Kết nối với kho:  
   `https://github.com/linhgotech/sogia_ecosystem_v1`
4. Điền các trường thông số như sau:

| Tên Trường (Field) | Giá Trị Cần Điền | Giải Thích Chi Tiết |
| :--- | :--- | :--- |
| **Name** | `sogia-backend-api` | Tên dịch vụ trên Render (tùy chọn) |
| **Region** | `Singapore (Southeast Asia)` | **Bắt buộc**: Tối ưu độ trễ ping về Việt Nam (< 30ms) |
| **Branch** | `main` | Nhánh chứa mã nguồn chính thức |
| **Root Directory** | `apps/api` | **Rất quan trọng**: Trỏ trực tiếp vào thư mục backend API |
| **Runtime** | `Node` | Môi trường thực thi Node.js LTS |
| **Build Command** | `npm install && npm run build` | Lệnh cài đặt dependencies và biên dịch TypeScript |
| **Start Command** | `npm start` | Khởi động máy chủ Node.js (`dist/main.js`) |
| **Instance Type** | **Free ($0/month)** | **Chọn gói Free** để không phát sinh chi phí |

*(Lưu ý: Nếu bạn để trống ô Root Directory thì Build Command sẽ là `npm run build:api` và Start Command là `npm run start:api`).*

5. Mở rộng phần **Advanced** (Cài đặt nâng cao):
   - **Health Check Path:** Điền `/api/health` (Render sẽ thăm dò đường dẫn này để xác nhận máy chủ đã hoạt động ổn định).
   - **Auto-Deploy:** Chọn `Yes` (Tự động cập nhật khi bạn push code lên GitHub).

6. Thêm các Biến Môi Trường tại mục **Environment Variables** (Add Environment Variable):

| Key | Value Mẫu | Ghi Chú |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Môi trường chạy chính thức |
| `DATABASE_URL` | `postgres://postgres.[REF]:[PASS]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true` | Chuỗi Transaction Pooler Supabase (Port 6543) |
| `SUPABASE_URL` | `https://[YOUR-PROJECT-REF].supabase.co` | Lấy tại Project Settings Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsIn...` | Khóa bí mật service_role tại Supabase |
| `SEPAY_WEBHOOK_SECRET` | `SePay_Secret_2026_Secure` | Khóa bí mật tự đặt (để cấu hình trên SePAY) |
| `JWT_SECRET` | `NexusVal_Secret_Master_Key_2026` | Khóa ký số token tải file PDF 15 phút |
| `CORS_ORIGIN` | `https://sogia.vn,https://valdex.vn,https://*.vercel.app,http://localhost:3000` | Danh sách domain được phép gọi API |

7. Bấm **Create Web Service**.  
   Render sẽ tự động kéo code, build và cấp cho bạn một domain HTTPS miễn phí có dạng:  
   👉 `https://sogia-backend-api.onrender.com`

---

## 3. BÍ QUYẾT GIỮ SERVER RENDER FREE HOẠT ĐỘNG 24/7 (CHỐNG SPIN-DOWN)

> [!NOTE]
> Gói Render Free sẽ tự động "ngủ" (spin-down) sau 15 phút nếu không có lượt truy cập, khiến lượt khách đầu tiên phải đợi khoảng 30s để thức dậy (Cold Start).

**Cách duy trì máy chủ thức 24/7 hoàn toàn miễn phí:**
1. Đăng ký tài khoản miễn phí tại [https://cron-job.org](https://cron-job.org) hoặc [https://uptimerobot.com](https://uptimerobot.com).
2. Tạo một tác vụ ping (Monitor) dạng `HTTP GET`:
   - URL: `https://sogia-backend-api.onrender.com/api/health`
   - Chu kỳ: **Mỗi 10 phút / 1 lần**.
3. Render sẽ liên tục nhận request kiểm tra sức khỏe và duy trì trạng thái hoạt động 24/7 mà không tốn một đồng chi phí nào!

---

## 4. TỔNG QUAN 5 GIẢI THUẬT BẢO MẬT ĐƯỢC TÍCH HỢP

1. **Timing-Safe HMAC Verification:** Loại bỏ hoàn toàn tấn công kênh thời gian bằng `crypto.timingSafeEqual`.
2. **Idempotency & Anti-Replay Filter:** Khóa chống phát lại giao dịch SePAY bằng chữ ký số SHA-256 độc bản.
3. **Ephemeral Signed Download Gate:** Token tải hồ sơ PDF ký số HMAC-SHA256 chỉ có hiệu lực 15 phút.
4. **Merkle Chain of Custody & WORM Storage:** Bằng chứng giá băm nối chuỗi Merkle không thể làm giả hay can thiệp Photoshop.
5. **Supabase Row Level Security (RLS):** Phân quyền nghiêm ngặt giữa khách vãng lai và quyền Admin Backend.

---

## 5. KẾT NỐI VỚI VERCEL.COM VÀ SEPAY

1. **Trên Vercel:**  
   Thêm biến môi trường:  
   `NEXT_PUBLIC_API_URL = https://sogia-backend-api.onrender.com`  
   `INTERNAL_API_URL = https://sogia-backend-api.onrender.com`
2. **Trên SePAY:**  
   Webhook URL: `https://sogia-backend-api.onrender.com/api/v1/webhooks/sepay-payment`  
   API Key: Điền đúng giá trị `SEPAY_WEBHOOK_SECRET`.
