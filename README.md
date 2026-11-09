# HỆ SINH THÁI SO GIÁ (SO GIA ECOSYSTEM)
## Autonomous Intent-Exchange & Valuation Intelligence Swarm
*Mã thương mại quốc tế: **Project Nexus-Val***

---

## 1. TỔNG QUAN HỆ SINH THÁI
Hệ sinh thái So Giá (Project Nexus-Val) là nền tảng công nghệ kép vận hành theo triết lý **Ao Cá Do Thái & Zero-Trust**, tự động điều phối ý định mua sắm và tạo lập dữ liệu thẩm định giá độc lập:

1. **Phân hệ B2C - SoiDeal (So Giá Tiêu Dùng):**
   - Đào ao gom triệu lượt truy cập bằng tiện ích bóc trần giá ảo, lịch sử giá 90 ngày, bóc tách đánh giá seeding rác.
   - Đánh chặn ý định mua sắm: Điều hướng sang các tổng kho sỉ và gian hàng chính ngạch rẻ hơn qua link **Affiliate Deeplink** đa sàn (Shopee, TikTok Shop, Lazada).
2. **Phân hệ B2B - ValDex (Dữ Liệu Thẩm Định Giá Chuẩn Kiểm Toán):**
   - Biến dữ liệu thị trường thu thập thành bộ hồ sơ tài sản so sánh có dấu vết kiểm toán đáp ứng **Tiêu chuẩn Thẩm định giá Việt Nam số 08** (Cách tiếp cận từ thị trường).
   - Mỗi bằng chứng đều bảo lưu ảnh chụp toàn trang trên **WORM Object Storage**, khóa bằng mã băm **SHA-256** và tem thời gian **RFC 3161 TSA**.
   - Bán trực tiếp 150.000 VNĐ/lượt xuất PDF qua cổng **VietQR tự động (SePAY Webhook < 2s)** và phát hành hóa đơn điện tử tự động (Mã ngành 6311 - Thuế suất GTGT 0%).

---

## 2. BẢN ĐẶC TẢ CHI TIẾT HỘI ĐỒNG 10 CHUYÊN GIA (COUNCIL OF 10 AGENTS)

```
[Agent 1: PM] ──> [Agent 2: BA] ──> [Agent 3: Growth] ──> [Agent 4: SEO]
      │
      ▼
[Agent 5: UI/UX] ──> [Agent 6: Architect]
      │
      ▼
[Agent 7: Frontend] ──> [Agent 8: Backend] ──> [Agent 9: QA/QC] ──> [Agent 10: DevOps]
```

### Agent 1: Project Manager (PM) / Scrum Master
- **Project Charter:** Phân định ranh giới In-Scope (Cụm crawler phân tán, B2C SoiDeal, B2B ValDex, VietQR SePAY) và Out-of-Scope (Không trực tiếp hành nghề thẩm định giá thay thẩm định viên).
- **Roadmap 4 Sprint (8 tuần):**
  - Sprint 1: Nền tảng PostgreSQL + pgvector & Pipeline Crawler chống bot.
  - Sprint 2: Phân hệ B2C SoiDeal, lọc sentiment review, tạo link affiliate & Programmatic SEO.
  - Sprint 3: Phân hệ B2B ValDex, đối soát 3 tài sản so sánh, snapshot WORM S3 hash SHA-256.
  - Sprint 4: Webhook VietQR SePAY, xuất hóa đơn VAT 0%, k6 Load Test 5.000 RPS.
- **Risk Register:** Ma trận quản trị rủi ro RSK-01 đến RSK-04 (IP proxy, pháp lý, thuế, tính toàn vẹn).

### Agent 2: Business Analyst (BA)
- **User Personas:** Thẩm định viên Trần Văn Trung (B2B) & Người mua sắm Nguyễn Thu Trang (B2C).
- **Epics & User Stories:** 3 Epics (EPIC 1: B2C SoiDeal, EPIC 2: B2B ValDex, EPIC 3: VietQR Cash Flow).
- **Acceptance Criteria (Gherkin):** Positive, Negative (thiếu tài sản so sánh) và Edge Case (chênh lệch phí sàn).
- **Yêu cầu NFR:** Uptime 99.9%, dữ liệu bất biến WORM S3, độ trễ B2C < 3s, render PDF < 5s.

### Agent 3: Business Growth & Sales Automation
- **Phễu Chuyển Đổi Số:** TOFU (Tra cứu giá ảo, SEO sỉ xưởng) ➔ MOFU (Bóc tách giá đắt hơn 35%, làm mờ 2 tài sản) ➔ BOFU (Affiliate CPS hoặc VietQR 150k).
- **Kịch Bản Bán Hàng Tự Động:** AI Agent kích hoạt đối thoại giải quyết từ chối pháp lý, chốt mã VietQR.
- **Lead Scoring:** Phân luồng Cold (0-30), Warm (31-70), Hot (71-100) đẩy alert Telegram.
- **Knowledge Base RAG Schema:** Định dạng JSON Schema chuẩn hóa tài sản và trích xuất chứng cứ.

### Agent 4: Agentic SEO & Organic Growth Architect
- **Topic Cluster & Cấu Trúc Silo:** Silo `/soi-gia/` (B2C) & Silo `/tai-san-so-sanh/` (B2B).
- **Technical SEO JSON-LD:** Nhúng Schema `SoftwareApplication`, `Product`, `AggregateOffer` và `FAQPage`.
- **E-E-A-T Content Blueprint:** Khảo sát giá niêm yết vs net, thông số kỹ thuật, bằng chứng thu thập độc lập.

### Agent 5: Senior UI/UX Designer
- **Information Architecture & Wireframe:** Màn hình so sánh 3 cột kèm thumbnail snapshot, dấu thời gian.
- **Design System Tokens:** `--primary: #0D5C75` (Teal Thẩm định), `--accent-gold: #D4AF37` (Vàng kim kiểm toán), `--surface-dark: #0F172A`.
- **User Flow:** Nhập Model ➔ Xem thẻ so sánh ➔ Bấm tải PDF ➔ Modal VietQR ➔ Tự động mở khóa.

### Agent 6: Chief Software Architect / Tech Lead
- **Tech Stack:** Next.js 15 (App Router), NestJS/Express TypeScript, PostgreSQL 16 + pgvector, Redis, BullMQ, MinIO/S3 WORM.
- **Database DDL:** Tables `canonical_skus`, `market_evidence`, `valuation_orders`, `price_history_b2c`.
- **API Contracts:** `GET /api/v1/valuation/assets/:model`, `POST /api/v1/valuation/dossier-orders`, `POST /api/v1/webhooks/sepay-payment`.

### Agent 7: Front-End Developer
- **Next.js 15 App Router:**
  - `app/page.tsx`: Landing page tổng quan Hệ sinh thái.
  - `app/(b2b)/tai-san-so-sanh/[category]/[model]/page.tsx`: Màn hình hồ sơ tài sản so sánh B2B.
  - `app/(b2c)/soi-gia/page.tsx`: Màn hình soi giá ảo 90 ngày & deal xưởng B2C.
  - `components/common/VietQRModal.tsx`: Modal VietQR động kết nối polling thời gian thực.
  - `components/common/ChatWidget.tsx`: Widget Trợ lý AI định giá 24/7.

### Agent 8: Back-End Developer
- **Core API Engine (`apps/api`):**
  - `store.service.ts`: Abstraction layer tương thích PostgreSQL/Prisma.
  - `crawler.service.ts`: Cụm crawler phân tán với Residential Proxy xoay vòng, băm SHA-256 và ký tem RFC 3161.
  - `sepay-webhook.service.ts`: Xử lý webhook VietQR, mở khóa hồ sơ < 2s, xuất hóa đơn VAT 0%.
  - `pdf-dossier.service.ts`: Render hồ sơ kiểm toán kèm mã QR đối soát và SHA-256.
  - `affiliate.service.ts`: Thuật toán bóc trần giá ảo và tạo link Affiliate Deeplink có cookie tracking.

### Agent 9: QA/QC & Testing Specialist
- **Master Test Matrix (TC-01 đến TC-09):** Unit & Integration test với Jest/Supertest.
- **k6 Load Test (`load-test.js`):** Thử nghiệm tải 3.000 RPS với ngưỡng `p(95) < 450ms` và lỗi `< 1%`.

### Agent 10: DevOps & Infrastructure Engineer
- **Docker Compose:** Cụm 5 container (PostgreSQL pgvector, Redis, Backend API, Frontend Web, Nginx Reverse Proxy).
- **Nginx Config:** Reverse Proxy cân bằng tải, nén Gzip, bảo mật HTTP/2.

---

## 3. HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG

### Cách 1: Khởi chạy toàn diện bằng Docker Compose (Khuyến nghị cho Production)
```bash
# Khởi động cụm PostgreSQL (pgvector), Redis, API, Frontend và Nginx
docker-compose up -d --build

# Xem log các container
docker-compose logs -f
```
Truy cập:
- Frontend Web: `http://localhost:3000` (hoặc qua Nginx: `http://localhost`)
- Backend API: `http://localhost:4000/api/health`
- Hồ sơ B2B Yanmar EF494T: `http://localhost:3000/tai-san-so-sanh/nong-co/EF494T`
- Soi Deal B2C: `http://localhost:3000/soi-gia`

### Cách 2: Khởi chạy từng phân hệ Local Dev
```bash
# 1. Cài đặt và chạy API Backend
cd apps/api
npm install
npm run dev

# 2. Cài đặt và chạy Frontend Web
cd apps/web
npm install
npm run dev
```

### Cách 3: Chạy Test Suite và Kiểm Thử Tải
```bash
# Chạy toàn bộ Test Cases
cd apps/api
npm test

# Chạy k6 Load Test
k6 run load-test.js
```

---

## 4. QUY CHUẨN PHÁP LÝ & TÀI CHÍNH
- **Mã ngành kinh doanh:** 6311 (Xử lý dữ liệu) và 6312 (Cổng thông tin điện tử).
- **Thuế suất GTGT:** 0% theo quy định áp dụng cho dịch vụ phần mềm.
- **Tuân thủ tiêu chuẩn thẩm định giá:** Bộ hồ sơ tài sản so sánh của ValDex đáp ứng đầy đủ điều kiện Điều 17 Tiêu chuẩn Thẩm định giá Việt Nam số 08.
# sogia_ecosystem_v1
